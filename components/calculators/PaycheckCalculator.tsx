"use client";

import { Suspense } from "react";
import { DataTable } from "@/components/ui/DataTable";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { FEDERAL_TAX_YEAR, FILING_STATUSES, US_401K } from "@/lib/data/us-federal-tax";
import { getUsState, US_STATES, type UsState } from "@/lib/data/us-states";
import {
  calculatePaycheck,
  PAY_FREQUENCIES,
  type PaycheckAmounts,
  type PayFrequency,
} from "@/lib/formulas/paycheck";
import { formatCurrency } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { CalculatorShell, inRange } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  pay: { min: 0, max: 100_000_000 },
  k401: { min: 0, max: 100 },
  health: { min: 0, max: 100_000 },
  localRate: { min: 0, max: 10 },
};

const baseSchema = {
  basis: { type: "enum", default: "annual", values: ["annual", "paycheck"] },
  pay: { type: "number", default: 60_000, ...LIMITS.pay },
  freq: {
    type: "enum",
    default: "biweekly",
    values: ["weekly", "biweekly", "semimonthly", "monthly"],
  },
  filing: { type: "enum", default: "single", values: ["single", "married", "head"] },
  k401: { type: "number", default: 0, ...LIMITS.k401 },
  health: { type: "number", default: 0, ...LIMITS.health },
  local: { type: "enum", default: "none", values: ["none", "nyc", "yonkers", "eit"] },
  localRate: { type: "number", default: 0, ...LIMITS.localRate },
} as const;

/** The hub page also lets you pick a state; state pages have theirs fixed. */
const hubSchema = {
  ...baseSchema,
  state: { type: "enum", default: "none", values: ["none", ...US_STATES.map((s) => s.slug)] },
} as const;

type BaseValues = ParamValues<typeof baseSchema>;
type HubValues = ParamValues<typeof hubSchema>;

const frequencyOptions: { value: PayFrequency; label: string }[] = [
  { value: "weekly", label: "Weekly (52 a year)" },
  { value: "biweekly", label: "Bi-weekly (26 a year)" },
  { value: "semimonthly", label: "Semi-monthly (24 a year)" },
  { value: "monthly", label: "Monthly (12 a year)" },
];

const basisOptions = [
  { value: "annual", label: "Annual salary" },
  { value: "paycheck", label: "Pay per paycheck" },
] as const;

const stateOptions = [
  { value: "none", label: "Federal only (no state tax)" },
  ...US_STATES.map((s) => ({ value: s.slug, label: s.name })),
];

const money = (n: number) => formatCurrency(n, { decimals: 2 });

// ---- Hub: state picker ----------------------------------------------------------------------

export function PaycheckCalculator() {
  return (
    <Suspense fallback={<HubView values={defaultValues(hubSchema)} onChange={() => {}} />}>
      <ConnectedHub />
    </Suspense>
  );
}

function ConnectedHub() {
  const [values, update] = useUrlState(hubSchema);
  return <HubView values={values} onChange={update} />;
}

function HubView({
  values,
  onChange,
}: {
  values: HubValues;
  onChange: (patch: Partial<HubValues>) => void;
}) {
  return (
    <PaycheckView
      values={values}
      onChange={onChange}
      onReset={() => onChange(defaultValues(hubSchema))}
      state={values.state === "none" ? null : (getUsState(values.state) ?? null)}
      statePicker={
        <Select
          label="State"
          value={values.state}
          options={stateOptions}
          onChange={(next) => onChange({ state: next, local: "none" })}
        />
      }
    />
  );
}

// ---- State page: fixed state ----------------------------------------------------------------

export function StatePaycheckCalculator({ stateSlug }: { stateSlug: string }) {
  const state = getUsState(stateSlug) ?? null;
  return (
    <Suspense
      fallback={
        <PaycheckView
          values={defaultValues(baseSchema)}
          onChange={() => {}}
          onReset={() => {}}
          state={state}
        />
      }
    >
      <ConnectedState state={state} />
    </Suspense>
  );
}

function ConnectedState({ state }: { state: UsState | null }) {
  const [values, update] = useUrlState(baseSchema);
  return (
    <PaycheckView
      values={values}
      onChange={update}
      onReset={() => update(defaultValues(baseSchema))}
      state={state}
    />
  );
}

// ---- Shared view ----------------------------------------------------------------------------

interface Row {
  key: string;
  label: string;
  value: (a: PaycheckAmounts) => number;
  deduction?: boolean;
  strong?: boolean;
}

function PaycheckView({
  values: v,
  onChange,
  onReset,
  state,
  statePicker,
}: {
  values: BaseValues;
  onChange: (patch: Partial<BaseValues>) => void;
  onReset: () => void;
  state: UsState | null;
  statePicker?: React.ReactNode;
}) {
  const paychecks = PAY_FREQUENCIES[v.freq];
  const annualGross = v.basis === "annual" ? v.pay : v.pay * paychecks;
  const localOptions = state?.localTaxes ?? [];
  const local = localOptions.find((l) => l.id === v.local);

  const valid =
    inRange(v.pay, LIMITS.pay) &&
    inRange(v.k401, LIMITS.k401) &&
    inRange(v.health, LIMITS.health) &&
    inRange(v.localRate, LIMITS.localRate);
  const r = valid
    ? calculatePaycheck({
        annualGross,
        frequency: v.freq,
        filing: v.filing,
        k401Percent: v.k401,
        healthPerPaycheck: v.health,
        state,
        localId: local?.id ?? null,
        localRate: v.localRate,
      })
    : null;

  const rows: Row[] = [
    { key: "gross", label: "Gross pay", value: (a) => a.gross, strong: true },
    { key: "fed", label: "Federal income tax", value: (a) => a.federalIncomeTax, deduction: true },
    { key: "ss", label: "Social Security", value: (a) => a.socialSecurity, deduction: true },
    { key: "medicare", label: "Medicare", value: (a) => a.medicare, deduction: true },
  ];
  if (state?.incomeTax) {
    rows.push({
      key: "state",
      label: `${state.name} income tax`,
      value: (a) => a.stateIncomeTax,
      deduction: true,
    });
  }
  state?.payrollTaxes.forEach((t, i) =>
    rows.push({
      key: `payroll-${i}`,
      label: t.label,
      value: (a) => a.statePayrollTaxes[i]?.amount ?? 0,
      deduction: true,
    }),
  );
  if (local) {
    rows.push({ key: "local", label: local.label, value: (a) => a.localTax, deduction: true });
  }
  if (v.k401 > 0)
    rows.push({ key: "k401", label: "401(k)", value: (a) => a.k401, deduction: true });
  if (v.health > 0) {
    rows.push({
      key: "health",
      label: "Health insurance",
      value: (a) => a.health,
      deduction: true,
    });
  }
  rows.push({ key: "take", label: "Take-home pay", value: (a) => a.takeHome, strong: true });

  return (
    <CalculatorShell
      title="Your pay"
      onReset={onReset}
      inputs={
        <>
          {statePicker}
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Enter pay as"
              value={v.basis}
              options={basisOptions}
              onChange={(next) => onChange({ basis: next })}
            />
            <NumberInput
              label={v.basis === "annual" ? "Gross pay per year" : "Gross pay per paycheck"}
              prefix="$"
              decimals={2}
              value={v.pay}
              onChange={(n) => onChange({ pay: n })}
              {...LIMITS.pay}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Pay frequency"
              value={v.freq}
              options={frequencyOptions}
              onChange={(next) => onChange({ freq: next })}
            />
            <Select
              label="Filing status"
              value={v.filing}
              options={FILING_STATUSES}
              onChange={(next) => onChange({ filing: next })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="401(k) contribution"
              suffix="%"
              decimals={2}
              value={v.k401}
              onChange={(n) => onChange({ k401: n })}
              hint="Of gross pay, pre-tax"
              {...LIMITS.k401}
            />
            <NumberInput
              label="Health insurance"
              prefix="$"
              decimals={2}
              value={v.health}
              onChange={(n) => onChange({ health: n })}
              hint="Pre-tax, per paycheck"
              {...LIMITS.health}
            />
          </div>
          {localOptions.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Select
                label="Local income tax"
                value={local ? v.local : "none"}
                options={[
                  { value: "none" as const, label: "None" },
                  ...localOptions.map((l) => ({
                    value: l.id as BaseValues["local"],
                    label: l.label,
                  })),
                ]}
                onChange={(next) => onChange({ local: next })}
              />
              {local?.kind === "userRate" && (
                <NumberInput
                  label="Local tax rate"
                  suffix="%"
                  decimals={3}
                  value={v.localRate}
                  onChange={(n) => onChange({ localRate: n })}
                  hint="Your municipality's resident rate"
                  {...LIMITS.localRate}
                />
              )}
            </div>
          )}
        </>
      }
      results={
        r && (
          <>
            <ResultCard
              highlight
              label="Take-home pay per paycheck"
              value={money(r.perPaycheck.takeHome)}
              detail={`${money(r.annual.takeHome)} a year over ${paychecks} paychecks`}
            />
            <DataTable
              caption={`Paycheck breakdown, ${FEDERAL_TAX_YEAR}`}
              rows={rows}
              rowKey={(row) => row.key}
              columns={[
                {
                  key: "label",
                  header: "",
                  render: (row) => (
                    <span className={row.strong ? "font-semibold text-zinc-900" : ""}>
                      {row.label}
                    </span>
                  ),
                },
                ...(["perPaycheck", "annual"] as const).map((period) => ({
                  key: period,
                  header: period === "annual" ? "Year" : "Paycheck",
                  align: "right" as const,
                  render: (row: Row) => {
                    const n = row.value(r[period]);
                    return (
                      <span
                        className={
                          row.key === "take"
                            ? "font-semibold text-accent-strong"
                            : row.strong
                              ? "font-semibold text-zinc-900"
                              : ""
                        }
                      >
                        {row.deduction && n > 0 ? "−" : ""}
                        {money(n)}
                      </span>
                    );
                  },
                })),
              ]}
            />
            <p className="text-xs leading-5 font-medium text-zinc-700">
              Estimate only; actual withholding depends on your W-4.
            </p>
            <ul className="list-disc space-y-1 pl-4 text-xs leading-5 text-zinc-500">
              {r.k401Capped && (
                <li>
                  401(k) capped at the {FEDERAL_TAX_YEAR} limit of{" "}
                  {formatCurrency(US_401K.electiveDeferralLimit, { decimals: 0 })} (under age 50).
                </li>
              )}
              {(
                state?.notes ?? [
                  "Federal taxes only. Choose a state above to add state income and payroll taxes.",
                ]
              ).map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </>
        )
      }
      invalidMessage="Enter your pay and pre-tax deductions that are less than your pay to see your paycheck."
    />
  );
}
