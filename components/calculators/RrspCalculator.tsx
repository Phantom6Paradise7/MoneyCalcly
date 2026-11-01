"use client";

import { Suspense } from "react";
import { Callout } from "@/components/ui/Callout";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { RRSP } from "@/lib/data/canada";
import { projectRrsp } from "@/lib/formulas/retirement";
import { formatCurrency } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { CalculatorShell, inRange, ResultPanel } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  money: { min: 0, max: 100_000_000 },
  years: { min: 1, max: 60 },
  ret: { min: -10, max: 30 },
  tax: { min: 0, max: 60 },
};

const schema = {
  balance: { type: "number", default: 25_000, ...LIMITS.money },
  contrib: { type: "number", default: 6_000, ...LIMITS.money },
  years: { type: "number", default: 25, ...LIMITS.years },
  ret: { type: "number", default: 6, ...LIMITS.ret },
  tax: { type: "number", default: 30, ...LIMITS.tax },
  income: { type: "number", default: 75_000, ...LIMITS.money },
  unused: { type: "number", default: 0, ...LIMITS.money },
} as const;

type Values = ParamValues<typeof schema>;

const money = (n: number, decimals = 0) =>
  formatCurrency(n, { currency: "CAD", locale: "en-CA", decimals });

export function RrspCalculator() {
  return (
    <Suspense fallback={<RrspView values={defaultValues(schema)} onChange={() => {}} />}>
      <ConnectedRrsp />
    </Suspense>
  );
}

function ConnectedRrsp() {
  const [values, update] = useUrlState(schema);
  return <RrspView values={values} onChange={update} />;
}

function RrspView({
  values: v,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const valid =
    [v.balance, v.contrib, v.income, v.unused].every((n) => inRange(n, LIMITS.money)) &&
    inRange(v.years, LIMITS.years) &&
    Number.isInteger(v.years) &&
    inRange(v.ret, LIMITS.ret) &&
    inRange(v.tax, LIMITS.tax);
  const r = valid
    ? projectRrsp({
        currentBalance: v.balance,
        yearlyContribution: v.contrib,
        years: v.years,
        annualReturn: v.ret,
        marginalTaxRate: v.tax,
        previousYearIncome: v.income,
        unusedRoom: v.unused,
      })
    : null;
  const maxLimit = RRSP.dollarLimits[RRSP.currentYear];

  return (
    <CalculatorShell
      title="Your RRSP"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Current balance"
              prefix="$"
              decimals={0}
              value={v.balance}
              onChange={(n) => onChange({ balance: n })}
              {...LIMITS.money}
            />
            <NumberInput
              label="Yearly contribution"
              prefix="$"
              decimals={0}
              value={v.contrib}
              onChange={(n) => onChange({ contrib: n })}
              {...LIMITS.money}
            />
            <NumberInput
              label="Years to invest"
              decimals={0}
              value={v.years}
              onChange={(n) => onChange({ years: n })}
              {...LIMITS.years}
            />
            <NumberInput
              label="Expected return"
              suffix="%/yr"
              decimals={2}
              value={v.ret}
              onChange={(n) => onChange({ ret: n })}
              {...LIMITS.ret}
            />
          </div>
          <NumberInput
            label="Marginal tax rate"
            suffix="%"
            decimals={2}
            value={v.tax}
            onChange={(n) => onChange({ tax: n })}
            hint="Your combined federal + provincial rate on your last dollar of income"
            {...LIMITS.tax}
          />
          <fieldset className="rounded-2xl border border-zinc-200 p-4">
            <legend className="px-1 text-sm font-semibold text-zinc-900">Contribution room</legend>
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                label="Last year's earned income"
                prefix="$"
                decimals={0}
                value={v.income}
                onChange={(n) => onChange({ income: n })}
                {...LIMITS.money}
              />
              <NumberInput
                label="Unused room"
                prefix="$"
                decimals={0}
                value={v.unused}
                onChange={(n) => onChange({ unused: n })}
                hint="From your Notice of Assessment"
                {...LIMITS.money}
              />
            </div>
          </fieldset>
        </>
      }
      results={
        r && (
          <>
            <ResultCard
              highlight
              label={`RRSP value in ${v.years} ${v.years === 1 ? "year" : "years"}`}
              value={money(r.futureValue)}
              detail="Before tax on withdrawal, in future dollars"
            />
            {r.overContribution > 0 && (
              <Callout type="note" title="Over your RRSP limit">
                <p>
                  {money(v.contrib)} is {money(r.overContribution)} more than your estimated room of{" "}
                  {money(r.contributionRoom)} (18% of last year&rsquo;s earned income, up to{" "}
                  {money(maxLimit)} for {RRSP.currentYear}, plus unused room). Check the exact limit
                  on your Notice of Assessment or in CRA My Account before contributing.
                </p>
              </Callout>
            )}
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label="Tax refund each year"
                value={money(r.yearlyTaxRefund)}
                detail={`Estimate at ${v.tax}%`}
              />
              <ResultCard
                label="Total refunds"
                value={money(r.totalTaxRefunds)}
                detail={`Over ${v.years} years`}
              />
            </div>
            <ResultPanel title="Where the money comes from">
              <dl className="divide-y divide-zinc-100 text-sm">
                {[
                  ["Starting balance", v.balance],
                  ["Your contributions", r.totalContributions],
                  ["Investment growth", r.growth],
                  ["Your contribution room this year", r.contributionRoom],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-4 py-2">
                    <dt className="text-zinc-600">{label}</dt>
                    <dd className="font-semibold text-zinc-900 tabular-nums">
                      {money(value as number)}
                    </dd>
                  </div>
                ))}
              </dl>
            </ResultPanel>
          </>
        )
      }
      invalidMessage="Enter amounts, years and rates within the allowed ranges to see your RRSP projection."
    />
  );
}
