"use client";

import { Suspense, useMemo } from "react";
import { DonutChart } from "@/components/ui/DonutChart";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { calculateCarLoan } from "@/lib/formulas/carLoan";
import { amortizationSchedule, yearlySummary } from "@/lib/formulas/loan";
import { formatCurrency } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { AmortizationTable } from "./AmortizationTable";
import { CalculatorShell, inRange, ResultPanel } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  price: { min: 100, max: 10_000_000 },
  money: { min: 0, max: 10_000_000 },
  tax: { min: 0, max: 25 },
  rate: { min: 0, max: 50 },
};

const schema = {
  price: { type: "number", default: 35_000, ...LIMITS.price },
  down: { type: "number", default: 5_000, ...LIMITS.money },
  trade: { type: "number", default: 0, ...LIMITS.money },
  tax: { type: "number", default: 6, ...LIMITS.tax },
  basis: { type: "enum", default: "after-trade-in", values: ["after-trade-in", "full-price"] },
  rate: { type: "number", default: 7, ...LIMITS.rate },
  months: { type: "enum", default: "60", values: ["24", "36", "48", "60", "72", "84"] },
} as const;

type Values = ParamValues<typeof schema>;

const monthOptions = schema.months.values.map((m) => ({
  value: m,
  label: `${m} months`,
}));

const basisOptions = [
  { value: "after-trade-in", label: "Price − trade-in" },
  { value: "full-price", label: "Full price" },
] as const;

export function CarLoanCalculator() {
  return (
    <Suspense
      fallback={<CarLoanCalculatorView values={defaultValues(schema)} onChange={() => {}} />}
    >
      <ConnectedCarLoanCalculator />
    </Suspense>
  );
}

function ConnectedCarLoanCalculator() {
  const [values, update] = useUrlState(schema);
  return <CarLoanCalculatorView values={values} onChange={update} />;
}

function CarLoanCalculatorView({
  values,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const { price, down, trade, tax, basis, rate, months } = values;
  const termMonths = Number(months);
  const valid =
    inRange(price, LIMITS.price) &&
    inRange(down, LIMITS.money) &&
    inRange(trade, LIMITS.money) &&
    inRange(tax, LIMITS.tax) &&
    inRange(rate, LIMITS.rate);

  const results = useMemo(() => {
    if (!valid) return null;
    const r = calculateCarLoan({
      price,
      downPayment: down,
      tradeIn: trade,
      salesTaxRate: tax,
      taxBasis: basis,
      annualRate: rate,
      months: termMonths,
    });
    if (!r) return null;
    return {
      ...r,
      years: yearlySummary(amortizationSchedule(r.amountFinanced, rate, termMonths)),
    };
  }, [valid, price, down, trade, tax, basis, rate, termMonths]);

  return (
    <CalculatorShell
      title="Vehicle and loan details"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <NumberInput
            label="Vehicle price"
            prefix="$"
            decimals={0}
            value={price}
            onChange={(v) => onChange({ price: v })}
            {...LIMITS.price}
          />
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Down payment"
              prefix="$"
              decimals={0}
              value={down}
              onChange={(v) => onChange({ down: v })}
              {...LIMITS.money}
            />
            <NumberInput
              label="Trade-in value"
              prefix="$"
              decimals={0}
              value={trade}
              onChange={(v) => onChange({ trade: v })}
              {...LIMITS.money}
            />
          </div>
          <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3">
            <NumberInput
              label="Sales tax"
              suffix="%"
              decimals={3}
              value={tax}
              onChange={(v) => onChange({ tax: v })}
              {...LIMITS.tax}
            />
            <Select
              label="Tax applies to"
              value={basis}
              options={basisOptions}
              onChange={(next) => onChange({ basis: next })}
            />
          </div>
          <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3">
            <NumberInput
              label="APR"
              suffix="%"
              decimals={3}
              value={rate}
              onChange={(v) => onChange({ rate: v })}
              {...LIMITS.rate}
            />
            <Select
              label="Loan term"
              value={months}
              options={monthOptions}
              onChange={(next) => onChange({ months: next })}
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
              value={formatCurrency(results.monthlyPayment)}
              detail={`${termMonths} payments on ${formatCurrency(results.amountFinanced, { decimals: 0 })} financed`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label="Total interest"
                value={formatCurrency(results.totalInterest, { decimals: 0 })}
              />
              <ResultCard
                label="Total cost"
                value={formatCurrency(results.totalCost, { decimals: 0 })}
                detail="Price + tax + interest"
              />
              <ResultCard
                label="Amount financed"
                value={formatCurrency(results.amountFinanced, { decimals: 0 })}
              />
              <ResultCard
                label="Sales tax"
                value={formatCurrency(results.salesTax, { decimals: 0 })}
              />
            </div>
            <ResultPanel title="Where your money goes">
              <DonutChart
                segments={[
                  {
                    label: "Vehicle price",
                    value: price,
                    color: "var(--color-accent)",
                    display: formatCurrency(price, { decimals: 0 }),
                  },
                  {
                    label: "Sales tax",
                    value: results.salesTax,
                    color: "#14b8a6",
                    display: formatCurrency(results.salesTax, { decimals: 0 }),
                  },
                  {
                    label: "Interest",
                    value: results.totalInterest,
                    color: "#99f6e4",
                    display: formatCurrency(results.totalInterest, { decimals: 0 }),
                  },
                ]}
              />
            </ResultPanel>
          </>
        )
      }
      invalidMessage="Enter the vehicle price, down payment, trade-in, sales tax and APR within the allowed ranges to see your payment."
    >
      {results && results.amountFinanced > 0 && <AmortizationTable years={results.years} />}
    </CalculatorShell>
  );
}
