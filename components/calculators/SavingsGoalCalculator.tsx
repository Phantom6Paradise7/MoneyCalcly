"use client";

import { Suspense } from "react";
import { MonthInput } from "@/components/ui/MonthInput";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { monthsBetween, requiredMonthlySaving } from "@/lib/formulas/growth";
import { formatCurrency } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import {
  addMonths,
  formatYearMonth as monthLabel,
  parseYearMonth,
  toYearMonthValue as toValue,
  YEAR_MONTH_PATTERN,
  type YearMonth,
} from "@/lib/utils/yearMonth";
import { CalculatorShell, inRange } from "./CalculatorShell";
import { useToday } from "./useToday";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  money: { min: 0, max: 1_000_000_000 },
  goal: { min: 1, max: 1_000_000_000 },
  rate: { min: 0, max: 50 },
};

/** With no target date in the URL, aim this many months from today. */
const DEFAULT_MONTHS = 36;
const MAX_MONTHS = 100 * 12;

const schema = {
  goal: { type: "number", default: 20_000, ...LIMITS.goal },
  saved: { type: "number", default: 2_000, ...LIMITS.money },
  rate: { type: "number", default: 4, ...LIMITS.rate },
  // "YYYY-MM"; empty means DEFAULT_MONTHS from today, so the default never goes stale.
  date: { type: "string", default: "", pattern: YEAR_MONTH_PATTERN },
} as const;

type Values = ParamValues<typeof schema>;

export function SavingsGoalCalculator() {
  return (
    // The prerendered fallback has no "today", so it shows the default 36-month plan.
    <Suspense
      fallback={
        <SavingsGoalCalculatorView
          values={defaultValues(schema)}
          today={null}
          onChange={() => {}}
        />
      }
    >
      <ConnectedSavingsGoalCalculator />
    </Suspense>
  );
}

function ConnectedSavingsGoalCalculator() {
  const [values, update] = useUrlState(schema);
  // Only ever rendered in the browser (useSearchParams suspends during prerender).
  const today = useToday();
  return <SavingsGoalCalculatorView values={values} today={today} onChange={update} />;
}

function SavingsGoalCalculatorView({
  values,
  today,
  onChange,
}: {
  values: Values;
  today: YearMonth | null;
  onChange: (patch: Partial<Values>) => void;
}) {
  const { goal, saved, rate, date } = values;
  const target = parseYearMonth(date) ?? (today ? addMonths(today, DEFAULT_MONTHS) : null);
  const months = today && target ? monthsBetween(today, target) : DEFAULT_MONTHS;

  let dateError: string | undefined;
  if (date !== "" && !parseYearMonth(date)) dateError = "Pick a month and year";
  else if (months < 1) dateError = "Pick a month in the future";
  else if (months > MAX_MONTHS) dateError = "Pick a date within 100 years";

  const valid =
    !dateError &&
    inRange(goal, LIMITS.goal) &&
    inRange(saved, LIMITS.money) &&
    inRange(rate, LIMITS.rate);

  // A single closed-form calculation: cheap enough to run on every render.
  const results = valid
    ? requiredMonthlySaving({ goal, currentSavings: saved, annualRate: rate, months })
    : null;

  const by = target ? monthLabel(target) : `${DEFAULT_MONTHS} months from now`;

  return (
    <CalculatorShell
      title="Your goal"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <NumberInput
            label="Savings goal"
            prefix="$"
            decimals={0}
            value={goal}
            onChange={(v) => onChange({ goal: v })}
            {...LIMITS.goal}
          />
          <NumberInput
            label="Current savings"
            prefix="$"
            decimals={0}
            value={saved}
            onChange={(v) => onChange({ saved: v })}
            {...LIMITS.money}
          />
          <NumberInput
            label="Annual interest rate"
            suffix="%"
            decimals={3}
            value={rate}
            onChange={(v) => onChange({ rate: v })}
            hint="The rate your savings account pays. Enter 0 for cash."
            {...LIMITS.rate}
          />
          <MonthInput
            label="Target date"
            value={target ? toValue(target) : ""}
            min={today ? toValue(addMonths(today, 1)) : undefined}
            onChange={(v) => onChange({ date: v })}
            hint={`${months} ${months === 1 ? "month" : "months"} from now`}
            error={dateError}
          />
        </>
      }
      results={
        results && (
          <>
            <ResultCard
              highlight
              label="Save each month"
              value={formatCurrency(results.monthlySaving)}
              detail={`For ${months} ${months === 1 ? "month" : "months"} to reach ${formatCurrency(goal, { decimals: 0 })} by ${by}`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label="Total you'll deposit"
                value={formatCurrency(results.totalDeposits, { decimals: 0 })}
              />
              <ResultCard
                label="Interest earned"
                value={formatCurrency(results.interestEarned, { decimals: 0 })}
              />
            </div>
            <p className="text-sm leading-6 text-zinc-600">
              {results.monthlySaving === 0 ? (
                <>
                  You&rsquo;re on track: your current savings grow to{" "}
                  <strong className="font-semibold text-zinc-900">
                    {formatCurrency(results.currentSavingsGrowTo, { decimals: 0 })}
                  </strong>{" "}
                  by {by} with no extra deposits.
                </>
              ) : (
                <>
                  Without new deposits, your current savings would grow to{" "}
                  <strong className="font-semibold text-zinc-900">
                    {formatCurrency(results.currentSavingsGrowTo, { decimals: 0 })}
                  </strong>{" "}
                  by {by}.
                </>
              )}
            </p>
          </>
        )
      }
      invalidMessage="Enter a goal, your current savings, a rate and a future target date to see how much to save."
    />
  );
}
