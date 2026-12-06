"use client";

import Link from "next/link";
import { useState } from "react";
import { NumberInput } from "@/components/ui/NumberInput";
import { Icon } from "@/components/ui/Icon";
import { calculateMonthlyPayment, isValidLoan, totalInterest } from "@/lib/formulas/loan";
import { formatCurrency } from "@/lib/utils/format";
import { calculatorShareHref } from "@/lib/calculator-sharing";

const LIMITS = {
  amount: { min: 0, max: 10_000_000 },
  rate: { min: 0, max: 100 },
  years: { min: 1, max: 50 },
};

/**
 * Editable loan example in the hero. Server-renders with the defaults, so the static HTML
 * already shows a real result and nothing shifts when it hydrates.
 */
export function HeroExample({
  href,
  toolName,
  defaults,
}: {
  href: string;
  toolName: string;
  defaults: { amount: number; rate: number; years: number };
}) {
  const [amount, setAmount] = useState(defaults.amount);
  const [rate, setRate] = useState(defaults.rate);
  const [years, setYears] = useState(defaults.years);
  const months = Math.round(years * 12);
  const valid =
    isValidLoan(amount, rate, months) && amount <= LIMITS.amount.max && years <= LIMITS.years.max;
  const payment = valid ? calculateMonthlyPayment(amount, rate, months) : null;
  const interest = valid ? totalInterest(amount, rate, months) : null;
  const query = new URLSearchParams({
    amount: String(amount),
    rate: String(rate),
    term: String(years),
    unit: "years",
  });

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl shadow-accent/5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-900">Example calculation</h2>
        <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">
          {toolName}
        </span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <NumberInput
            label="Amount"
            prefix="$"
            decimals={0}
            value={amount}
            onChange={setAmount}
            {...LIMITS.amount}
          />
        </div>
        <NumberInput
          label="Rate (APR)"
          suffix="%"
          decimals={2}
          value={rate}
          onChange={setRate}
          {...LIMITS.rate}
        />
        <NumberInput
          label="Term"
          suffix="yrs"
          decimals={0}
          value={years}
          onChange={setYears}
          {...LIMITS.years}
        />
      </div>
      <div className="mt-4 rounded-2xl bg-accent p-5 text-white" aria-live="polite">
        <p className="text-sm text-accent-soft">Monthly payment</p>
        <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums">
          {payment === null ? "—" : formatCurrency(payment)}
        </p>
        <p className="mt-2 text-sm text-accent-soft">
          {interest === null
            ? "Enter an amount, rate and term"
            : `Total interest ${formatCurrency(interest, { decimals: 0 })} over ${months} payments`}
        </p>
      </div>
      <Link
        href={calculatorShareHref(href, query)}
        data-tool-click="loan-calculator"
        className="group mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent hover:text-accent-strong"
      >
        See full breakdown
        <Icon
          name="arrowRight"
          className="size-4 transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </div>
  );
}
