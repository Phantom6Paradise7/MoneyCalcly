"use client";

import { Suspense } from "react";
import { CHART_COLORS } from "@/components/ui/chartConfig";
import { DonutChart } from "@/components/ui/DonutChart";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { calculateOvertime } from "@/lib/formulas/salary";
import { formatCurrency, formatNumber } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { CalculatorShell, inRange, ResultPanel } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  rate: { min: 0, max: 100_000 },
  hours: { min: 0, max: 168 },
};

const schema = {
  rate: { type: "number", default: 20, ...LIMITS.rate },
  regular: { type: "number", default: 40, ...LIMITS.hours },
  overtime: { type: "number", default: 5, ...LIMITS.hours },
  mult: { type: "enum", default: "1.5", values: ["1.5", "2"] },
} as const;

type Values = ParamValues<typeof schema>;

const multOptions = [
  { value: "1.5", label: "1.5× (time and a half)" },
  { value: "2", label: "2× (double time)" },
] as const;

const hoursText = (n: number) => formatNumber(n, { decimals: 2 }).replace(/\.?0+$/, "");

export function OvertimeCalculator() {
  return (
    <Suspense
      fallback={<OvertimeCalculatorView values={defaultValues(schema)} onChange={() => {}} />}
    >
      <ConnectedOvertimeCalculator />
    </Suspense>
  );
}

function ConnectedOvertimeCalculator() {
  const [values, update] = useUrlState(schema);
  return <OvertimeCalculatorView values={values} onChange={update} />;
}

function OvertimeCalculatorView({
  values,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const { rate, regular, overtime, mult } = values;
  const valid =
    inRange(rate, LIMITS.rate) &&
    inRange(regular, LIMITS.hours) &&
    inRange(overtime, LIMITS.hours) &&
    regular + overtime <= 168;
  const r = valid ? calculateOvertime(rate, regular, overtime, Number(mult)) : null;

  return (
    <CalculatorShell
      title="Pay and hours"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <NumberInput
            label="Regular hourly rate"
            prefix="$"
            suffix="/hr"
            decimals={2}
            value={rate}
            onChange={(v) => onChange({ rate: v })}
            {...LIMITS.rate}
          />
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Regular hours"
              decimals={2}
              value={regular}
              onChange={(v) => onChange({ regular: v })}
              hint="Usually 40 a week"
              {...LIMITS.hours}
            />
            <NumberInput
              label="Overtime hours"
              decimals={2}
              value={overtime}
              onChange={(v) => onChange({ overtime: v })}
              {...LIMITS.hours}
            />
          </div>
          <Select
            label="Overtime rate"
            value={mult}
            options={multOptions}
            onChange={(next) => onChange({ mult: next })}
          />
          {inRange(regular, LIMITS.hours) &&
            inRange(overtime, LIMITS.hours) &&
            regular + overtime > 168 && (
              <p className="text-sm text-red-600">A week has only 168 hours.</p>
            )}
        </>
      }
      results={
        r && (
          <>
            <ResultCard
              highlight
              label="Total pay"
              value={formatCurrency(r.totalPay)}
              detail={`For ${hoursText(r.totalHours)} hours, before taxes`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Regular pay" value={formatCurrency(r.regularPay)} />
              <ResultCard
                label="Overtime pay"
                value={formatCurrency(r.overtimePay)}
                detail={`${hoursText(overtime)} hrs × ${formatCurrency(r.overtimeRate)}`}
              />
              <ResultCard label="Overtime rate" value={`${formatCurrency(r.overtimeRate)}/hr`} />
              <ResultCard
                label="Average per hour"
                value={`${formatCurrency(r.averageHourly)}/hr`}
                detail="Across all hours"
              />
            </div>
            {r.totalPay > 0 && (
              <ResultPanel title="Regular vs overtime pay">
                <DonutChart
                  segments={[
                    {
                      label: "Regular pay",
                      value: r.regularPay,
                      color: CHART_COLORS[0],
                      display: formatCurrency(r.regularPay),
                    },
                    {
                      label: "Overtime pay",
                      value: r.overtimePay,
                      color: CHART_COLORS[1],
                      display: formatCurrency(r.overtimePay),
                    },
                  ]}
                />
              </ResultPanel>
            )}
          </>
        )
      }
      invalidMessage="Enter your hourly rate and hours within the allowed ranges to see your pay."
    />
  );
}
