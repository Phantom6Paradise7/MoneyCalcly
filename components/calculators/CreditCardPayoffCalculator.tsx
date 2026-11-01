"use client";

import { Suspense, type ReactNode } from "react";
import { CHART_COLORS } from "@/components/ui/chartConfig";
import { Callout } from "@/components/ui/Callout";
import { DonutChart } from "@/components/ui/DonutChart";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { paymentForMonths, payoffWithPayment } from "@/lib/formulas/debt";
import { yearlySummary, type AmortizationRow } from "@/lib/formulas/loan";
import { formatCurrency } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { addMonths, formatDuration, formatYearMonth, type YearMonth } from "@/lib/utils/yearMonth";
import { AmortizationTable } from "./AmortizationTable";
import { CalculatorShell, inRange, ResultPanel } from "./CalculatorShell";
import { useToday } from "./useToday";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  balance: { min: 1, max: 10_000_000 },
  apr: { min: 0, max: 100 },
  payment: { min: 1, max: 10_000_000 },
  months: { min: 1, max: 600 },
};

const schema = {
  balance: { type: "number", default: 6_000, ...LIMITS.balance },
  apr: { type: "number", default: 22.99, ...LIMITS.apr },
  mode: { type: "enum", default: "payment", values: ["payment", "months"] },
  payment: { type: "number", default: 200, ...LIMITS.payment },
  months: { type: "number", default: 24, ...LIMITS.months },
} as const;

type Values = ParamValues<typeof schema>;

const modeOptions = [
  { value: "payment", label: "I'll pay a fixed amount each month" },
  { value: "months", label: "I want to be debt-free in a set time" },
] as const;

const money = (n: number) => formatCurrency(n);

export function CreditCardPayoffCalculator() {
  return (
    <Suspense
      fallback={
        <CreditCardPayoffView values={defaultValues(schema)} today={null} onChange={() => {}} />
      }
    >
      <ConnectedCreditCardPayoff />
    </Suspense>
  );
}

function ConnectedCreditCardPayoff() {
  const [values, update] = useUrlState(schema);
  const today = useToday();
  return <CreditCardPayoffView values={values} today={today} onChange={update} />;
}

function debtFreeBy(today: YearMonth | null, months: number): string {
  return today ? formatYearMonth(addMonths(today, months)) : `in ${formatDuration(months)}`;
}

function CreditCardPayoffView({
  values,
  today,
  onChange,
}: {
  values: Values;
  today: YearMonth | null;
  onChange: (patch: Partial<Values>) => void;
}) {
  const { balance, apr, mode, payment, months } = values;
  const baseValid = inRange(balance, LIMITS.balance) && inRange(apr, LIMITS.apr);
  const byPayment =
    mode === "payment" && baseValid && inRange(payment, LIMITS.payment)
      ? payoffWithPayment(balance, apr, payment)
      : null;
  const byMonths =
    mode === "months" && baseValid && inRange(months, LIMITS.months) && Number.isInteger(months)
      ? paymentForMonths(balance, apr, months)
      : null;

  let results: ReactNode = null;
  let schedule: AmortizationRow[] = [];

  if (byPayment?.status === "payment-too-low") {
    results = (
      <Callout type="note" title="This payment won't pay off the card">
        <p>
          Your balance is charged about <strong>{money(byPayment.monthlyInterest)}</strong> in
          interest this month, so a payment of {money(payment)} never reduces it. Pay more than{" "}
          {money(byPayment.monthlyInterest)} a month, ideally much more, to start paying it down.
        </p>
      </Callout>
    );
  } else if (byPayment?.status === "too-long") {
    results = (
      <Callout type="note" title="This would take more than 100 years">
        <p>
          The payment only just covers the interest. Even a modest increase shortens the payoff
          dramatically: try the &ldquo;set time&rdquo; option to see what clears it in a few years.
        </p>
      </Callout>
    );
  } else if (byPayment?.status === "ok") {
    schedule = byPayment.schedule;
    results = (
      <>
        <ResultCard
          highlight
          label="Debt-free in"
          value={formatDuration(byPayment.months)}
          detail={`By ${debtFreeBy(today, byPayment.months)} · last payment ${money(byPayment.finalPayment)}`}
        />
        <div className="grid grid-cols-2 gap-3">
          <ResultCard label="Total interest" value={money(byPayment.totalInterest)} />
          <ResultCard label="Total paid" value={money(byPayment.totalPaid)} />
        </div>
        <CostBreakdown balance={balance} interest={byPayment.totalInterest} />
      </>
    );
  } else if (byMonths) {
    schedule = byMonths.schedule;
    results = (
      <>
        <ResultCard
          highlight
          label="Pay each month"
          value={money(byMonths.monthlyPayment)}
          detail={`For ${months} months · debt-free by ${debtFreeBy(today, months)}`}
        />
        <div className="grid grid-cols-2 gap-3">
          <ResultCard label="Total interest" value={money(byMonths.totalInterest)} />
          <ResultCard label="Total paid" value={money(byMonths.totalPaid)} />
        </div>
        <CostBreakdown balance={balance} interest={byMonths.totalInterest} />
      </>
    );
  }

  return (
    <CalculatorShell
      title="Your card"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <NumberInput
            label="Card balance"
            prefix="$"
            decimals={2}
            value={balance}
            onChange={(v) => onChange({ balance: v })}
            {...LIMITS.balance}
          />
          <NumberInput
            label="APR"
            suffix="%"
            decimals={3}
            value={apr}
            onChange={(v) => onChange({ apr: v })}
            hint="The purchase APR on your statement. Use 0 for a 0% balance transfer."
            {...LIMITS.apr}
          />
          <Select
            label="How do you want to pay it off?"
            value={mode}
            options={modeOptions}
            onChange={(next) => onChange({ mode: next })}
          />
          {mode === "payment" ? (
            <NumberInput
              label="Monthly payment"
              prefix="$"
              suffix="/mo"
              decimals={2}
              value={payment}
              onChange={(v) => onChange({ payment: v })}
              hint="Assumes no new purchases on the card"
              {...LIMITS.payment}
            />
          ) : (
            <NumberInput
              label="Pay it off in"
              suffix="months"
              decimals={0}
              value={months}
              onChange={(v) => onChange({ months: v })}
              {...LIMITS.months}
            />
          )}
        </>
      }
      results={results}
      invalidMessage="Enter your balance, APR and a payment or number of months within the allowed ranges."
    >
      {schedule.length > 0 && <AmortizationTable years={yearlySummary(schedule)} />}
    </CalculatorShell>
  );
}

function CostBreakdown({ balance, interest }: { balance: number; interest: number }) {
  return (
    <ResultPanel title="What you'll pay">
      <DonutChart
        segments={[
          { label: "Balance", value: balance, color: CHART_COLORS[0], display: money(balance) },
          { label: "Interest", value: interest, color: CHART_COLORS[1], display: money(interest) },
        ]}
      />
    </ResultPanel>
  );
}
