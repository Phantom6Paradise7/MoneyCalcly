"use client";

import { Suspense, useMemo } from "react";
import { CHART_COLORS } from "@/components/ui/chartConfig";
import { ChartTable } from "@/components/ui/ChartTable";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { latestInflation } from "@/lib/data/inflation-latest";
import { inflationImpact } from "@/lib/formulas/growth";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { CalculatorShell, inRange } from "./CalculatorShell";
import { LazyStackedColumnChart } from "./LazyChart";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  amount: { min: 0, max: 1_000_000_000_000 },
  rate: { min: -10, max: 50 },
  years: { min: 1, max: 100 },
};

const schema = {
  amount: { type: "number", default: 1_000, ...LIMITS.amount },
  // Pre-filled with the latest official US CPI inflation (lib/data/inflation-latest.ts).
  rate: { type: "number", default: latestInflation("US").rate, ...LIMITS.rate },
  years: { type: "number", default: 10, ...LIMITS.years },
} as const;

type Values = ParamValues<typeof schema>;

const money = (n: number) => formatCurrency(n);
const axisMoney = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: n >= 10_000 ? "compact" : "standard",
    maximumFractionDigits: n >= 10_000 ? 1 : 0,
  }).format(n);

export function InflationCalculator() {
  return (
    <Suspense
      fallback={<InflationCalculatorView values={defaultValues(schema)} onChange={() => {}} />}
    >
      <ConnectedInflationCalculator />
    </Suspense>
  );
}

function ConnectedInflationCalculator() {
  const [values, update] = useUrlState(schema);
  return <InflationCalculatorView values={values} onChange={update} />;
}

function InflationCalculatorView({
  values,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const { amount, rate, years } = values;
  const valid =
    inRange(amount, LIMITS.amount) &&
    inRange(rate, LIMITS.rate) &&
    inRange(years, LIMITS.years) &&
    Number.isInteger(years);

  const results = useMemo(
    () => (valid ? inflationImpact(amount, rate, years) : null),
    [valid, amount, rate, years],
  );
  const amountText = formatCurrency(amount, { decimals: 0 });
  const yearsText = `${years} ${years === 1 ? "year" : "years"}`;

  return (
    <CalculatorShell
      title="Amount and inflation"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <NumberInput
            label="Amount today"
            prefix="$"
            decimals={0}
            value={amount}
            onChange={(v) => onChange({ amount: v })}
            {...LIMITS.amount}
          />
          <NumberInput
            label="Expected inflation rate"
            suffix="% /yr"
            decimals={2}
            value={rate}
            onChange={(v) => onChange({ rate: v })}
            hint="Your own assumption, applied every year. Negative values model deflation."
            {...LIMITS.rate}
          />
          <NumberInput
            label="Years from now"
            decimals={0}
            value={years}
            onChange={(v) => onChange({ years: v })}
            {...LIMITS.years}
          />
        </>
      }
      results={
        results && (
          <>
            <ResultCard
              highlight
              label={`Future cost of ${amountText} of today's spending`}
              value={formatCurrency(results.futureCost)}
              detail={`In ${yearsText} at ${formatPercent(rate)} a year`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label="Purchasing power"
                value={formatCurrency(results.purchasingPower)}
                detail={`What ${amountText} buys then, in today's dollars`}
              />
              <ResultCard
                label="Value lost"
                value={formatPercent(results.purchasingPowerLost, { decimals: 1 })}
                detail="Of today's buying power"
              />
            </div>
          </>
        )
      }
      invalidMessage="Enter an amount, an inflation rate and a whole number of years to see the results."
    >
      {results && (
        <section
          aria-labelledby="inflation-chart-title"
          className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-7"
        >
          <h2
            id="inflation-chart-title"
            className="mb-1 text-xl font-semibold tracking-tight text-zinc-900"
          >
            Purchasing power of {amountText} over time
          </h2>
          <p className="mb-4 text-sm text-zinc-600">
            What the same {amountText} will buy each year, measured in today&rsquo;s dollars.
          </p>
          <LazyStackedColumnChart
            title={`Purchasing power of ${amountText} by year over ${yearsText}`}
            series={[{ key: "pp", label: "Purchasing power", color: CHART_COLORS[0] }]}
            rows={results.yearly.map((y) => ({
              label: `Year ${y.year}`,
              values: [y.purchasingPower],
            }))}
            formatValue={money}
            formatAxis={axisMoney}
          />
          <ChartTable
            caption="Inflation by year"
            rows={results.yearly.map((y) => `Year ${y.year}`)}
            columns={[
              { header: "Future cost", values: results.yearly.map((y) => money(y.futureCost)) },
              {
                header: "Purchasing power",
                values: results.yearly.map((y) => money(y.purchasingPower)),
              },
            ]}
          />
        </section>
      )}
    </CalculatorShell>
  );
}
