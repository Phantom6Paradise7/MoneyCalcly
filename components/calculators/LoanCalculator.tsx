"use client";

import { Suspense, useMemo } from "react";
import { DonutChart } from "@/components/ui/DonutChart";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import {
  amortizationSchedule,
  calculateMonthlyPayment,
  totalInterest,
  yearlySummary,
} from "@/lib/formulas/loan";
import { formatCurrency } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { AmortizationTable } from "./AmortizationTable";
import { CalculatorShell, inRange, ResultPanel } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  amount: { min: 1, max: 100_000_000 },
  rate: { min: 0, max: 100 },
  years: { min: 1, max: 50 },
  months: { min: 1, max: 600 },
};

const schema = {
  amount: { type: "number", default: 20_000, ...LIMITS.amount },
  rate: { type: "number", default: 7, ...LIMITS.rate },
  term: { type: "number", default: 5, min: 1, max: LIMITS.months.max },
  unit: { type: "enum", default: "years", values: ["years", "months"] },
} as const;

type Values = ParamValues<typeof schema>;

const unitOptions = [
  { value: "years", label: "Years" },
  { value: "months", label: "Months" },
] as const;

export function LoanCalculator() {
  return (
    // Static HTML shows the default calculation; URL params apply once the client renders.
    <Suspense fallback={<LoanCalculatorView values={defaultValues(schema)} onChange={() => {}} />}>
      <ConnectedLoanCalculator />
    </Suspense>
  );
}

function ConnectedLoanCalculator() {
  const [values, update] = useUrlState(schema);
  return <LoanCalculatorView values={values} onChange={update} />;
}

function LoanCalculatorView({
  values,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const { amount, rate, term, unit } = values;
  const months = unit === "years" ? Math.round(term * 12) : Math.round(term);
  const valid =
    inRange(amount, LIMITS.amount) &&
    inRange(rate, LIMITS.rate) &&
    inRange(term, unit === "years" ? LIMITS.years : LIMITS.months);

  const results = useMemo(() => {
    if (!valid) return null;
    const payment = calculateMonthlyPayment(amount, rate, months);
    const interest = totalInterest(amount, rate, months);
    return {
      payment,
      interest,
      total: amount + interest,
      years: yearlySummary(amortizationSchedule(amount, rate, months)),
    };
  }, [valid, amount, rate, months]);

  return (
    <CalculatorShell
      title="Loan details"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <NumberInput
            label="Loan amount"
            prefix="$"
            decimals={0}
            value={amount}
            onChange={(v) => onChange({ amount: v })}
            {...LIMITS.amount}
          />
          <NumberInput
            label="Interest rate (APR)"
            suffix="%"
            decimals={3}
            value={rate}
            onChange={(v) => onChange({ rate: v })}
            hint="Annual rate. Enter 0 for an interest-free loan."
            {...LIMITS.rate}
          />
          <div className="grid grid-cols-[minmax(0,1fr)_8rem] gap-3">
            <NumberInput
              label="Loan term"
              decimals={unit === "years" ? 2 : 0}
              value={term}
              onChange={(v) => onChange({ term: v })}
              {...(unit === "years" ? LIMITS.years : LIMITS.months)}
            />
            <Select
              label="Term in"
              value={unit}
              options={unitOptions}
              onChange={(next) => {
                if (next === unit) return;
                // Keep the same loan length when switching units (5 years ⇄ 60 months).
                const converted =
                  next === "months" ? Math.round(term * 12) : Math.round((term / 12) * 100) / 100;
                onChange({ unit: next, term: converted });
              }}
            />
          </div>
        </>
      }
      results={
        results && (
          <>
            <ResultCard
              highlight
              label="Monthly payment"
              value={formatCurrency(results.payment)}
              detail={`${months} payments`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label="Total interest"
                value={formatCurrency(results.interest, { decimals: 0 })}
              />
              <ResultCard
                label="Total cost"
                value={formatCurrency(results.total, { decimals: 0 })}
              />
            </div>
            <ResultPanel title="Principal vs interest">
              <DonutChart
                segments={[
                  {
                    label: "Principal",
                    value: amount,
                    color: "var(--color-accent)",
                    display: formatCurrency(amount, { decimals: 0 }),
                  },
                  {
                    label: "Interest",
                    value: results.interest,
                    color: "#99f6e4",
                    display: formatCurrency(results.interest, { decimals: 0 }),
                  },
                ]}
              />
            </ResultPanel>
          </>
        )
      }
      invalidMessage="Enter a loan amount, interest rate and term within the allowed ranges to see your results."
    >
      {results && results.years.length > 0 && <AmortizationTable years={results.years} />}
    </CalculatorShell>
  );
}
