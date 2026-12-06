"use client";

import { useId, useState } from "react";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { CHART_COLORS } from "@/components/ui/chartConfig";
import { yearlySummary } from "@/lib/formulas/loan";
import {
  compareLoanPayoff,
  loanPaymentDate,
  LOAN_PAYOFF_LIMITS as limits,
} from "@/lib/formulas/loanPayoff";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import { formatDuration } from "@/lib/utils/yearMonth";
import { AmortizationTable } from "./AmortizationTable";
import { CalculatorShell } from "./CalculatorShell";
import { LazyStackedColumnChart } from "./LazyChart";

const basisOptions = [
  { value: "term", label: "Remaining term" },
  { value: "payment", label: "Scheduled monthly payment" },
] as const;

type Fields = {
  basis: "term" | "payment";
  balance: number;
  rate: number;
  months: number;
  payment: number;
  extra: number;
  lump: number;
  fee: number;
  next: string;
};

const defaults: Fields = {
  basis: "term",
  balance: 20_000,
  rate: 6,
  months: 48,
  payment: 469.7,
  extra: 100,
  lump: 1_000,
  fee: 0,
  next: "",
};

const money = (amount: number) => formatCurrency(amount);

export function LoanPayoffCalculator() {
  // Keep this new calculator's financial inputs out of browser history and analytics URLs.
  const [fields, setFields] = useState(defaults);
  const dateId = useId();
  const chartId = useId();
  const basis = fields.basis === "term" ? { months: fields.months } : { payment: fields.payment };
  const invalidDate = Boolean(fields.next && !loanPaymentDate(fields.next, 1));
  const result = !invalidDate
    ? compareLoanPayoff({
        balance: fields.balance,
        annualRate: fields.rate,
        basis,
        extraMonthly: fields.extra,
        lumpSum: fields.lump,
        fee: fields.fee,
      })
    : null;

  function update<K extends keyof Fields>(field: K, value: Fields[K]) {
    setFields((current) => ({ ...current, [field]: value }));
  }

  function payoffDate(months: number) {
    if (months === 0) return "Immediate principal payoff";
    const date = loanPaymentDate(fields.next, months);
    return date ? formatDate(date) : formatDuration(months);
  }

  function numberField(
    field: Exclude<keyof Fields, "basis" | "next">,
    label: string,
    hint?: string,
  ) {
    return (
      <NumberInput
        label={label}
        prefix={field === "rate" || field === "months" ? undefined : "$"}
        suffix={field === "rate" ? "%" : undefined}
        decimals={field === "months" ? 0 : field === "rate" ? 3 : 2}
        value={fields[field]}
        onChange={(value) => update(field, value)}
        hint={hint}
        {...limits[field]}
      />
    );
  }

  const baseline = result ? yearlySummary(result.baseline) : [];
  const accelerated = result ? yearlySummary(result.accelerated) : [];
  const chartRows = [];
  if (result) {
    const months = result.baseline.length;
    const interval = months <= 24 ? 1 : Math.ceil(months / 288) * 12;
    const point = (month: number) => ({
      label: String(month),
      tooltip: `Month ${month}`,
      values: [
        result.baseline[month - 1]?.balance ?? 0,
        result.accelerated[month - 1]?.balance ?? 0,
      ],
    });
    for (let month = interval; month < months; month += interval) chartRows.push(point(month));
    chartRows.push(point(months));
  }

  return (
    <CalculatorShell
      title="Compare your loan payments"
      onReset={() => setFields(defaults)}
      showCopyLink={false}
      invalidMessage={
        invalidDate
          ? "Choose a payment date from 1900 to 2099, or leave it blank."
          : "Use a lump sum no larger than your balance and a regular payment that covers interest and repays the loan within 600 months."
      }
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {numberField("balance", "Remaining principal balance")}
            {numberField(
              "rate",
              "Annual interest rate",
              "Use the contract rate for interest accrual.",
            )}
          </div>
          <Select
            label="How do you know your current payment?"
            options={basisOptions}
            value={fields.basis}
            onChange={(value) => update("basis", value)}
          />
          {fields.basis === "term"
            ? numberField("months", "Remaining months")
            : numberField("payment", "Monthly principal and interest payment")}
          <div className="grid gap-4 sm:grid-cols-2">
            {numberField("extra", "Extra monthly principal")}
            {numberField(
              "lump",
              "One-time principal payment",
              "Applied before the first modeled payment.",
            )}
            {numberField("fee", "One-time early payment fee")}
            <div className="min-w-0">
              <label htmlFor={dateId} className="text-sm font-medium text-zinc-800">
                First modeled payment date (optional)
              </label>
              <input
                id={dateId}
                type="date"
                min="1900-01-01"
                max="2099-12-31"
                value={fields.next}
                onChange={(event) => update("next", event.target.value)}
                aria-invalid={invalidDate}
                className="mt-1 block w-full min-w-0 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 focus-visible:outline-2 focus-visible:outline-accent"
              />
            </div>
          </div>
        </>
      }
      results={
        result && (
          <>
            <ResultCard
              label="Net savings after fees"
              value={money(result.netSavings)}
              detail={`${money(result.interestSaved)} gross interest saved`}
              highlight
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <ResultCard
                label="Original payoff date"
                value={payoffDate(result.baseline.length)}
                detail={`${money(result.baselineInterest)} total interest`}
              />
              <ResultCard
                label="Accelerated payoff date"
                value={payoffDate(result.accelerated.length)}
                detail={`${money(result.acceleratedInterest)} total interest`}
              />
              <ResultCard label="Time saved" value={formatDuration(result.monthsSaved)} />
              <ResultCard label="Scheduled monthly payment" value={money(result.payment)} />
              <ResultCard
                label="Final scheduled payment"
                value={money(result.baseline.at(-1)?.payment ?? 0)}
              />
              <ResultCard
                label="Final accelerated payment"
                value={money(result.accelerated.at(-1)?.payment ?? result.lumpSum)}
                detail={result.accelerated.length === 0 ? "Upfront principal payment" : undefined}
              />
            </div>
            <p className="text-sm text-zinc-700">
              This monthly interest estimate assumes extra payments go to principal. Ask your lender
              for a dated payoff quote before making a final payment.
            </p>
          </>
        )
      }
    >
      {result && (
        <>
          <section
            aria-labelledby={chartId}
            className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-7"
          >
            <h2 id={chartId} className="text-xl font-semibold tracking-tight text-zinc-900">
              Remaining balance over time
            </h2>
            <p className="mt-1 mb-4 text-sm text-zinc-600">
              Compare principal after each marked payment month. Both schedules are available below.
            </p>
            <LazyStackedColumnChart
              title="Remaining loan balance by payment month"
              grouped
              series={[
                { key: "scheduled", label: "Scheduled payments", color: CHART_COLORS[1] },
                { key: "accelerated", label: "With extra principal", color: CHART_COLORS[0] },
              ]}
              rows={chartRows}
              formatValue={money}
              formatAxis={(amount) => formatCurrency(amount, { decimals: 0 })}
            />
          </section>
          {result.lumpSum > 0 && (
            <p className="text-sm text-zinc-700">
              The accelerated plan starts after a {money(result.lumpSum)} upfront principal payment.
              The monthly schedule and download exclude that upfront payment and any fee.
            </p>
          )}
          <AmortizationTable
            title="Scheduled amortization"
            years={baseline}
            csvFilename="loan-payoff-scheduled.csv"
          />
          {accelerated.length > 0 && (
            <AmortizationTable
              title="Accelerated amortization"
              years={accelerated}
              csvFilename="loan-payoff-accelerated.csv"
            />
          )}
        </>
      )}
    </CalculatorShell>
  );
}
