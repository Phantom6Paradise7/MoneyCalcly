"use client";

import { Suspense, type ReactNode } from "react";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import {
  hourlyToSalary,
  isValidSchedule,
  salaryToHourly,
  type PayBreakdown,
} from "@/lib/formulas/salary";
import { formatCurrency, formatNumber } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { CalculatorShell, inRange, ResultPanel } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

// Shared by the salary-to-hourly and hourly-to-salary tools: same schedule, opposite direction.

const LIMITS = {
  salary: { min: 0, max: 100_000_000 },
  rate: { min: 0, max: 100_000 },
  hours: { min: 1, max: 168 },
  weeks: { min: 1, max: 52 },
  days: { min: 1, max: 7 },
  pto: { min: 0, max: 365 },
};

const scheduleSchema = {
  hours: { type: "number", default: 40, ...LIMITS.hours },
  weeks: { type: "number", default: 52, ...LIMITS.weeks },
  days: { type: "number", default: 5, ...LIMITS.days },
  pto: { type: "number", default: 10, ...LIMITS.pto },
} as const;

const salarySchema = {
  salary: { type: "number", default: 60_000, ...LIMITS.salary },
  ...scheduleSchema,
} as const;

const hourlySchema = {
  rate: { type: "number", default: 25, ...LIMITS.rate },
  ...scheduleSchema,
} as const;

type Schedule = ParamValues<typeof scheduleSchema>;

const periods: { key: keyof PayBreakdown; label: string }[] = [
  { key: "hourly", label: "Hourly" },
  { key: "daily", label: "Daily" },
  { key: "weekly", label: "Weekly" },
  { key: "biweekly", label: "Bi-weekly" },
  { key: "monthly", label: "Monthly" },
  { key: "yearly", label: "Yearly" },
];

// ---- Salary → hourly ------------------------------------------------------------------------

export function SalaryToHourlyCalculator() {
  return (
    <Suspense
      fallback={<SalaryToHourlyView values={defaultValues(salarySchema)} onChange={() => {}} />}
    >
      <ConnectedSalaryToHourly />
    </Suspense>
  );
}

function ConnectedSalaryToHourly() {
  const [values, update] = useUrlState(salarySchema);
  return <SalaryToHourlyView values={values} onChange={update} />;
}

function SalaryToHourlyView({
  values,
  onChange,
}: {
  values: ParamValues<typeof salarySchema>;
  onChange: (patch: Partial<ParamValues<typeof salarySchema>>) => void;
}) {
  const valid = inRange(values.salary, LIMITS.salary) && scheduleInRange(values);
  const result = valid ? salaryToHourly(values.salary, toSchedule(values)) : null;
  return (
    <PayConverterView
      title="Salary and schedule"
      amountInput={
        <NumberInput
          label="Annual salary"
          prefix="$"
          suffix="/yr"
          decimals={0}
          value={values.salary}
          onChange={(v) => onChange({ salary: v })}
          {...LIMITS.salary}
        />
      }
      schedule={values}
      onSchedule={onChange}
      onReset={() => onChange(defaultValues(salarySchema))}
      result={result}
      headline="hourly"
    />
  );
}

// ---- Hourly → salary ------------------------------------------------------------------------

export function HourlyToSalaryCalculator() {
  return (
    <Suspense
      fallback={<HourlyToSalaryView values={defaultValues(hourlySchema)} onChange={() => {}} />}
    >
      <ConnectedHourlyToSalary />
    </Suspense>
  );
}

function ConnectedHourlyToSalary() {
  const [values, update] = useUrlState(hourlySchema);
  return <HourlyToSalaryView values={values} onChange={update} />;
}

function HourlyToSalaryView({
  values,
  onChange,
}: {
  values: ParamValues<typeof hourlySchema>;
  onChange: (patch: Partial<ParamValues<typeof hourlySchema>>) => void;
}) {
  const valid = inRange(values.rate, LIMITS.rate) && scheduleInRange(values);
  const result = valid ? hourlyToSalary(values.rate, toSchedule(values)) : null;
  return (
    <PayConverterView
      title="Pay rate and schedule"
      amountInput={
        <NumberInput
          label="Hourly wage"
          prefix="$"
          suffix="/hr"
          decimals={2}
          value={values.rate}
          onChange={(v) => onChange({ rate: v })}
          {...LIMITS.rate}
        />
      }
      schedule={values}
      onSchedule={onChange}
      onReset={() => onChange(defaultValues(hourlySchema))}
      result={result}
      headline="yearly"
    />
  );
}

// ---- Shared view ----------------------------------------------------------------------------

function toSchedule(s: Schedule) {
  return { hoursPerWeek: s.hours, weeksPerYear: s.weeks, daysPerWeek: s.days, paidDaysOff: s.pto };
}

function scheduleInRange(s: Schedule): boolean {
  return (
    inRange(s.hours, LIMITS.hours) &&
    inRange(s.weeks, LIMITS.weeks) &&
    inRange(s.days, LIMITS.days) &&
    inRange(s.pto, LIMITS.pto) &&
    isValidSchedule(toSchedule(s))
  );
}

function PayConverterView({
  title,
  amountInput,
  schedule,
  onSchedule,
  onReset,
  result,
  headline,
}: {
  title: string;
  amountInput: ReactNode;
  schedule: Schedule;
  onSchedule: (patch: Partial<Schedule>) => void;
  onReset: () => void;
  result: PayBreakdown | null;
  headline: "hourly" | "yearly";
}) {
  const ptoTooHigh =
    inRange(schedule.pto, LIMITS.pto) &&
    inRange(schedule.weeks, LIMITS.weeks) &&
    inRange(schedule.days, LIMITS.days) &&
    schedule.pto >= schedule.weeks * schedule.days;

  return (
    <CalculatorShell
      title={title}
      onReset={onReset}
      inputs={
        <>
          {amountInput}
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Hours per week"
              decimals={2}
              value={schedule.hours}
              onChange={(v) => onSchedule({ hours: v })}
              {...LIMITS.hours}
            />
            <NumberInput
              label="Days per week"
              decimals={0}
              value={schedule.days}
              onChange={(v) => onSchedule({ days: v })}
              {...LIMITS.days}
            />
            <NumberInput
              label="Paid weeks per year"
              decimals={0}
              value={schedule.weeks}
              onChange={(v) => onSchedule({ weeks: v })}
              hint="52 if you're paid all year"
              {...LIMITS.weeks}
            />
            <NumberInput
              label="Paid days off"
              decimals={0}
              value={schedule.pto}
              onChange={(v) => onSchedule({ pto: v })}
              hint="Vacation + paid holidays"
              {...LIMITS.pto}
            />
          </div>
          {ptoTooHigh && (
            <p className="text-sm text-red-600">
              Paid days off must be fewer than the working days in your paid weeks.
            </p>
          )}
        </>
      }
      results={
        result && (
          <>
            <ResultCard
              highlight
              label={headline === "hourly" ? "Hourly rate" : "Annual salary"}
              value={formatCurrency(result[headline])}
              detail={`Based on ${formatNumber(result.paidHoursPerYear, { decimals: 1 }).replace(/\.0$/, "")} paid hours a year`}
            />
            <ResultPanel title="Pay by period">
              <dl className="divide-y divide-zinc-100 text-sm">
                {periods.map((p) => (
                  <div key={p.key} className="flex items-center justify-between gap-4 py-2">
                    <dt className="text-zinc-600">{p.label}</dt>
                    <dd className="font-semibold text-zinc-900 tabular-nums">
                      {formatCurrency(result[p.key])}
                    </dd>
                  </div>
                ))}
              </dl>
            </ResultPanel>
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label="Per hour actually worked"
                value={formatCurrency(result.effectiveHourly)}
                detail={`${formatNumber(result.workedHoursPerYear, { decimals: 1 }).replace(/\.0$/, "")} hours worked`}
              />
              <ResultCard
                label="Value of paid time off"
                value={formatCurrency(result.paidTimeOffValue, { decimals: 0 })}
                detail={`${schedule.pto} paid ${schedule.pto === 1 ? "day" : "days"} off`}
              />
            </div>
          </>
        )
      }
      invalidMessage="Enter your pay and a working schedule within the allowed ranges to see the conversion."
    />
  );
}
