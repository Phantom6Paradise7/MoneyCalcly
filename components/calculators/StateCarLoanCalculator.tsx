"use client";

import { Suspense } from "react";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { getUsState, type UsState } from "@/lib/data/us-states";
import { calculateStateCarLoan } from "@/lib/formulas/carLoan";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { CalculatorShell, inRange } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  price: { min: 100, max: 10_000_000 },
  money: { min: 0, max: 10_000_000 },
  local: { min: 0, max: 10 },
  rate: { min: 0, max: 50 },
};

const MONTHS = ["24", "36", "48", "60", "72", "84"] as const;
const monthOptions = MONTHS.map((m) => ({ value: m, label: `${m} months` }));

/** URL params. Defaults for the local rate and option come from the state (see `schemaFor`). */
function schemaFor(state: UsState) {
  const local = state.vehicleTax.local;
  return {
    price: { type: "number", default: 35_000, ...LIMITS.price },
    down: { type: "number", default: 5_000, ...LIMITS.money },
    trade: { type: "number", default: 0, ...LIMITS.money },
    rebate: { type: "number", default: 0, ...LIMITS.money },
    local: {
      type: "number",
      default: local.kind === "rate" || local.kind === "first5000" ? local.defaultRate : 0,
      ...LIMITS.local,
    },
    place: {
      type: "enum",
      default: local.kind === "options" ? local.options[0].id : "none",
      values: local.kind === "options" ? local.options.map((o) => o.id) : ["none"],
    },
    used: { type: "enum", default: "new", values: ["new", "used"] },
    rate: { type: "number", default: 7, ...LIMITS.rate },
    months: { type: "enum", default: "60", values: MONTHS },
  } as const;
}

type Schema = ReturnType<typeof schemaFor>;
type Values = ParamValues<Schema>;

const money = (n: number, decimals = 2) => formatCurrency(n, { decimals });

export function StateCarLoanCalculator({ stateSlug }: { stateSlug: string }) {
  const state = getUsState(stateSlug)!;
  const schema = schemaFor(state);
  return (
    <Suspense
      fallback={
        <StateCarLoanView state={state} values={defaultValues(schema)} onChange={() => {}} />
      }
    >
      <ConnectedStateCarLoan state={state} schema={schema} />
    </Suspense>
  );
}

function ConnectedStateCarLoan({ state, schema }: { state: UsState; schema: Schema }) {
  const [values, update] = useUrlState(schema);
  return <StateCarLoanView state={state} values={values} onChange={update} />;
}

function StateCarLoanView({
  state,
  values: v,
  onChange,
}: {
  state: UsState;
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const rules = state.vehicleTax;
  const local = rules.local;
  const localRate =
    local.kind === "options"
      ? (local.options.find((o) => o.id === v.place)?.rate ?? 0)
      : local.kind === "none"
        ? 0
        : Math.min(v.local, local.maxRate);
  const months = Number(v.months);
  const valid =
    inRange(v.price, LIMITS.price) &&
    inRange(v.down, LIMITS.money) &&
    inRange(v.trade, LIMITS.money) &&
    inRange(v.rebate, LIMITS.money) &&
    inRange(v.local, LIMITS.local) &&
    inRange(v.rate, LIMITS.rate);
  const r = valid
    ? calculateStateCarLoan(
        {
          price: v.price,
          downPayment: v.down,
          tradeIn: v.trade,
          rebate: rules.rebates ? v.rebate : 0,
          localRate,
          isNew: v.used === "new",
          annualRate: v.rate,
          months,
        },
        rules,
      )
    : null;
  const taxName = rules.system === "tavt" ? "TAVT" : "Sales tax";
  const totalRate = rules.stateRate + localRate;

  return (
    <CalculatorShell
      title={`Your car in ${state.name}`}
      onReset={() => onChange(defaultValues(schemaFor(state)))}
      inputs={
        <>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Vehicle price"
              prefix="$"
              decimals={0}
              value={v.price}
              onChange={(n) => onChange({ price: n })}
              {...LIMITS.price}
            />
            <NumberInput
              label="Down payment"
              prefix="$"
              decimals={0}
              value={v.down}
              onChange={(n) => onChange({ down: n })}
              {...LIMITS.money}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Trade-in value"
              prefix="$"
              decimals={0}
              value={v.trade}
              onChange={(n) => onChange({ trade: n })}
              {...LIMITS.money}
            />
            {rules.rebates && (
              <NumberInput
                label={rules.rebates === "taxable" ? "Manufacturer rebate" : "Rebate"}
                prefix="$"
                decimals={0}
                value={v.rebate}
                onChange={(n) => onChange({ rebate: n })}
                hint={rules.rebateNote}
                {...LIMITS.money}
              />
            )}
          </div>
          {rules.tradeIn === "new-vehicles-only" && (
            <Select
              label="Vehicle"
              value={v.used}
              options={[
                { value: "new", label: "New" },
                { value: "used", label: "Used" },
              ]}
              onChange={(next) => onChange({ used: next })}
              hint="Trade-in credit only applies to new vehicles"
            />
          )}
          {(local.kind === "rate" || local.kind === "first5000") && (
            <NumberInput
              label={local.label}
              suffix="%"
              decimals={3}
              value={v.local}
              onChange={(n) => onChange({ local: n })}
              hint={local.hint}
              min={0}
              max={local.maxRate}
            />
          )}
          {local.kind === "options" && (
            <Select
              label={local.label}
              value={v.place}
              options={local.options.map((o) => ({ value: o.id, label: o.label }))}
              onChange={(next) => onChange({ place: next })}
            />
          )}
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Interest rate (APR)"
              suffix="%"
              decimals={2}
              value={v.rate}
              onChange={(n) => onChange({ rate: n })}
              {...LIMITS.rate}
            />
            <Select
              label="Loan term"
              value={v.months}
              options={monthOptions}
              onChange={(next) => onChange({ months: next })}
            />
          </div>
        </>
      }
      results={
        r && (
          <>
            <ResultCard
              highlight
              label="Monthly payment"
              value={money(r.monthlyPayment)}
              detail={`${months} payments on ${money(r.amountFinanced, 0)} financed at ${formatPercent(v.rate)}`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label={taxName}
                value={money(r.totalTax)}
                detail={
                  local.kind === "first5000" && localRate > 0
                    ? `${formatPercent(rules.stateRate, { decimals: 3 })} on ${money(r.taxableAmount, 0)} + ${formatPercent(localRate, { decimals: 3 })} on up to $5,000`
                    : `${formatPercent(totalRate, { decimals: 3 })} on ${money(r.taxableAmount, 0)}`
                }
              />
              <ResultCard
                label="Trade-in credit"
                value={v.trade > 0 ? (r.tradeInCredited ? "Applied" : "Not applied") : "—"}
                detail={
                  v.trade > 0
                    ? r.tradeInCredited
                      ? `Lowers the taxable price by ${money(v.trade, 0)}`
                      : "Taxed on the full price"
                    : "No trade-in entered"
                }
              />
              <ResultCard label="Total interest" value={money(r.totalInterest, 0)} />
              <ResultCard
                label="Total cost"
                value={money(r.totalCost, 0)}
                detail={`Price + ${taxName.toLowerCase()} + interest`}
              />
            </div>
            {local.kind === "first5000" && r.localTax > 0 && (
              <p className="text-xs leading-5 text-zinc-600">
                County surtax: {money(r.localTax)} (on the first $5,000 only).
              </p>
            )}
            <ul className="list-disc space-y-1 pl-4 text-xs leading-5 text-zinc-500">
              {[
                ...rules.notes,
                ...(!rules.rebates && rules.rebateNote ? [rules.rebateNote] : []),
              ].map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </>
        )
      }
      invalidMessage="Enter a price, down payment, trade-in, rate and local tax within the allowed ranges."
    />
  );
}
