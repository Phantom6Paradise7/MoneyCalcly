"use client";

import { Suspense } from "react";
import { Callout } from "@/components/ui/Callout";
import { DataTable } from "@/components/ui/DataTable";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { US_401K } from "@/lib/data/us-retirement";
import { project401k } from "@/lib/formulas/retirement";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { CalculatorShell, inRange, ResultPanel } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  age: { min: 16, max: 80 },
  retire: { min: 30, max: 85 },
  salary: { min: 0, max: 10_000_000 },
  pct: { min: 0, max: 100 },
  growth: { min: -10, max: 30 },
  balance: { min: 0, max: 100_000_000 },
};

const schema = {
  age: { type: "number", default: 30, ...LIMITS.age },
  retire: { type: "number", default: 65, ...LIMITS.retire },
  salary: { type: "number", default: 70_000, ...LIMITS.salary },
  raise: { type: "number", default: 3, ...LIMITS.growth },
  contrib: { type: "number", default: 6, ...LIMITS.pct },
  match: { type: "number", default: 50, min: 0, max: 200 },
  matchUpTo: { type: "number", default: 6, ...LIMITS.pct },
  balance: { type: "number", default: 10_000, ...LIMITS.balance },
  ret: { type: "number", default: 7, ...LIMITS.growth },
} as const;

type Values = ParamValues<typeof schema>;

const money = (n: number, decimals = 0) => formatCurrency(n, { decimals });

export function FourOhOneKCalculator() {
  return (
    <Suspense fallback={<FourOhOneKView values={defaultValues(schema)} onChange={() => {}} />}>
      <ConnectedFourOhOneK />
    </Suspense>
  );
}

function ConnectedFourOhOneK() {
  const [values, update] = useUrlState(schema);
  return <FourOhOneKView values={values} onChange={update} />;
}

function FourOhOneKView({
  values: v,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const valid =
    inRange(v.age, LIMITS.age) &&
    inRange(v.retire, LIMITS.retire) &&
    Number.isInteger(v.age) &&
    Number.isInteger(v.retire) &&
    v.retire > v.age &&
    inRange(v.salary, LIMITS.salary) &&
    inRange(v.raise, LIMITS.growth) &&
    inRange(v.contrib, LIMITS.pct) &&
    inRange(v.match, { min: 0, max: 200 }) &&
    inRange(v.matchUpTo, LIMITS.pct) &&
    inRange(v.balance, LIMITS.balance) &&
    inRange(v.ret, LIMITS.growth);
  const r = valid
    ? project401k({
        age: v.age,
        retirementAge: v.retire,
        salary: v.salary,
        salaryGrowth: v.raise,
        contributionPercent: v.contrib,
        matchRate: v.match,
        matchLimitPercent: v.matchUpTo,
        currentBalance: v.balance,
        annualReturn: v.ret,
      })
    : null;
  const share = (n: number) =>
    r && r.finalBalance > 0 ? formatPercent((n / r.finalBalance) * 100, { decimals: 0 }) : "";

  return (
    <CalculatorShell
      title="You and your plan"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Current age"
              decimals={0}
              value={v.age}
              onChange={(n) => onChange({ age: n })}
              {...LIMITS.age}
            />
            <NumberInput
              label="Retirement age"
              decimals={0}
              value={v.retire}
              onChange={(n) => onChange({ retire: n })}
              {...LIMITS.retire}
            />
            <NumberInput
              label="Annual salary"
              prefix="$"
              decimals={0}
              value={v.salary}
              onChange={(n) => onChange({ salary: n })}
              {...LIMITS.salary}
            />
            <NumberInput
              label="Yearly raise"
              suffix="%"
              decimals={2}
              value={v.raise}
              onChange={(n) => onChange({ raise: n })}
              {...LIMITS.growth}
            />
            <NumberInput
              label="You contribute"
              suffix="% of pay"
              decimals={2}
              value={v.contrib}
              onChange={(n) => onChange({ contrib: n })}
              {...LIMITS.pct}
            />
            <NumberInput
              label="Current balance"
              prefix="$"
              decimals={0}
              value={v.balance}
              onChange={(n) => onChange({ balance: n })}
              {...LIMITS.balance}
            />
          </div>
          <fieldset className="rounded-2xl border border-zinc-200 p-4">
            <legend className="px-1 text-sm font-semibold text-zinc-900">Employer match</legend>
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                label="Match rate"
                suffix="%"
                decimals={2}
                value={v.match}
                onChange={(n) => onChange({ match: n })}
                hint="e.g. 50% of what you put in"
                min={0}
                max={200}
              />
              <NumberInput
                label="On contributions up to"
                suffix="% of pay"
                decimals={2}
                value={v.matchUpTo}
                onChange={(n) => onChange({ matchUpTo: n })}
                {...LIMITS.pct}
              />
            </div>
          </fieldset>
          <NumberInput
            label="Expected yearly return"
            suffix="%"
            decimals={2}
            value={v.ret}
            onChange={(n) => onChange({ ret: n })}
            hint="Investment returns vary; try a few rates"
            {...LIMITS.growth}
          />
        </>
      }
      results={
        r && (
          <>
            <ResultCard
              highlight
              label={`Balance at age ${v.retire}`}
              value={money(r.finalBalance)}
              detail={`In future dollars, after ${v.retire - v.age} years`}
            />
            {r.capped && (
              <Callout type="note" title="Above the IRS contribution limit">
                <p>
                  {r.firstYearContribution > r.firstYearLimit
                    ? `Your planned ${money(r.firstYearContribution)} this year is more than the ${US_401K.year} limit of ${money(r.firstYearLimit)} for your age.`
                    : `As your salary grows, your planned contribution passes the ${US_401K.year} limit.`}{" "}
                  The projection caps your contributions at the limit (including catch-up
                  contributions from age 50).
                </p>
              </Callout>
            )}
            <ResultPanel title="Where your balance comes from">
              <dl className="divide-y divide-zinc-100 text-sm">
                {[
                  ["Starting balance", v.balance],
                  ["Your contributions", r.yourContributions],
                  ["Employer match", r.employerContributions],
                  ["Investment growth", r.growth],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-4 py-2">
                    <dt className="text-zinc-600">{label}</dt>
                    <dd className="text-right font-semibold text-zinc-900 tabular-nums">
                      {money(value as number)}
                      <span className="ml-1 font-normal text-zinc-500">
                        {share(value as number)}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </ResultPanel>
            <p className="text-xs leading-5 text-zinc-500">
              {US_401K.year} employee limit: {money(US_401K.electiveDeferralLimit)}, plus{" "}
              {money(US_401K.catchUp50)} catch-up from age 50 ({money(US_401K.catchUp60to63)} at
              ages 60 to 63). Source: IRS.
            </p>
          </>
        )
      }
      invalidMessage="Enter ages (retirement after your current age), salary and percentages within the allowed ranges."
    >
      {r && (
        <details className="group rounded-3xl border border-zinc-200 bg-white p-5 sm:p-7">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xl font-semibold tracking-tight text-zinc-900 [&::-webkit-details-marker]:hidden">
            Year-by-year projection
            <span className="text-sm font-medium text-accent group-open:hidden">Show</span>
            <span className="hidden text-sm font-medium text-accent group-open:inline">Hide</span>
          </summary>
          <div className="mt-4">
            <DataTable
              caption="401(k) projection by year"
              maxHeight="28rem"
              rows={r.years}
              rowKey={(y) => y.age}
              columns={[
                { key: "age", header: "Age", render: (y) => y.age },
                { key: "salary", header: "Salary", align: "right", render: (y) => money(y.salary) },
                {
                  key: "you",
                  header: "You",
                  align: "right",
                  render: (y) => money(y.yourContribution),
                },
                {
                  key: "er",
                  header: "Employer",
                  align: "right",
                  render: (y) => money(y.employerContribution),
                },
                { key: "bal", header: "Balance", align: "right", render: (y) => money(y.balance) },
              ]}
            />
          </div>
        </details>
      )}
    </CalculatorShell>
  );
}
