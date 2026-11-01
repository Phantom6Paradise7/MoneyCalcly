"use client";

import { Suspense, useMemo } from "react";
import { Callout } from "@/components/ui/Callout";
import { DonutChart } from "@/components/ui/DonutChart";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { amortizationSchedule, yearlySummary } from "@/lib/formulas/loan";
import { calculateMortgage, downPaymentAmount, PMI_AUTO_CANCEL_LTV } from "@/lib/formulas/mortgage";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { AmortizationTable } from "./AmortizationTable";
import { CalculatorShell, inRange, ResultPanel } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  price: { min: 1_000, max: 100_000_000 },
  percent: { min: 0, max: 100 },
  rate: { min: 0, max: 30 },
  yearly: { min: 0, max: 10_000_000 },
};

const schema = {
  price: { type: "number", default: 400_000, ...LIMITS.price },
  down: { type: "number", default: 20, min: 0, max: LIMITS.price.max },
  downMode: { type: "enum", default: "percent", values: ["percent", "amount"] },
  rate: { type: "number", default: 6.5, ...LIMITS.rate },
  term: { type: "enum", default: "30", values: ["30", "20", "15"] },
  tax: { type: "number", default: 4_800, ...LIMITS.yearly },
  ins: { type: "number", default: 1_800, ...LIMITS.yearly },
  pmi: { type: "number", default: 0, ...LIMITS.yearly },
  hoa: { type: "number", default: 0, ...LIMITS.yearly },
} as const;

type Values = ParamValues<typeof schema>;

const termOptions = [
  { value: "30", label: "30 years" },
  { value: "20", label: "20 years" },
  { value: "15", label: "15 years" },
] as const;

const downModeOptions = [
  { value: "percent", label: "%" },
  { value: "amount", label: "$" },
] as const;

// Shades of the single accent so the chart stays on-brand.
const COLORS = {
  pi: "var(--color-accent)",
  tax: "#14b8a6",
  insurance: "#5eead4",
  pmi: "#a1a1aa",
  hoa: "#d4d4d8",
};

function durationText(months: number): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const parts = [
    y > 0 && `${y} year${y === 1 ? "" : "s"}`,
    m > 0 && `${m} month${m === 1 ? "" : "s"}`,
  ];
  return parts.filter(Boolean).join(" ");
}

export function MortgageCalculator() {
  return (
    <Suspense
      fallback={<MortgageCalculatorView values={defaultValues(schema)} onChange={() => {}} />}
    >
      <ConnectedMortgageCalculator />
    </Suspense>
  );
}

function ConnectedMortgageCalculator() {
  const [values, update] = useUrlState(schema);
  return <MortgageCalculatorView values={values} onChange={update} />;
}

function MortgageCalculatorView({
  values,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const { price, down, downMode, rate, term, tax, ins, pmi, hoa } = values;
  const years = Number(term);
  const downLimits =
    downMode === "percent" ? LIMITS.percent : { min: 0, max: Number.isFinite(price) ? price : 0 };
  const valid =
    inRange(price, LIMITS.price) &&
    inRange(down, downLimits) &&
    inRange(rate, LIMITS.rate) &&
    [tax, ins, pmi, hoa].every((n) => inRange(n, LIMITS.yearly));

  const results = useMemo(() => {
    if (!valid) return null;
    const downPayment = downPaymentAmount(price, down, downMode);
    const r = calculateMortgage({
      homePrice: price,
      downPayment,
      annualRate: rate,
      years,
      propertyTaxYear: tax,
      insuranceYear: ins,
      pmiYear: pmi,
      hoaYear: hoa,
    });
    if (!r) return null;
    return {
      ...r,
      downPayment,
      years: yearlySummary(amortizationSchedule(r.loanAmount, rate, years * 12)),
    };
  }, [valid, price, down, downMode, rate, years, tax, ins, pmi, hoa]);

  const breakdown = results
    ? [
        { label: "Principal & interest", value: results.principalAndInterest, color: COLORS.pi },
        { label: "Property tax", value: results.propertyTax, color: COLORS.tax },
        { label: "Home insurance", value: results.insurance, color: COLORS.insurance },
        { label: "PMI", value: results.pmi, color: COLORS.pmi },
        { label: "HOA dues", value: results.hoa, color: COLORS.hoa },
      ]
        .filter((s) => s.value > 0)
        .map((s) => ({ ...s, display: formatCurrency(s.value) }))
    : [];

  return (
    <CalculatorShell
      title="Home and loan details"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <NumberInput
            label="Home price"
            prefix="$"
            decimals={0}
            value={price}
            onChange={(v) => onChange({ price: v })}
            {...LIMITS.price}
          />
          <div className="grid grid-cols-[minmax(0,1fr)_5.5rem] gap-3">
            <NumberInput
              label="Down payment"
              prefix={downMode === "amount" ? "$" : undefined}
              suffix={downMode === "percent" ? "%" : undefined}
              decimals={downMode === "percent" ? 2 : 0}
              value={down}
              onChange={(v) => onChange({ down: v })}
              hint={
                results
                  ? downMode === "percent"
                    ? `${formatCurrency(results.downPayment, { decimals: 0 })} down`
                    : `${formatPercent(results.downPaymentPercent, { decimals: 1 })} of the price`
                  : undefined
              }
              {...downLimits}
            />
            <Select
              label="In"
              value={downMode}
              options={downModeOptions}
              onChange={(next) => {
                if (next === downMode || !Number.isFinite(price) || price <= 0) return;
                // Keep the same down payment when switching between % and $.
                const converted =
                  next === "amount"
                    ? Math.round((price * down) / 100)
                    : Math.round((down / price) * 10_000) / 100;
                onChange({ downMode: next, down: converted });
              }}
            />
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_8rem] gap-3">
            <NumberInput
              label="Interest rate"
              suffix="%"
              decimals={3}
              value={rate}
              onChange={(v) => onChange({ rate: v })}
              {...LIMITS.rate}
            />
            <Select
              label="Loan term"
              value={term}
              options={termOptions}
              onChange={(next) => onChange({ term: next })}
            />
          </div>

          <fieldset className="rounded-2xl border border-zinc-200 p-4">
            <legend className="px-1 text-sm font-semibold text-zinc-900">
              Yearly costs <span className="font-normal text-zinc-500">(optional)</span>
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberInput
                label="Property tax"
                prefix="$"
                suffix="/yr"
                decimals={0}
                value={tax}
                onChange={(v) => onChange({ tax: v })}
                {...LIMITS.yearly}
              />
              <NumberInput
                label="Home insurance"
                prefix="$"
                suffix="/yr"
                decimals={0}
                value={ins}
                onChange={(v) => onChange({ ins: v })}
                {...LIMITS.yearly}
              />
              <NumberInput
                label="PMI"
                prefix="$"
                suffix="/yr"
                decimals={0}
                value={pmi}
                onChange={(v) => onChange({ pmi: v })}
                hint="Mortgage insurance, if your lender requires it"
                {...LIMITS.yearly}
              />
              <NumberInput
                label="HOA dues"
                prefix="$"
                suffix="/yr"
                decimals={0}
                value={hoa}
                onChange={(v) => onChange({ hoa: v })}
                {...LIMITS.yearly}
              />
            </div>
          </fieldset>
        </>
      }
      results={
        results && (
          <>
            <ResultCard
              highlight
              label="Total monthly payment"
              value={formatCurrency(results.totalMonthly)}
              detail={`Principal & interest ${formatCurrency(results.principalAndInterest)} + taxes, insurance and fees`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label="Loan amount"
                value={formatCurrency(results.loanAmount, { decimals: 0 })}
              />
              <ResultCard
                label="Total interest"
                value={formatCurrency(results.totalInterest, { decimals: 0 })}
                detail={`Over ${years} years`}
              />
            </div>
            <ResultPanel title="Monthly payment breakdown">
              <DonutChart segments={breakdown} />
            </ResultPanel>
            {results.pmi > 0 && results.pmiEndMonth !== undefined && (
              <p className="text-sm leading-6 text-zinc-600">
                {results.pmiEndMonth === 0
                  ? "Your loan starts at or below 78% of the home price, so PMI should not normally apply."
                  : `PMI usually ends automatically after about ${durationText(results.pmiEndMonth)}, when the balance reaches ${PMI_AUTO_CANCEL_LTV * 100}% of the home price.`}
              </p>
            )}
            {results.pmi === 0 && results.downPaymentPercent < 20 && results.loanAmount > 0 && (
              <Callout type="note" title="PMI may apply">
                <p>
                  With less than 20% down, most conventional lenders require private mortgage
                  insurance. Add your lender&rsquo;s PMI quote above for a complete payment.
                </p>
              </Callout>
            )}
          </>
        )
      }
      invalidMessage="Enter a home price, down payment and interest rate within the allowed ranges to see your payment."
    >
      {results && results.years.length > 0 && results.loanAmount > 0 && (
        <AmortizationTable years={results.years} />
      )}
    </CalculatorShell>
  );
}
