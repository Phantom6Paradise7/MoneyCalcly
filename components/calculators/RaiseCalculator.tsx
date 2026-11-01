"use client";

import { Suspense } from "react";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { calculateRaise } from "@/lib/formulas/salary";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { CalculatorShell, inRange, ResultPanel } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  salary: { min: 1, max: 100_000_000 },
  percent: { min: -100, max: 1_000 },
  amount: { min: -100_000_000, max: 100_000_000 },
};

const schema = {
  salary: { type: "number", default: 60_000, ...LIMITS.salary },
  raise: { type: "number", default: 5, ...LIMITS.amount },
  mode: { type: "enum", default: "percent", values: ["percent", "amount"] },
} as const;

type Values = ParamValues<typeof schema>;

const modeOptions = [
  { value: "percent", label: "%" },
  { value: "amount", label: "$" },
] as const;

const signed = (n: number, decimals = 2) =>
  `${n > 0 ? "+" : n < 0 ? "−" : ""}${formatCurrency(Math.abs(n), { decimals })}`;

export function RaiseCalculator() {
  return (
    <Suspense fallback={<RaiseCalculatorView values={defaultValues(schema)} onChange={() => {}} />}>
      <ConnectedRaiseCalculator />
    </Suspense>
  );
}

function ConnectedRaiseCalculator() {
  const [values, update] = useUrlState(schema);
  return <RaiseCalculatorView values={values} onChange={update} />;
}

function RaiseCalculatorView({
  values,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const { salary, raise, mode } = values;
  const raiseLimits = mode === "percent" ? LIMITS.percent : LIMITS.amount;
  const valid = inRange(salary, LIMITS.salary) && inRange(raise, raiseLimits);
  const r = valid ? calculateRaise(salary, raise, mode) : null;

  return (
    <CalculatorShell
      title="Your raise"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <NumberInput
            label="Current annual salary"
            prefix="$"
            suffix="/yr"
            decimals={0}
            value={salary}
            onChange={(v) => onChange({ salary: v })}
            {...LIMITS.salary}
          />
          <div className="grid grid-cols-[minmax(0,1fr)_5.5rem] gap-3">
            <NumberInput
              label="Raise"
              prefix={mode === "amount" ? "$" : undefined}
              suffix={mode === "percent" ? "%" : "/yr"}
              decimals={mode === "percent" ? 2 : 0}
              value={raise}
              onChange={(v) => onChange({ raise: v })}
              hint="Use a negative number for a pay cut"
              {...raiseLimits}
            />
            <Select
              label="As"
              value={mode}
              options={modeOptions}
              onChange={(next) => {
                if (next === mode || !inRange(salary, LIMITS.salary)) return;
                // Keep the same raise when switching between % and $.
                const converted =
                  next === "amount"
                    ? Math.round((salary * raise) / 100)
                    : Math.round((raise / salary) * 10_000) / 100;
                onChange({ mode: next, raise: converted });
              }}
            />
          </div>
        </>
      }
      results={
        r && (
          <>
            <ResultCard
              highlight
              label="New annual salary"
              value={formatCurrency(r.newSalary, { decimals: 0 })}
              detail={`${signed(r.increase, 0)} a year (${formatPercent(r.increasePercent)})`}
            />
            <ResultPanel title="How much more you'll earn">
              <dl className="divide-y divide-zinc-100 text-sm">
                {[
                  ["Per year", r.increase],
                  ["Per month", r.perMonth],
                  ["Per bi-weekly paycheck", r.perPaycheck],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-4 py-2">
                    <dt className="text-zinc-600">{label}</dt>
                    <dd className="font-semibold text-zinc-900 tabular-nums">
                      {signed(value as number)}
                    </dd>
                  </div>
                ))}
              </dl>
            </ResultPanel>
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label="New monthly pay"
                value={formatCurrency(r.newSalary / 12)}
                detail={`was ${formatCurrency(salary / 12)}`}
              />
              <ResultCard
                label="New bi-weekly pay"
                value={formatCurrency(r.newSalary / 26)}
                detail={`was ${formatCurrency(salary / 26)}`}
              />
            </div>
            <p className="text-xs leading-5 text-zinc-500">
              Amounts are before taxes and deductions.
            </p>
          </>
        )
      }
      invalidMessage="Enter your salary and a raise within the allowed ranges to see your new pay."
    />
  );
}
