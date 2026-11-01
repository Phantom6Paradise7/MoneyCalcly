"use client";

import { Suspense, useState, type ReactNode } from "react";
import { Callout } from "@/components/ui/Callout";
import { CHART_COLORS } from "@/components/ui/chartConfig";
import { DataTable } from "@/components/ui/DataTable";
import { Icon } from "@/components/ui/Icon";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { TextInput } from "@/components/ui/TextInput";
import {
  isValidDebt,
  planDebtPayoff,
  type Debt,
  type DebtPlan,
  type DebtStrategy,
} from "@/lib/formulas/debt";
import { roundCents } from "@/lib/formulas/loan";
import { MAX_DEBTS, parseDebts, serializeDebts } from "@/lib/utils/debtParams";
import { formatCurrency } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { addMonths, formatDuration, formatYearMonth, type YearMonth } from "@/lib/utils/yearMonth";
import { CalculatorShell, inRange } from "./CalculatorShell";
import { LazyStackedColumnChart } from "./LazyChart";
import { useToday } from "./useToday";
import { useUrlState } from "./useUrlState";

const EXAMPLE_DEBTS: Debt[] = [
  { name: "Credit card", balance: 6_500, apr: 24.99, minPayment: 160 },
  { name: "Personal loan", balance: 4_000, apr: 11.5, minPayment: 120 },
  { name: "Medical bill", balance: 900, apr: 0, minPayment: 50 },
];

const LIMITS = {
  balance: { min: 0, max: 10_000_000 },
  apr: { min: 0, max: 100 },
  min: { min: 0, max: 1_000_000 },
  extra: { min: 0, max: 1_000_000 },
};

const schema = {
  // Empty = the example debts above; otherwise "name~balance~apr~min|…" (lib/utils/debtParams).
  debts: { type: "string", default: "", pattern: /^[\s\S]{0,2000}$/ },
  extra: { type: "number", default: 200, ...LIMITS.extra },
} as const;

type Values = ParamValues<typeof schema>;

const STRATEGIES: { key: DebtStrategy; name: string; rule: string }[] = [
  { key: "snowball", name: "Snowball", rule: "Smallest balance first" },
  { key: "avalanche", name: "Avalanche", rule: "Highest APR first" },
];

const money = (n: number) => formatCurrency(n);
const axisMoney = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: n >= 10_000 ? "compact" : "standard",
    maximumFractionDigits: n >= 10_000 ? 1 : 0,
  }).format(n);

export function DebtSnowballCalculator() {
  return (
    <Suspense
      fallback={
        <DebtSnowballView values={defaultValues(schema)} today={null} onChange={() => {}} />
      }
    >
      <ConnectedDebtSnowball />
    </Suspense>
  );
}

function ConnectedDebtSnowball() {
  const [values, update] = useUrlState(schema);
  const today = useToday();
  return <DebtSnowballView values={values} today={today} onChange={update} />;
}

function debtFreeBy(today: YearMonth | null, months: number): string {
  return today ? formatYearMonth(addMonths(today, months)) : `in ${formatDuration(months)}`;
}

function DebtSnowballView({
  values,
  today,
  onChange,
}: {
  values: Values;
  today: YearMonth | null;
  onChange: (patch: Partial<Values>) => void;
}) {
  const debts = parseDebts(values.debts) ?? EXAMPLE_DEBTS;
  const { extra } = values;
  const setDebts = (next: Debt[]) => onChange({ debts: serializeDebts(next) });
  const updateDebt = (i: number, patch: Partial<Debt>) =>
    setDebts(debts.map((d, j) => (j === i ? { ...d, ...patch } : d)));

  const valid =
    debts.length > 0 &&
    debts.every(
      (d) =>
        isValidDebt(d) &&
        inRange(d.balance, LIMITS.balance) &&
        inRange(d.apr, LIMITS.apr) &&
        inRange(d.minPayment, LIMITS.min),
    ) &&
    inRange(extra, LIMITS.extra);
  const plans = valid
    ? {
        snowball: planDebtPayoff(debts, extra, "snowball"),
        avalanche: planDebtPayoff(debts, extra, "avalanche"),
      }
    : null;
  const budget = roundCents(debts.reduce((s, d) => s + (d.minPayment || 0), 0) + (extra || 0));

  let results: ReactNode = null;
  const snow = plans?.snowball;
  const ava = plans?.avalanche;
  if (snow?.status === "payment-too-low" || ava?.status === "payment-too-low") {
    const p = (snow?.status === "payment-too-low" ? snow : ava) as Extract<
      DebtPlan,
      { status: "payment-too-low" }
    >;
    results = (
      <Callout type="note" title="Your payments don't cover the interest">
        <p>
          These debts are charged about <strong>{money(p.monthlyInterest)}</strong> in interest this
          month, but your minimums plus extra add up to {money(p.monthlyBudget)}. Increase the extra
          payment so the total is well above the interest.
        </p>
      </Callout>
    );
  } else if (snow?.status === "too-long" || ava?.status === "too-long") {
    results = (
      <Callout type="note" title="This would take more than 100 years">
        <p>
          Your payments barely cover the interest. Add to the extra payment to see a payoff date.
        </p>
      </Callout>
    );
  } else if (snow?.status === "ok" && ava?.status === "ok") {
    const saved = roundCents(snow.totalInterest - ava.totalInterest);
    const monthsDiff = snow.months - ava.months;
    const best = saved > 0 ? ava : saved < 0 ? snow : null;
    results = (
      <>
        <ResultCard
          highlight
          label={best ? `${best === ava ? "Avalanche" : "Snowball"} saves` : "Both methods cost"}
          value={best ? money(Math.abs(saved)) : money(ava.totalInterest)}
          detail={
            best
              ? `in interest${monthsDiff !== 0 ? ` and finishes ${formatDuration(Math.abs(monthsDiff))} ${monthsDiff > 0 === (best === ava) ? "sooner" : "later"}` : ""}`
              : "in interest: the same either way, so pick the order that keeps you going"
          }
        />
        <div className="grid gap-3 sm:grid-cols-2">
          {STRATEGIES.map((s) => (
            <StrategyCard
              key={s.key}
              name={s.name}
              rule={s.rule}
              plan={s.key === "snowball" ? snow : ava}
              debtFree={debtFreeBy(today, (s.key === "snowball" ? snow : ava).months)}
              cheapest={best !== null && best === (s.key === "snowball" ? snow : ava)}
            />
          ))}
        </div>
      </>
    );
  }

  return (
    <CalculatorShell
      title="Your debts"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <ul className="space-y-3">
            {debts.map((d, i) => (
              <li key={i}>
                <fieldset className="rounded-2xl border border-zinc-200 p-4">
                  <legend className="px-1 text-sm font-semibold text-zinc-900">Debt {i + 1}</legend>
                  <div className="space-y-3">
                    <TextInput
                      label="Name"
                      value={d.name}
                      onChange={(v) => updateDebt(i, { name: v })}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <NumberInput
                        label="Balance"
                        prefix="$"
                        decimals={2}
                        value={d.balance}
                        onChange={(v) => updateDebt(i, { balance: v })}
                        {...LIMITS.balance}
                      />
                      <NumberInput
                        label="APR"
                        suffix="%"
                        decimals={3}
                        value={d.apr}
                        onChange={(v) => updateDebt(i, { apr: v })}
                        {...LIMITS.apr}
                      />
                      <NumberInput
                        label="Minimum"
                        prefix="$"
                        suffix="/mo"
                        decimals={2}
                        value={d.minPayment}
                        onChange={(v) => updateDebt(i, { minPayment: v })}
                        {...LIMITS.min}
                      />
                      {debts.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setDebts(debts.filter((_, j) => j !== i))}
                          className="mt-6 inline-flex items-center justify-center gap-1.5 self-start rounded-lg border border-zinc-200 px-3 py-2.5 text-sm font-medium text-zinc-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                        >
                          Remove<span className="sr-only"> {d.name || `debt ${i + 1}`}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </fieldset>
              </li>
            ))}
          </ul>
          {debts.length < MAX_DEBTS && (
            <button
              type="button"
              onClick={() =>
                setDebts([
                  ...debts,
                  { name: `Debt ${debts.length + 1}`, balance: 1_000, apr: 15, minPayment: 30 },
                ])
              }
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-zinc-300 px-4 py-2.5 text-sm font-semibold text-accent hover:border-accent hover:bg-accent-soft"
            >
              <span aria-hidden="true">+</span> Add a debt
            </button>
          )}
          <NumberInput
            label="Extra payment each month"
            prefix="$"
            suffix="/mo"
            decimals={2}
            value={extra}
            onChange={(v) => onChange({ extra: v })}
            hint={`On top of your minimums. Total each month: ${money(budget)}`}
            {...LIMITS.extra}
          />
        </>
      }
      results={results}
      invalidMessage="Check each debt's balance, APR and minimum payment, and the extra payment."
    >
      {snow?.status === "ok" && ava?.status === "ok" && <PlanDetails snow={snow} ava={ava} />}
    </CalculatorShell>
  );
}

type OkPlan = Extract<DebtPlan, { status: "ok" }>;

function StrategyCard({
  name,
  rule,
  plan,
  debtFree,
  cheapest,
}: {
  name: string;
  rule: string;
  plan: OkPlan;
  debtFree: string;
  cheapest: boolean;
}) {
  return (
    <div
      className={`rounded-xl border bg-white p-4 ${cheapest ? "border-accent ring-1 ring-accent" : "border-zinc-200"}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-zinc-900">{name}</p>
          <p className="text-xs text-zinc-500">{rule}</p>
        </div>
        {cheapest && (
          <span className="flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent-strong">
            <Icon name="check" className="size-3.5" /> Cheapest
          </span>
        )}
      </div>
      <dl className="mt-3 space-y-1.5 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-zinc-600">Debt-free</dt>
          <dd className="text-right font-semibold text-zinc-900">
            {debtFree}
            <span className="block text-xs font-normal text-zinc-500">
              {formatDuration(plan.months)}
            </span>
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-zinc-600">Total interest</dt>
          <dd className="font-semibold text-zinc-900 tabular-nums">{money(plan.totalInterest)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-zinc-600">Total paid</dt>
          <dd className="font-semibold text-zinc-900 tabular-nums">{money(plan.totalPaid)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs font-medium tracking-wide text-zinc-500 uppercase">Payoff order</p>
      <ol className="mt-1 space-y-1 text-sm">
        {plan.payoffOrder.map((d, i) => (
          <li key={d.index} className="flex justify-between gap-3">
            <span className="text-zinc-800">
              {i + 1}. {d.name || `Debt ${d.index + 1}`}
            </span>
            <span className="shrink-0 text-zinc-500 tabular-nums">month {d.month}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function PlanDetails({ snow, ava }: { snow: OkPlan; ava: OkPlan }) {
  const [shown, setShown] = useState<DebtStrategy>("avalanche");
  const longest = Math.max(snow.months, ava.months);
  // Monthly bars for shorter plans, end-of-year bars for long ones (keeps bars readable).
  const monthly = longest <= 36;
  const points = monthly
    ? Array.from({ length: longest }, (_, k) => k + 1)
    : Array.from({ length: Math.ceil(longest / 12) }, (_, k) => Math.min((k + 1) * 12, longest));
  const balanceAt = (plan: OkPlan, month: number) =>
    month > plan.months ? 0 : plan.schedule[month - 1].balance;
  const plan = shown === "snowball" ? snow : ava;

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="debt-chart-title"
        className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-7"
      >
        <h2
          id="debt-chart-title"
          className="mb-1 text-xl font-semibold tracking-tight text-zinc-900"
        >
          Balance left over time
        </h2>
        <p className="mb-4 text-sm text-zinc-600">
          Total owed across all debts at the end of each {monthly ? "month" : "year"}, by method.
        </p>
        <LazyStackedColumnChart
          grouped
          title="Total balance left by period, snowball compared with avalanche"
          series={[
            { key: "snowball", label: "Snowball", color: CHART_COLORS[0] },
            { key: "avalanche", label: "Avalanche", color: CHART_COLORS[1] },
          ]}
          rows={points.map((m) => ({
            label: monthly ? String(m) : `Yr ${Math.ceil(m / 12)}`,
            tooltip: monthly ? `Month ${m}` : `End of year ${Math.ceil(m / 12)}`,
            values: [balanceAt(snow, m), balanceAt(ava, m)],
          }))}
          formatValue={money}
          formatAxis={axisMoney}
        />
      </section>

      <details className="group rounded-3xl border border-zinc-200 bg-white p-5 sm:p-7">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xl font-semibold tracking-tight text-zinc-900 [&::-webkit-details-marker]:hidden">
          Month-by-month schedule
          <span className="text-sm font-medium text-accent group-open:hidden">Show</span>
          <span className="hidden text-sm font-medium text-accent group-open:inline">Hide</span>
        </summary>
        <div className="mt-4 flex gap-2" role="group" aria-label="Show schedule for">
          {STRATEGIES.map((s) => (
            <button
              key={s.key}
              type="button"
              aria-pressed={shown === s.key}
              onClick={() => setShown(s.key)}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                shown === s.key
                  ? "border-accent bg-accent text-white"
                  : "border-zinc-200 text-zinc-700 hover:bg-zinc-50"
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
        <div className="mt-4">
          <DataTable
            caption={`${shown === "snowball" ? "Snowball" : "Avalanche"} month-by-month schedule`}
            maxHeight="28rem"
            rows={plan.schedule}
            rowKey={(r) => r.month}
            columns={[
              { key: "month", header: "Month", render: (r) => r.month },
              {
                key: "payment",
                header: "Payment",
                align: "right",
                render: (r) => money(r.payment),
              },
              {
                key: "interest",
                header: "Interest",
                align: "right",
                render: (r) => money(r.interest),
              },
              {
                key: "balance",
                header: "Balance left",
                align: "right",
                render: (r) => money(r.balance),
              },
              {
                key: "paid",
                header: "Paid off",
                render: (r) => (r.paidOff.length ? r.paidOff.join(", ") : ""),
              },
            ]}
          />
          <p className="mt-3 text-sm text-zinc-600">
            Totals: {money(plan.totalPaid)} paid, of which {money(plan.totalInterest)} is interest.
          </p>
        </div>
      </details>
    </div>
  );
}
