"use client";

import { Suspense } from "react";
import { CHART_COLORS } from "@/components/ui/chartConfig";
import { DonutChart } from "@/components/ui/DonutChart";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { personalLoan } from "@/lib/formulas/debt";
import { yearlySummary } from "@/lib/formulas/loan";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { AmortizationTable } from "./AmortizationTable";
import { CalculatorShell, inRange, ResultPanel } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  amount: { min: 100, max: 10_000_000 },
  rate: { min: 0, max: 100 },
  percent: { min: 0, max: 50 },
  feeAmount: { min: 0, max: 10_000_000 },
};

const schema = {
  amount: { type: "number", default: 15_000, ...LIMITS.amount },
  rate: { type: "number", default: 11, ...LIMITS.rate },
  months: { type: "enum", default: "60", values: ["12", "24", "36", "48", "60", "72", "84"] },
  fee: { type: "number", default: 6, ...LIMITS.feeAmount },
  feeMode: { type: "enum", default: "percent", values: ["percent", "amount"] },
} as const;

type Values = ParamValues<typeof schema>;

const monthOptions = schema.months.values.map((m) => ({
  value: m,
  label: `${Number(m) / 12} ${m === "12" ? "year" : "years"} (${m} months)`,
}));

const feeModeOptions = [
  { value: "percent", label: "%" },
  { value: "amount", label: "$" },
] as const;

const money = (n: number) => formatCurrency(n);

export function PersonalLoanCalculator() {
  return (
    <Suspense fallback={<PersonalLoanView values={defaultValues(schema)} onChange={() => {}} />}>
      <ConnectedPersonalLoan />
    </Suspense>
  );
}

function ConnectedPersonalLoan() {
  const [values, update] = useUrlState(schema);
  return <PersonalLoanView values={values} onChange={update} />;
}

function PersonalLoanView({
  values,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const { amount, rate, months, fee, feeMode } = values;
  const feeLimits = feeMode === "percent" ? LIMITS.percent : LIMITS.feeAmount;
  const valid =
    inRange(amount, LIMITS.amount) && inRange(rate, LIMITS.rate) && inRange(fee, feeLimits);
  const r = valid ? personalLoan(amount, rate, Number(months), fee, feeMode) : null;
  const feeTooBig = valid && !r;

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
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Interest rate"
              suffix="%"
              decimals={3}
              value={rate}
              onChange={(v) => onChange({ rate: v })}
              {...LIMITS.rate}
            />
            <SelectMonths value={months} onChange={(next) => onChange({ months: next })} />
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_5.5rem] gap-3">
            <NumberInput
              label="Origination fee"
              prefix={feeMode === "amount" ? "$" : undefined}
              suffix={feeMode === "percent" ? "%" : undefined}
              decimals={2}
              value={fee}
              onChange={(v) => onChange({ fee: v })}
              hint="Optional. Enter 0 if your loan has no fee."
              {...feeLimits}
            />
            <Select
              label="As"
              value={feeMode}
              options={feeModeOptions}
              onChange={(next) => {
                if (next === feeMode || !inRange(amount, LIMITS.amount)) return;
                // Keep the same fee when switching between % and $.
                const converted =
                  next === "amount"
                    ? Math.round(amount * fee) / 100
                    : Math.round((fee / amount) * 10_000) / 100;
                onChange({ feeMode: next, fee: converted });
              }}
            />
          </div>
          {feeTooBig && (
            <p className="text-sm text-red-600">The fee must be smaller than the loan amount.</p>
          )}
        </>
      }
      results={
        r && (
          <>
            <ResultCard
              highlight
              label="Monthly payment"
              value={money(r.monthlyPayment)}
              detail={`${months} payments at ${formatPercent(rate)} interest`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label="APR with fee"
                value={formatPercent(r.apr, { decimals: 2 })}
                detail={r.fee > 0 ? "The true yearly cost" : "Same as the rate: no fee"}
              />
              <ResultCard
                label="You receive"
                value={money(r.netProceeds)}
                detail={`After a ${money(r.fee)} fee`}
              />
              <ResultCard label="Total interest" value={money(r.totalInterest)} />
              <ResultCard
                label="Total cost of borrowing"
                value={money(r.totalCost)}
                detail="Interest + fee"
              />
            </div>
            <ResultPanel title="What the loan costs">
              <DonutChart
                segments={[
                  {
                    label: "Interest",
                    value: r.totalInterest,
                    color: CHART_COLORS[0],
                    display: money(r.totalInterest),
                  },
                  {
                    label: "Origination fee",
                    value: r.fee,
                    color: CHART_COLORS[1],
                    display: money(r.fee),
                  },
                ]}
              />
            </ResultPanel>
          </>
        )
      }
      invalidMessage="Enter a loan amount, rate and fee within the allowed ranges to see your payment and APR."
    >
      {r && <AmortizationTable years={yearlySummary(r.schedule)} />}
    </CalculatorShell>
  );
}

function SelectMonths({
  value,
  onChange,
}: {
  value: Values["months"];
  onChange: (next: Values["months"]) => void;
}) {
  return <Select label="Term" value={value} options={monthOptions} onChange={onChange} />;
}
