"use client";

import { Suspense } from "react";
import { DataTable } from "@/components/ui/DataTable";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { TextInput } from "@/components/ui/TextInput";
import { STANDARD_TAX_CODE, STUDENT_LOANS, UK_TAX_YEAR } from "@/lib/data/uk-tax";
import { parseTaxCode, takeHomePay, type TakeHomeResult } from "@/lib/formulas/ukTax";
import { formatCurrency } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { CalculatorShell, inRange } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  salary: { min: 0, max: 10_000_000 },
  hourly: { min: 0, max: 10_000 },
  hours: { min: 1, max: 100 },
  pension: { min: 0, max: 100 },
};

const schema = {
  basis: { type: "enum", default: "year", values: ["year", "hour"] },
  salary: { type: "number", default: 35_000, ...LIMITS.salary },
  hourly: { type: "number", default: 18, ...LIMITS.hourly },
  hours: { type: "number", default: 37.5, ...LIMITS.hours },
  region: { type: "enum", default: "ruk", values: ["ruk", "scotland"] },
  pension: { type: "number", default: 5, ...LIMITS.pension },
  loan: {
    type: "enum",
    default: "none",
    values: ["none", "plan1", "plan2", "plan4", "plan5", "postgrad"],
  },
  code: { type: "string", default: STANDARD_TAX_CODE, pattern: /^[A-Za-z0-9 ]{0,10}$/ },
} as const;

type Values = ParamValues<typeof schema>;

const basisOptions = [
  { value: "year", label: "Annual salary" },
  { value: "hour", label: "Hourly rate" },
] as const;
const regionOptions = [
  { value: "ruk", label: "England, Wales or Northern Ireland" },
  { value: "scotland", label: "Scotland" },
] as const;
const loanOptions: { value: Values["loan"]; label: string }[] = [
  { value: "none", label: "None" },
  ...(Object.entries(STUDENT_LOANS) as [Exclude<Values["loan"], "none">, { label: string }][]).map(
    ([value, plan]) => ({ value, label: plan.label }),
  ),
];

const money = (n: number, decimals = 2) =>
  formatCurrency(n, { currency: "GBP", locale: "en-GB", decimals });

const ROWS: { key: keyof TakeHomeResult; label: string; deduction?: boolean }[] = [
  { key: "gross", label: "Gross pay" },
  { key: "incomeTax", label: "Income Tax", deduction: true },
  { key: "nationalInsurance", label: "National Insurance", deduction: true },
  { key: "pension", label: "Pension", deduction: true },
  { key: "studentLoan", label: "Student loan", deduction: true },
  { key: "takeHome", label: "Take-home pay" },
];

export function TakeHomePayUkCalculator() {
  return (
    <Suspense fallback={<TakeHomeView values={defaultValues(schema)} onChange={() => {}} />}>
      <ConnectedTakeHome />
    </Suspense>
  );
}

function ConnectedTakeHome() {
  const [values, update] = useUrlState(schema);
  return <TakeHomeView values={values} onChange={update} />;
}

function TakeHomeView({
  values: v,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const gross = v.basis === "year" ? v.salary : Math.round(v.hourly * v.hours * 52 * 100) / 100;
  const codeOk = parseTaxCode(v.code || STANDARD_TAX_CODE) !== null;
  const valid =
    (v.basis === "year"
      ? inRange(v.salary, LIMITS.salary)
      : inRange(v.hourly, LIMITS.hourly) && inRange(v.hours, LIMITS.hours)) &&
    inRange(v.pension, LIMITS.pension) &&
    codeOk;
  const r = valid
    ? takeHomePay({
        grossSalary: gross,
        region: v.region,
        pensionPercent: v.pension,
        studentLoan: v.loan,
        taxCode: v.code || STANDARD_TAX_CODE,
      })
    : null;

  return (
    <CalculatorShell
      title="Your pay"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <Select
            label="Enter pay as"
            value={v.basis}
            options={basisOptions}
            onChange={(next) => onChange({ basis: next })}
          />
          {v.basis === "year" ? (
            <NumberInput
              label="Annual salary"
              prefix="£"
              suffix="/yr"
              decimals={0}
              value={v.salary}
              onChange={(n) => onChange({ salary: n })}
              {...LIMITS.salary}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                label="Hourly rate"
                prefix="£"
                decimals={2}
                value={v.hourly}
                onChange={(n) => onChange({ hourly: n })}
                {...LIMITS.hourly}
              />
              <NumberInput
                label="Hours a week"
                decimals={2}
                value={v.hours}
                onChange={(n) => onChange({ hours: n })}
                {...LIMITS.hours}
              />
            </div>
          )}
          <Select
            label="Where you pay tax"
            value={v.region}
            options={regionOptions}
            onChange={(next) => onChange({ region: next })}
          />
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Pension contribution"
              suffix="%"
              decimals={2}
              value={v.pension}
              onChange={(n) => onChange({ pension: n })}
              hint="Of salary, before tax"
              {...LIMITS.pension}
            />
            <Select
              label="Student loan"
              value={v.loan}
              options={loanOptions}
              onChange={(next) => onChange({ loan: next })}
            />
          </div>
          <div>
            <TextInput
              label="Tax code"
              value={v.code}
              maxLength={10}
              placeholder={STANDARD_TAX_CODE}
              onChange={(next) => onChange({ code: next.toUpperCase() })}
            />
            <p className={`mt-1 text-xs ${codeOk ? "text-zinc-500" : "text-red-600"}`}>
              {codeOk
                ? `Most people have ${STANDARD_TAX_CODE}. Check your payslip or P60.`
                : "Enter a code like 1257L, BR, D0, K100 or NT"}
            </p>
          </div>
        </>
      }
      results={
        r && (
          <>
            <ResultCard
              highlight
              label="Take-home pay"
              value={`${money(r.takeHome / 12)} a month`}
              detail={`${money(r.takeHome)} a year · ${money(r.takeHome / 52)} a week`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Income Tax" value={money(r.incomeTax, 0)} detail="A year" />
              <ResultCard
                label="National Insurance"
                value={money(r.nationalInsurance, 0)}
                detail="A year"
              />
              <ResultCard
                label="Personal Allowance"
                value={money(r.personalAllowance, 0)}
                detail={
                  r.personalAllowance < 12_570 && r.personalAllowance >= 0 && gross > 100_000
                    ? "Reduced above £100,000"
                    : "Tax-free pay"
                }
              />
              <ResultCard label="Taxable income" value={money(r.taxableIncome, 0)} />
            </div>
          </>
        )
      }
      invalidMessage="Enter your pay, a pension percentage and a valid tax code to see your take-home pay."
    >
      {r && (
        <section
          aria-labelledby="pay-breakdown"
          className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-7"
        >
          <h2
            id="pay-breakdown"
            className="mb-1 text-xl font-semibold tracking-tight text-zinc-900"
          >
            Your pay breakdown
          </h2>
          <p className="mb-4 text-sm text-zinc-600">
            {UK_TAX_YEAR} tax year. Monthly is the yearly figure ÷ 12; weekly is ÷ 52.
          </p>
          <DataTable
            caption="Pay breakdown by year, month and week"
            rows={ROWS}
            rowKey={(row) => row.key}
            columns={[
              {
                key: "label",
                header: "",
                render: (row) => (
                  <span
                    className={
                      row.key === "takeHome" || row.key === "gross"
                        ? "font-semibold text-zinc-900"
                        : ""
                    }
                  >
                    {row.label}
                  </span>
                ),
              },
              ...(
                [
                  ["Year", 1],
                  ["Month", 12],
                  ["Week", 52],
                ] as const
              ).map(([header, div]) => ({
                key: header,
                header,
                align: "right" as const,
                render: (row: (typeof ROWS)[number]) => {
                  const value = (r[row.key] as number) / div;
                  return (
                    <span
                      className={row.key === "takeHome" ? "font-semibold text-accent-strong" : ""}
                    >
                      {row.deduction && value > 0 ? "−" : ""}
                      {money(value)}
                    </span>
                  );
                },
              })),
            ]}
          />
        </section>
      )}
    </CalculatorShell>
  );
}
