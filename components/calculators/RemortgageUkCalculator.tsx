"use client";

import { Suspense } from "react";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { remortgage } from "@/lib/formulas/ukMortgageTools";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { CalculatorShell, inRange } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  balance: { min: 1_000, max: 10_000_000 },
  rate: { min: 0, max: 20 },
  years: { min: 1, max: 40 },
  fees: { min: 0, max: 100_000 },
  erc: { min: 0, max: 10 },
};

const schema = {
  balance: { type: "number", default: 180_000, ...LIMITS.balance },
  rate: { type: "number", default: 6.5, ...LIMITS.rate },
  years: { type: "number", default: 20, ...LIMITS.years },
  newRate: { type: "number", default: 4.5, ...LIMITS.rate },
  newYears: { type: "number", default: 20, ...LIMITS.years },
  fees: { type: "number", default: 999, ...LIMITS.fees },
  erc: { type: "number", default: 0, ...LIMITS.erc },
  deal: { type: "enum", default: "5", values: ["2", "5"] },
} as const;

type Values = ParamValues<typeof schema>;

const money = (n: number, decimals = 2) =>
  formatCurrency(n, { currency: "GBP", locale: "en-GB", decimals });

const dealOptions = [
  { value: "2", label: "2-year deal" },
  { value: "5", label: "5-year deal" },
] as const;

export function RemortgageUkCalculator() {
  return (
    <Suspense fallback={<RemortgageView values={defaultValues(schema)} onChange={() => {}} />}>
      <ConnectedRemortgage />
    </Suspense>
  );
}

function ConnectedRemortgage() {
  const [values, update] = useUrlState(schema);
  return <RemortgageView values={values} onChange={update} />;
}

function RemortgageView({
  values: v,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const valid =
    inRange(v.balance, LIMITS.balance) &&
    inRange(v.rate, LIMITS.rate) &&
    inRange(v.years, LIMITS.years) &&
    inRange(v.newRate, LIMITS.rate) &&
    inRange(v.newYears, LIMITS.years) &&
    inRange(v.fees, LIMITS.fees) &&
    inRange(v.erc, LIMITS.erc);
  const r = valid
    ? remortgage({
        balance: v.balance,
        currentRate: v.rate,
        remainingYears: v.years,
        newRate: v.newRate,
        newYears: v.newYears,
        fees: v.fees,
        ercPercent: v.erc,
        dealYears: Number(v.deal),
      })
    : null;
  const dealYears = Number(v.deal);

  return (
    <CalculatorShell
      title="Your remortgage"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <NumberInput
            label="Mortgage balance"
            prefix="£"
            decimals={0}
            value={v.balance}
            onChange={(n) => onChange({ balance: n })}
            hint="What you still owe"
            {...LIMITS.balance}
          />
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-zinc-900">Current mortgage</legend>
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                label="Current rate"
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
          </fieldset>
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-zinc-900">New deal</legend>
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                label="New rate"
                suffix="%"
                decimals={2}
                value={v.newRate}
                onChange={(n) => onChange({ newRate: n })}
                {...LIMITS.rate}
              />
              <NumberInput
                label="New term"
                suffix="years"
                decimals={0}
                value={v.newYears}
                onChange={(n) => onChange({ newYears: n })}
                {...LIMITS.years}
              />
            </div>
            <Select
              label="Deal length"
              value={v.deal}
              options={dealOptions}
              onChange={(next) => onChange({ deal: next })}
            />
          </fieldset>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Fees"
              prefix="£"
              decimals={0}
              value={v.fees}
              onChange={(n) => onChange({ fees: n })}
              hint="Arrangement, valuation, legal"
              {...LIMITS.fees}
            />
            <NumberInput
              label="Early repayment charge"
              suffix="%"
              decimals={2}
              value={v.erc}
              onChange={(n) => onChange({ erc: n })}
              hint="Of the balance, if any"
              {...LIMITS.erc}
            />
          </div>
        </>
      }
      results={
        r && (
          <>
            <ResultCard
              highlight
              label={r.monthlySaving >= 0 ? "Monthly saving" : "Monthly increase"}
              value={money(Math.abs(r.monthlySaving))}
              detail={`${money(r.currentPayment)} now → ${money(r.newPayment)} a month after remortgaging`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label={`Saving over ${dealYears} years`}
                value={money(r.dealSaving, 0)}
                detail="Interest saved minus all costs"
              />
              <ResultCard
                label="Break-even"
                value={
                  r.breakEvenMonth === null
                    ? "Not reached"
                    : r.breakEvenMonth === 0
                      ? "Straight away"
                      : `Month ${r.breakEvenMonth}`
                }
                detail={
                  r.breakEvenMonth === null
                    ? "Costs aren't covered by savings"
                    : "When savings cover the costs"
                }
              />
              <ResultCard
                label="Switching costs"
                value={money(r.switchingCosts, 0)}
                detail={
                  r.earlyRepaymentCharge > 0
                    ? `Incl. ${money(r.earlyRepaymentCharge, 0)} early repayment charge`
                    : "Fees only"
                }
              />
              <ResultCard
                label={`Interest over ${dealYears} years`}
                value={money(r.newInterest, 0)}
                detail={`vs ${money(r.currentInterest, 0)} at ${formatPercent(v.rate)}`}
              />
            </div>
            {r.dealSaving < 0 && (
              <p className="text-sm text-zinc-700">
                On these numbers, switching costs more than it saves over the deal. Check whether a
                product transfer with lower fees, or waiting until any early repayment charge ends,
                works out better.
              </p>
            )}
            <p className="text-xs leading-5 text-zinc-500">
              Assumes fees are paid upfront and both rates stay fixed for the deal. Compares
              interest, so a longer new term isn&rsquo;t counted as a saving.
            </p>
          </>
        )
      }
      invalidMessage="Enter your balance, both rates and terms, and any fees within the allowed ranges."
    />
  );
}
