"use client";

import { Suspense } from "react";
import { CHART_COLORS } from "@/components/ui/chartConfig";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { yearlySummary } from "@/lib/formulas/loan";
import { extraToPayOffIn } from "@/lib/formulas/mortgagePayoff";
import { overpayment } from "@/lib/formulas/ukMortgageTools";
import { formatCurrency } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { addMonths, formatDuration, formatYearMonth, type YearMonth } from "@/lib/utils/yearMonth";
import { AmortizationTable } from "./AmortizationTable";
import { CalculatorShell, inRange } from "./CalculatorShell";
import { LazyStackedColumnChart } from "./LazyChart";
import { useToday } from "./useToday";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  balance: { min: 1_000, max: 10_000_000 },
  rate: { min: 0, max: 20 },
  years: { min: 1, max: 40 },
  extra: { min: 0, max: 1_000_000 },
};

const schema = {
  mode: { type: "enum", default: "extra", values: ["extra", "target"] },
  balance: { type: "number", default: 250_000, ...LIMITS.balance },
  rate: { type: "number", default: 6.5, ...LIMITS.rate },
  years: { type: "number", default: 25, ...LIMITS.years },
  monthly: { type: "number", default: 200, ...LIMITS.extra },
  lump: { type: "number", default: 0, ...LIMITS.extra },
  target: { type: "number", default: 15, ...LIMITS.years },
} as const;

type Values = ParamValues<typeof schema>;

const modeOptions = [
  { value: "extra", label: "I know how much extra I can pay" },
  { value: "target", label: "I want to pay it off by a target" },
] as const;

const money = (n: number, decimals = 2) => formatCurrency(n, { decimals });
const axisMoney = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: n >= 10_000 ? "compact" : "standard",
    maximumFractionDigits: n >= 10_000 ? 1 : 0,
  }).format(n);

export function MortgagePayoffCalculator() {
  return (
    <Suspense
      fallback={<PayoffView values={defaultValues(schema)} onChange={() => {}} today={null} />}
    >
      <ConnectedPayoff />
    </Suspense>
  );
}

function ConnectedPayoff() {
  const [values, update] = useUrlState(schema);
  const today = useToday();
  return <PayoffView values={values} onChange={update} today={today} />;
}

function PayoffView({
  values: v,
  onChange,
  today,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
  today: YearMonth | null;
}) {
  const targetMode = v.mode === "target";
  const base =
    inRange(v.balance, LIMITS.balance) &&
    inRange(v.rate, LIMITS.rate) &&
    inRange(v.years, LIMITS.years);
  const target =
    targetMode && base && inRange(v.target, LIMITS.years)
      ? extraToPayOffIn(v.balance, v.rate, v.years, v.target)
      : null;
  const monthlyExtra = targetMode ? (target?.extraMonthly ?? NaN) : v.monthly;
  const lump = targetMode ? 0 : v.lump;
  const valid =
    base &&
    Number.isFinite(monthlyExtra) &&
    inRange(monthlyExtra, LIMITS.extra) &&
    inRange(lump, LIMITS.extra);
  const r = valid
    ? overpayment({
        balance: v.balance,
        annualRate: v.rate,
        remainingYears: v.years,
        monthlyOverpayment: monthlyExtra,
        lumpSum: lump,
      })
    : null;
  // The last payment is `months` from now; before hydration we show durations only.
  const endDate = (months: number) =>
    today ? formatYearMonth(addMonths(today, months - 1)) : `in ${formatDuration(months)}`;

  return (
    <CalculatorShell
      title="Your mortgage"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <Select
            label="What do you want to work out?"
            value={v.mode}
            options={modeOptions}
            onChange={(next) => onChange({ mode: next })}
          />
          <NumberInput
            label="Loan balance"
            prefix="$"
            decimals={0}
            value={v.balance}
            onChange={(n) => onChange({ balance: n })}
            hint="What you still owe, from your statement"
            {...LIMITS.balance}
          />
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
              label="Years left"
              suffix="years"
              decimals={0}
              value={v.years}
              onChange={(n) => onChange({ years: n })}
              {...LIMITS.years}
            />
          </div>
          {targetMode ? (
            <NumberInput
              label="Pay it off in"
              suffix="years"
              decimals={0}
              value={v.target}
              onChange={(n) => onChange({ target: n })}
              hint="Fewer years than you have left"
              {...LIMITS.years}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                label="Extra each month"
                prefix="$"
                decimals={0}
                value={v.monthly}
                onChange={(n) => onChange({ monthly: n })}
                {...LIMITS.extra}
              />
              <NumberInput
                label="One-time payment"
                prefix="$"
                decimals={0}
                value={v.lump}
                onChange={(n) => onChange({ lump: n })}
                hint="Paid now"
                {...LIMITS.extra}
              />
            </div>
          )}
        </>
      }
      results={
        r && (
          <>
            {targetMode && target ? (
              <ResultCard
                highlight
                label={`Extra needed to pay off in ${v.target} years`}
                value={`${money(target.extraMonthly, 0)} a month`}
                detail={`${money(target.normalPayment)} → about ${money(target.normalPayment + target.extraMonthly)} principal and interest`}
              />
            ) : (
              <ResultCard
                highlight
                label="Interest saved"
                value={money(r.interestSaved, 0)}
                detail={`Paid off ${formatDuration(r.monthsSaved)} sooner`}
              />
            )}
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label="Payoff date"
                value={endDate(r.monthsWith)}
                detail={`Instead of ${endDate(r.monthsWithout)}`}
              />
              <ResultCard
                label="Time saved"
                value={formatDuration(r.monthsSaved)}
                detail={`${r.monthsWith} payments left instead of ${r.monthsWithout}`}
              />
              {targetMode ? (
                <ResultCard label="Interest saved" value={money(r.interestSaved, 0)} />
              ) : (
                <ResultCard
                  label="Monthly payment"
                  value={money(r.monthlyPayment)}
                  detail="Principal and interest, before extra"
                />
              )}
              <ResultCard
                label="Total interest"
                value={money(r.interestWith, 0)}
                detail={`vs ${money(r.interestWithout, 0)} without extra payments`}
              />
            </div>
            <p className="text-xs leading-5 text-zinc-500">
              Principal and interest only; taxes and insurance in an escrow payment don&rsquo;t
              change. Ask your servicer to apply extra payments to the principal, and check your
              loan has no prepayment penalty.
            </p>
          </>
        )
      }
      invalidMessage={
        targetMode
          ? "Enter your balance, rate and years left, and a target sooner than the years you have left."
          : "Enter your balance, rate, years left and a one-time payment smaller than the balance."
      }
    >
      {r && r.monthsSaved > 0 && (
        <section
          aria-labelledby="payoff-chart"
          className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-7"
        >
          <h2 id="payoff-chart" className="mb-1 text-xl font-semibold tracking-tight text-zinc-900">
            Balance by year
          </h2>
          <p className="mb-4 text-sm text-zinc-600">
            What you&rsquo;d still owe at the end of each year, with and without extra payments.
          </p>
          <LazyStackedColumnChart
            title="Mortgage balance by year with and without extra payments"
            grouped
            series={[
              { key: "without", label: "Without extra payments", color: CHART_COLORS[1] },
              { key: "with", label: "With extra payments", color: CHART_COLORS[0] },
            ]}
            rows={r.years.map((y) => ({
              label: String(y.year),
              tooltip: `Year ${y.year}`,
              values: [y.balanceWithout, y.balanceWith],
            }))}
            formatValue={(n) => money(n, 0)}
            formatAxis={axisMoney}
          />
        </section>
      )}
      {r && (
        <AmortizationTable
          years={yearlySummary(r.scheduleWith)}
          csvFilename="mortgage-payoff.csv"
        />
      )}
    </CalculatorShell>
  );
}
