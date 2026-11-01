"use client";

import { Suspense } from "react";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { studentLoan } from "@/lib/formulas/debt";
import { formatCurrency } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { formatDuration } from "@/lib/utils/yearMonth";
import { CalculatorShell, inRange } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  balance: { min: 100, max: 10_000_000 },
  rate: { min: 0, max: 30 },
  extra: { min: 0, max: 1_000_000 },
};

const schema = {
  balance: { type: "number", default: 30_000, ...LIMITS.balance },
  rate: { type: "number", default: 6.5, ...LIMITS.rate },
  term: { type: "enum", default: "10", values: ["10", "20", "25"] },
  extra: { type: "number", default: 100, ...LIMITS.extra },
} as const;

type Values = ParamValues<typeof schema>;

const termOptions = [
  { value: "10", label: "10 years" },
  { value: "20", label: "20 years" },
  { value: "25", label: "25 years" },
] as const;

const money = (n: number) => formatCurrency(n);

export function StudentLoanCalculator() {
  return (
    <Suspense fallback={<StudentLoanView values={defaultValues(schema)} onChange={() => {}} />}>
      <ConnectedStudentLoan />
    </Suspense>
  );
}

function ConnectedStudentLoan() {
  const [values, update] = useUrlState(schema);
  return <StudentLoanView values={values} onChange={update} />;
}

function StudentLoanView({
  values,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const { balance, rate, term, extra } = values;
  const valid =
    inRange(balance, LIMITS.balance) && inRange(rate, LIMITS.rate) && inRange(extra, LIMITS.extra);
  const r = valid ? studentLoan(balance, rate, Number(term), extra) : null;

  return (
    <CalculatorShell
      title="Your student loan"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <NumberInput
            label="Loan balance"
            prefix="$"
            decimals={0}
            value={balance}
            onChange={(v) => onChange({ balance: v })}
            {...LIMITS.balance}
          />
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Interest rate"
              suffix="%"
              decimals={3}
              value={rate}
              onChange={(v) => onChange({ rate: v })}
              {...LIMITS.rate}
            />
            <Select
              label="Repayment term"
              value={term}
              options={termOptions}
              onChange={(next) => onChange({ term: next })}
            />
          </div>
          <NumberInput
            label="Extra payment each month"
            prefix="$"
            suffix="/mo"
            decimals={2}
            value={extra}
            onChange={(v) => onChange({ extra: v })}
            hint="Optional. Applied to principal on top of the standard payment."
            {...LIMITS.extra}
          />
        </>
      }
      results={
        r && (
          <>
            <ResultCard
              highlight
              label={extra > 0 ? "Paying extra saves" : "Standard monthly payment"}
              value={extra > 0 ? money(r.interestSaved) : money(r.standard.monthlyPayment)}
              detail={
                extra > 0
                  ? `in interest, and you're debt-free ${formatDuration(r.monthsSaved)} sooner`
                  : `For ${term} years. Add an extra payment to see what you'd save.`
              }
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <PlanCard
                title="Standard plan"
                payment={r.standard.monthlyPayment}
                months={r.standard.months}
                interest={r.standard.totalInterest}
              />
              <PlanCard
                title={extra > 0 ? `With ${money(extra)} extra` : "With extra payments"}
                payment={r.withExtra.monthlyPayment}
                months={r.withExtra.months}
                interest={r.withExtra.totalInterest}
                highlight={extra > 0}
              />
            </div>
          </>
        )
      }
      invalidMessage="Enter your balance, interest rate and extra payment within the allowed ranges."
    />
  );
}

function PlanCard({
  title,
  payment,
  months,
  interest,
  highlight = false,
}: {
  title: string;
  payment: number;
  months: number;
  interest: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border bg-white p-4 ${highlight ? "border-accent ring-1 ring-accent" : "border-zinc-200"}`}
    >
      <p className="font-semibold text-zinc-900">{title}</p>
      <dl className="mt-3 space-y-1.5 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-zinc-600">Monthly payment</dt>
          <dd className="font-semibold text-zinc-900 tabular-nums">{money(payment)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-zinc-600">Paid off in</dt>
          <dd className="text-right font-semibold text-zinc-900">{formatDuration(months)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-zinc-600">Total interest</dt>
          <dd className="font-semibold text-zinc-900 tabular-nums">{money(interest)}</dd>
        </div>
      </dl>
    </div>
  );
}
