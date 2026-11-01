"use client";

import { Suspense } from "react";
import { Callout } from "@/components/ui/Callout";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { UK_TAX_YEAR } from "@/lib/data/uk-tax";
import { yearlySummary } from "@/lib/formulas/loan";
import { downPaymentAmount, ukMortgage } from "@/lib/formulas/mortgage";
import { stampDuty } from "@/lib/formulas/ukTax";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { AmortizationTable } from "./AmortizationTable";
import { CalculatorShell, inRange } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  price: { min: 10_000, max: 50_000_000 },
  percent: { min: 0, max: 100 },
  rate: { min: 0, max: 20 },
  years: { min: 1, max: 40 },
};

const schema = {
  price: { type: "number", default: 300_000, ...LIMITS.price },
  deposit: { type: "number", default: 10, min: 0, max: LIMITS.price.max },
  depMode: { type: "enum", default: "percent", values: ["percent", "amount"] },
  rate: { type: "number", default: 4.5, ...LIMITS.rate },
  years: { type: "number", default: 25, ...LIMITS.years },
  type: { type: "enum", default: "repayment", values: ["repayment", "interest-only"] },
  sdlt: { type: "enum", default: "mover", values: ["none", "mover", "ftb"] },
} as const;

type Values = ParamValues<typeof schema>;

const typeOptions = [
  { value: "repayment", label: "Repayment" },
  { value: "interest-only", label: "Interest-only" },
] as const;
const depositModeOptions = [
  { value: "percent", label: "%" },
  { value: "amount", label: "£" },
] as const;
const sdltOptions = [
  { value: "mover", label: "Home mover (England & NI)" },
  { value: "ftb", label: "First-time buyer (England & NI)" },
  { value: "none", label: "Don't include" },
] as const;

const money = (n: number, decimals = 2) =>
  formatCurrency(n, { currency: "GBP", locale: "en-GB", decimals });

export function UkMortgageCalculator() {
  return (
    <Suspense fallback={<UkMortgageView values={defaultValues(schema)} onChange={() => {}} />}>
      <ConnectedUkMortgage />
    </Suspense>
  );
}

function ConnectedUkMortgage() {
  const [values, update] = useUrlState(schema);
  return <UkMortgageView values={values} onChange={update} />;
}

function UkMortgageView({
  values: v,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const depLimits =
    v.depMode === "percent"
      ? LIMITS.percent
      : { min: 0, max: Number.isFinite(v.price) ? v.price : 0 };
  const valid =
    inRange(v.price, LIMITS.price) &&
    inRange(v.deposit, depLimits) &&
    inRange(v.rate, LIMITS.rate) &&
    inRange(v.years, LIMITS.years) &&
    Number.isInteger(v.years);
  const deposit = valid ? downPaymentAmount(v.price, v.deposit, v.depMode) : NaN;
  const r = valid ? ukMortgage(v.price, deposit, v.rate, v.years, v.type) : null;
  const duty = valid && v.sdlt !== "none" ? stampDuty(v.price, v.sdlt === "ftb") : null;

  return (
    <CalculatorShell
      title="Property and mortgage"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <NumberInput
            label="Property price"
            prefix="£"
            decimals={0}
            value={v.price}
            onChange={(n) => onChange({ price: n })}
            {...LIMITS.price}
          />
          <div className="grid grid-cols-[minmax(0,1fr)_5.5rem] gap-3">
            <NumberInput
              label="Deposit"
              prefix={v.depMode === "amount" ? "£" : undefined}
              suffix={v.depMode === "percent" ? "%" : undefined}
              decimals={v.depMode === "percent" ? 2 : 0}
              value={v.deposit}
              onChange={(n) => onChange({ deposit: n })}
              hint={
                r
                  ? v.depMode === "percent"
                    ? `${money(deposit, 0)} deposit`
                    : `${formatPercent((deposit / v.price) * 100, { decimals: 1 })} of the price`
                  : undefined
              }
              {...depLimits}
            />
            <Select
              label="As"
              value={v.depMode}
              options={depositModeOptions}
              onChange={(next) => {
                if (next === v.depMode || !inRange(v.price, LIMITS.price)) return;
                const converted =
                  next === "amount"
                    ? Math.round((v.price * v.deposit) / 100)
                    : Math.round((v.deposit / v.price) * 10_000) / 100;
                onChange({ depMode: next, deposit: converted });
              }}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Interest rate"
              suffix="%"
              decimals={3}
              value={v.rate}
              onChange={(n) => onChange({ rate: n })}
              {...LIMITS.rate}
            />
            <NumberInput
              label="Mortgage term"
              suffix="years"
              decimals={0}
              value={v.years}
              onChange={(n) => onChange({ years: n })}
              {...LIMITS.years}
            />
          </div>
          <Select
            label="Mortgage type"
            value={v.type}
            options={typeOptions}
            onChange={(next) => onChange({ type: next })}
          />
          <Select
            label="Stamp Duty estimate"
            value={v.sdlt}
            options={sdltOptions}
            onChange={(next) => onChange({ sdlt: next })}
          />
        </>
      }
      results={
        r && (
          <>
            <ResultCard
              highlight
              label="Monthly payment"
              value={money(r.monthlyPayment)}
              detail={`${v.type === "repayment" ? "Repayment" : "Interest-only"} over ${v.years} years at ${formatPercent(v.rate)}`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Loan amount" value={money(r.loanAmount, 0)} />
              <ResultCard
                label="Loan to value (LTV)"
                value={formatPercent(r.ltv, { decimals: 1 })}
              />
              <ResultCard
                label="Total interest"
                value={money(r.totalInterest, 0)}
                detail={`Over ${v.years} years`}
              />
              {duty !== null ? (
                <ResultCard
                  label="Stamp Duty"
                  value={money(duty, 0)}
                  detail={`${v.sdlt === "ftb" ? "First-time buyer" : "Home mover"}, ${UK_TAX_YEAR} rates`}
                />
              ) : (
                <ResultCard label="Total repaid" value={money(r.totalInterest + r.loanAmount, 0)} />
              )}
            </div>
            {v.type === "interest-only" && (
              <Callout type="note" title="You'll still owe the full loan">
                <p>
                  Interest-only payments don&rsquo;t reduce the debt: you&rsquo;ll need to repay{" "}
                  {money(r.balanceAtEnd, 0)} at the end of the term, for example from savings,
                  investments or selling the property.
                </p>
              </Callout>
            )}
            {v.sdlt === "ftb" && v.price > 500_000 && (
              <p className="text-xs leading-5 text-zinc-500">
                First-time buyer relief only applies up to £500,000, so standard rates are used.
              </p>
            )}
          </>
        )
      }
      invalidMessage="Enter the property price, deposit, rate and term within the allowed ranges."
    >
      {r && r.schedule.length > 0 && (
        <AmortizationTable years={yearlySummary(r.schedule)} formatMoney={(n) => money(n)} />
      )}
    </CalculatorShell>
  );
}
