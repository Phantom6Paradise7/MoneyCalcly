"use client";

import { Suspense, useMemo } from "react";
import { NumberInput } from "@/components/ui/NumberInput";
import { DonutChart } from "@/components/ui/DonutChart";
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
import { CalculatorActions } from "./CalculatorActions";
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

function inRange(n: number, { min, max }: { min: number; max: number }) {
  return Number.isFinite(n) && n >= min && n <= max;
}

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
    <div className="space-y-12">
      <div className="grid overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-lg shadow-zinc-900/5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <form
          className="space-y-5 p-5 sm:p-7"
          onSubmit={(e) => e.preventDefault()}
          aria-labelledby="loan-form-title"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="loan-form-title" className="text-lg font-semibold text-zinc-900">
              Loan details
            </h2>
            <CalculatorActions onReset={() => onChange(defaultValues(schema))} />
          </div>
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
        </form>

        <section
          aria-label="Results"
          aria-live="polite"
          className="space-y-4 border-t border-zinc-200 bg-zinc-50/80 p-5 sm:p-7 lg:border-t-0 lg:border-l"
        >
          {results ? (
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
              <div className="rounded-xl border border-zinc-200 bg-white p-4">
                <p className="mb-3 text-sm font-medium text-zinc-700">Principal vs interest</p>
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
              </div>
            </>
          ) : (
            <p className="rounded-xl border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-600">
              Enter a loan amount, interest rate and term within the allowed ranges to see your
              results.
            </p>
          )}
        </section>
      </div>

      {results && results.years.length > 0 && <AmortizationTable years={results.years} />}
    </div>
  );
}
