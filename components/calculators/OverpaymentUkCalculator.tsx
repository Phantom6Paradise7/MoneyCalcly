"use client";

import { Suspense } from "react";
import { CHART_COLORS } from "@/components/ui/chartConfig";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { overpayment } from "@/lib/formulas/ukMortgageTools";
import { formatCurrency } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { addMonths, formatDuration, formatYearMonth, type YearMonth } from "@/lib/utils/yearMonth";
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
  balance: { type: "number", default: 200_000, ...LIMITS.balance },
  rate: { type: "number", default: 4.5, ...LIMITS.rate },
  years: { type: "number", default: 25, ...LIMITS.years },
  monthly: { type: "number", default: 200, ...LIMITS.extra },
  lump: { type: "number", default: 0, ...LIMITS.extra },
} as const;

type Values = ParamValues<typeof schema>;

/** Many lenders allow overpayments of up to this percent of the balance a year without charges. */
const PENALTY_FREE_PERCENT = 10;

const money = (n: number, decimals = 2) =>
  formatCurrency(n, { currency: "GBP", locale: "en-GB", decimals });
const axisMoney = (n: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    notation: n >= 10_000 ? "compact" : "standard",
    maximumFractionDigits: n >= 10_000 ? 1 : 0,
  }).format(n);

export function OverpaymentUkCalculator() {
  return (
    <Suspense
      fallback={<OverpaymentView values={defaultValues(schema)} onChange={() => {}} today={null} />}
    >
      <ConnectedOverpayment />
    </Suspense>
  );
}

function ConnectedOverpayment() {
  const [values, update] = useUrlState(schema);
  const today = useToday();
  return <OverpaymentView values={values} onChange={update} today={today} />;
}

function OverpaymentView({
  values: v,
  onChange,
  today,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
  today: YearMonth | null;
}) {
  const valid =
    inRange(v.balance, LIMITS.balance) &&
    inRange(v.rate, LIMITS.rate) &&
    inRange(v.years, LIMITS.years) &&
    inRange(v.monthly, LIMITS.extra) &&
    inRange(v.lump, LIMITS.extra);
  const r = valid
    ? overpayment({
        balance: v.balance,
        annualRate: v.rate,
        remainingYears: v.years,
        monthlyOverpayment: v.monthly,
        lumpSum: v.lump,
      })
    : null;
  // The last payment is `months` from now; before hydration we show durations only.
  const endDate = (months: number) =>
    today ? formatYearMonth(addMonths(today, months - 1), "en-GB") : formatDuration(months);

  return (
    <CalculatorShell
      title="Your mortgage"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <NumberInput
            label="Mortgage balance"
            prefix="£"
            decimals={0}
            value={v.balance}
            onChange={(n) => onChange({ balance: n })}
            {...LIMITS.balance}
          />
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Interest rate"
              suffix="%"
              decimals={2}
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
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Monthly overpayment"
              prefix="£"
              decimals={0}
              value={v.monthly}
              onChange={(n) => onChange({ monthly: n })}
              {...LIMITS.extra}
            />
            <NumberInput
              label="One-off lump sum"
              prefix="£"
              decimals={0}
              value={v.lump}
              onChange={(n) => onChange({ lump: n })}
              hint="Paid now"
              {...LIMITS.extra}
            />
          </div>
        </>
      }
      results={
        r && (
          <>
            <ResultCard
              highlight
              label="Interest saved"
              value={money(r.interestSaved, 0)}
              detail={`Mortgage-free ${formatDuration(r.monthsSaved)} sooner`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label="New end date"
                value={endDate(r.monthsWith)}
                detail={`Instead of ${endDate(r.monthsWithout)}`}
              />
              <ResultCard
                label="Months saved"
                value={String(r.monthsSaved)}
                detail={`${r.monthsWith} payments left instead of ${r.monthsWithout}`}
              />
              <ResultCard
                label="Monthly payment"
                value={money(r.monthlyPayment)}
                detail="Before overpayments"
              />
              <ResultCard
                label="Total interest"
                value={money(r.interestWith, 0)}
                detail={`vs ${money(r.interestWithout, 0)} without overpaying`}
              />
            </div>
            <p
              className={`text-sm ${r.firstYearOverpaymentPercent > PENALTY_FREE_PERCENT ? "font-medium text-amber-800" : "text-zinc-600"}`}
            >
              {r.firstYearOverpaymentPercent > PENALTY_FREE_PERCENT
                ? `You'd overpay ${r.firstYearOverpaymentPercent.toFixed(1)}% of the balance in the first year. Many lenders allow up to ${PENALTY_FREE_PERCENT}% a year without a charge: check your lender before paying more.`
                : `First-year overpayments: ${r.firstYearOverpaymentPercent.toFixed(1)}% of the balance. Many lenders allow up to ${PENALTY_FREE_PERCENT}% a year without a charge; check your lender.`}
            </p>
          </>
        )
      }
      invalidMessage="Enter your balance, rate, years left and a lump sum smaller than the balance."
    >
      {r && r.monthsSaved > 0 && (
        <section
          aria-labelledby="overpay-chart"
          className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-7"
        >
          <h2
            id="overpay-chart"
            className="mb-1 text-xl font-semibold tracking-tight text-zinc-900"
          >
            Balance by year
          </h2>
          <p className="mb-4 text-sm text-zinc-600">
            What you&rsquo;d still owe at the end of each year, with and without overpaying.
          </p>
          <LazyStackedColumnChart
            title="Mortgage balance by year with and without overpayments"
            grouped
            series={[
              { key: "without", label: "Without overpaying", color: CHART_COLORS[1] },
              { key: "with", label: "With overpayments", color: CHART_COLORS[0] },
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
    </CalculatorShell>
  );
}
