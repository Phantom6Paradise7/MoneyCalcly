"use client";

import { Suspense } from "react";
import { Callout } from "@/components/ui/Callout";
import { DataTable } from "@/components/ui/DataTable";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { UK_TAX_YEAR } from "@/lib/data/uk-tax";
import { firstTimeBuyer, INCOME_MULTIPLES } from "@/lib/formulas/firstTimeBuyer";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { CalculatorShell, inRange } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  price: { min: 10_000, max: 10_000_000 },
  deposit: { min: 0, max: 10_000_000 },
  income: { min: 0, max: 10_000_000 },
  rate: { min: 0, max: 20 },
  years: { min: 1, max: 40 },
};

const schema = {
  price: { type: "number", default: 250_000, ...LIMITS.price },
  deposit: { type: "number", default: 25_000, ...LIMITS.deposit },
  income: { type: "number", default: 55_000, ...LIMITS.income },
  income2: { type: "number", default: 0, ...LIMITS.income },
  rate: { type: "number", default: 4.5, ...LIMITS.rate },
  years: { type: "number", default: 30, ...LIMITS.years },
} as const;

type Values = ParamValues<typeof schema>;

const money = (n: number, decimals = 2) =>
  formatCurrency(n, { currency: "GBP", locale: "en-GB", decimals });

/** Compact pounds for the rough range, e.g. £247.5K, so it fits a half-width card on phones. */
const compact = (n: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);

const statusText = {
  within: "Within the rough estimate",
  stretch: "At the top of the rough estimate",
  above: "Above the rough estimate",
} as const;

export function FirstTimeBuyerUkCalculator() {
  return (
    <Suspense fallback={<FirstTimeBuyerView values={defaultValues(schema)} onChange={() => {}} />}>
      <ConnectedFirstTimeBuyer />
    </Suspense>
  );
}

function ConnectedFirstTimeBuyer() {
  const [values, update] = useUrlState(schema);
  return <FirstTimeBuyerView values={values} onChange={update} />;
}

function FirstTimeBuyerView({
  values: v,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const valid =
    inRange(v.price, LIMITS.price) &&
    inRange(v.deposit, LIMITS.deposit) &&
    inRange(v.income, LIMITS.income) &&
    inRange(v.income2, LIMITS.income) &&
    inRange(v.rate, LIMITS.rate) &&
    inRange(v.years, LIMITS.years);
  const r = valid
    ? firstTimeBuyer({
        price: v.price,
        deposit: v.deposit,
        incomes: [v.income, v.income2],
        annualRate: v.rate,
        years: v.years,
      })
    : null;

  return (
    <CalculatorShell
      title="Your first home"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Property price"
              prefix="£"
              decimals={0}
              value={v.price}
              onChange={(n) => onChange({ price: n })}
              {...LIMITS.price}
            />
            <NumberInput
              label="Your deposit"
              prefix="£"
              decimals={0}
              value={v.deposit}
              onChange={(n) => onChange({ deposit: n })}
              {...LIMITS.deposit}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Your income"
              prefix="£"
              suffix="/yr"
              decimals={0}
              value={v.income}
              onChange={(n) => onChange({ income: n })}
              hint="Before tax"
              {...LIMITS.income}
            />
            <NumberInput
              label="Second applicant"
              prefix="£"
              suffix="/yr"
              decimals={0}
              value={v.income2}
              onChange={(n) => onChange({ income2: n })}
              hint="0 if buying alone"
              {...LIMITS.income}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Interest rate"
              suffix="%"
              decimals={2}
              value={v.rate}
              onChange={(n) => onChange({ rate: n })}
              hint="An example rate"
              {...LIMITS.rate}
            />
            <NumberInput
              label="Mortgage term"
              suffix="years"
              decimals={0}
              value={v.years}
              onChange={(n) => onChange({ years: n })}
              {...LIMITS.years}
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
              detail={`Repayment mortgage of ${money(r.loanAmount, 0)} over ${v.years} years at ${formatPercent(v.rate)}`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label="Loan to value (LTV)"
                value={formatPercent(r.ltv, { decimals: 1 })}
                detail={`${formatPercent(r.depositPercent, { decimals: 1 })} deposit`}
              />
              <ResultCard
                label="Stamp Duty"
                value={money(r.stampDuty, 0)}
                detail={
                  r.reliefApplies
                    ? `With first-time buyer relief (saves ${money(r.stampDutyWithoutRelief - r.stampDuty, 0)})`
                    : "No relief above £500,000"
                }
              />
              <ResultCard
                label="Rough borrowing estimate"
                value={`${compact(r.borrowing.low)}–${compact(r.borrowing.high)}`}
                detail={`${INCOME_MULTIPLES.low}–${INCOME_MULTIPLES.high}× income (an assumption)`}
              />
              <ResultCard
                label="Cash needed upfront"
                value={money(r.upfrontCash, 0)}
                detail="Deposit + Stamp Duty, before fees"
              />
            </div>
            <p className="text-sm text-zinc-700">
              <span className="font-semibold">{statusText[r.borrowingStatus]}:</span> you need to
              borrow {money(r.loanAmount, 0)}. Lenders set their own limits and check your spending
              and credit, so this is only a guide.
            </p>
            <DataTable
              caption="Deposit you'd need"
              rows={r.depositTargets}
              rowKey={(row) => row.percent}
              columns={[
                { key: "pct", header: "Deposit", render: (row) => `${row.percent}%` },
                {
                  key: "dep",
                  header: "Amount",
                  align: "right",
                  render: (row) => money(row.deposit, 0),
                },
                {
                  key: "pay",
                  header: "Monthly payment",
                  align: "right",
                  render: (row) => money(row.monthlyPayment),
                },
              ]}
            />
            {r.borrowingStatus === "above" && (
              <Callout type="note" title="Above the rough estimate">
                <p>
                  The loan is more than {INCOME_MULTIPLES.high} times your combined income. A bigger
                  deposit, a cheaper home or a second applicant would bring it down.
                </p>
              </Callout>
            )}
            <p className="text-xs leading-5 text-zinc-500">
              Stamp Duty uses {UK_TAX_YEAR} rates for England and Northern Ireland. Scotland and
              Wales have their own taxes.
            </p>
          </>
        )
      }
      invalidMessage="Enter a price, a deposit smaller than the price, your income, a rate and a term."
    />
  );
}
