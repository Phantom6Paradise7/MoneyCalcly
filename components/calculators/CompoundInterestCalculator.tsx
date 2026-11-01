"use client";

import { Suspense, useMemo } from "react";
import { CHART_COLORS } from "@/components/ui/chartConfig";
import { ChartTable } from "@/components/ui/ChartTable";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { compoundGrowth } from "@/lib/formulas/growth";
import { formatCurrency } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { CalculatorShell, inRange } from "./CalculatorShell";
import { LazyStackedColumnChart } from "./LazyChart";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  initial: { min: 0, max: 1_000_000_000 },
  monthly: { min: 0, max: 10_000_000 },
  rate: { min: 0, max: 50 },
  years: { min: 1, max: 100 },
};

const schema = {
  initial: { type: "number", default: 10_000, ...LIMITS.initial },
  monthly: { type: "number", default: 200, ...LIMITS.monthly },
  rate: { type: "number", default: 7, ...LIMITS.rate },
  years: { type: "number", default: 20, ...LIMITS.years },
  freq: { type: "enum", default: "monthly", values: ["monthly", "yearly", "daily"] },
} as const;

type Values = ParamValues<typeof schema>;

const freqOptions = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
  { value: "daily", label: "Daily" },
] as const;

const money = (n: number) => formatCurrency(n, { decimals: 0 });
const axisMoney = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: n >= 10_000 ? "compact" : "standard",
    maximumFractionDigits: n >= 10_000 ? 1 : 0,
  }).format(n);

export function CompoundInterestCalculator() {
  return (
    <Suspense
      fallback={
        <CompoundInterestCalculatorView values={defaultValues(schema)} onChange={() => {}} />
      }
    >
      <ConnectedCompoundInterestCalculator />
    </Suspense>
  );
}

function ConnectedCompoundInterestCalculator() {
  const [values, update] = useUrlState(schema);
  return <CompoundInterestCalculatorView values={values} onChange={update} />;
}

function CompoundInterestCalculatorView({
  values,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const { initial, monthly, rate, years, freq } = values;
  const valid =
    inRange(initial, LIMITS.initial) &&
    inRange(monthly, LIMITS.monthly) &&
    inRange(rate, LIMITS.rate) &&
    inRange(years, LIMITS.years) &&
    Number.isInteger(years);

  const results = useMemo(
    () =>
      valid
        ? compoundGrowth({
            principal: initial,
            monthlyContribution: monthly,
            annualRate: rate,
            years,
            compounding: freq,
          })
        : null,
    [valid, initial, monthly, rate, years, freq],
  );

  return (
    <CalculatorShell
      title="Your savings"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <NumberInput
            label="Initial amount"
            prefix="$"
            decimals={0}
            value={initial}
            onChange={(v) => onChange({ initial: v })}
            {...LIMITS.initial}
          />
          <NumberInput
            label="Monthly contribution"
            prefix="$"
            suffix="/mo"
            decimals={0}
            value={monthly}
            onChange={(v) => onChange({ monthly: v })}
            hint="Added at the end of each month"
            {...LIMITS.monthly}
          />
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Annual interest rate"
              suffix="%"
              decimals={3}
              value={rate}
              onChange={(v) => onChange({ rate: v })}
              {...LIMITS.rate}
            />
            <NumberInput
              label="Years"
              decimals={0}
              value={years}
              onChange={(v) => onChange({ years: v })}
              {...LIMITS.years}
            />
          </div>
          <Select
            label="Compounding frequency"
            value={freq}
            options={freqOptions}
            onChange={(next) => onChange({ freq: next })}
          />
        </>
      }
      results={
        results && (
          <>
            <ResultCard
              highlight
              label="Final balance"
              value={formatCurrency(results.finalBalance)}
              detail={`After ${years} ${years === 1 ? "year" : "years"}, compounded ${freq}`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Total contributions" value={money(results.totalContributions)} />
              <ResultCard label="Interest earned" value={money(results.interestEarned)} />
            </div>
            <p className="text-sm leading-6 text-zinc-600">
              Interest makes up{" "}
              <strong className="font-semibold text-zinc-900">
                {results.finalBalance > 0
                  ? Math.round((results.interestEarned / results.finalBalance) * 100)
                  : 0}
                %
              </strong>{" "}
              of your final balance.
            </p>
          </>
        )
      }
      invalidMessage="Enter amounts, a rate and a whole number of years within the allowed ranges to see your results."
    >
      {results && (
        <section
          aria-labelledby="growth-chart-title"
          className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-7"
        >
          <h2
            id="growth-chart-title"
            className="mb-1 text-xl font-semibold tracking-tight text-zinc-900"
          >
            Growth by year
          </h2>
          <p className="mb-4 text-sm text-zinc-600">
            How your contributions and the interest they earn add up over time.
          </p>
          <LazyStackedColumnChart
            title={`Balance by year over ${years} years: contributions and interest`}
            series={[
              { key: "contributions", label: "Contributions", color: CHART_COLORS[0] },
              { key: "interest", label: "Interest", color: CHART_COLORS[1] },
            ]}
            rows={results.yearly.map((y) => ({
              label: `Year ${y.year}`,
              values: [y.contributions, y.interest],
            }))}
            formatValue={money}
            formatAxis={axisMoney}
          />
          <ChartTable
            caption="Balance by year"
            rows={results.yearly.map((y) => `Year ${y.year}`)}
            columns={[
              {
                header: "Contributions",
                values: results.yearly.map((y) => money(y.contributions)),
              },
              { header: "Interest", values: results.yearly.map((y) => money(y.interest)) },
              { header: "Balance", values: results.yearly.map((y) => money(y.balance)) },
            ]}
          />
        </section>
      )}
    </CalculatorShell>
  );
}
