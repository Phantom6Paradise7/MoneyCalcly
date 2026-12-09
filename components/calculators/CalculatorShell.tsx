"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useContext, useId, type ReactNode } from "react";
import { REENTER_CALCULATOR_PARAM } from "@/lib/calculator-sharing";
import { CalculatorActions } from "./CalculatorActions";
import { EmbedContext } from "./EmbedContext";

function LegacyLinkNotice() {
  const search = useSearchParams();
  if (search.get(REENTER_CALCULATOR_PARAM) !== "1") return null;
  return (
    <p
      role="status"
      className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-zinc-800"
    >
      Values from older calculator links are no longer loaded. Please re-enter your values.
    </p>
  );
}

/**
 * Shared calculator card: inputs on the left, results on the right (stacked on mobile), with
 * Copy link / Reset in the header. `results` is null while inputs are invalid.
 */
export function CalculatorShell({
  title,
  onReset,
  showCopyLink,
  inputs,
  results,
  invalidMessage = "Enter values within the allowed ranges to see your results.",
  children,
}: {
  title: string;
  onReset: () => void;
  showCopyLink?: boolean;
  inputs: ReactNode;
  results: ReactNode | null;
  invalidMessage?: string;
  /** Full-width content under the card, e.g. an amortization table. Left out of embed widgets. */
  children?: ReactNode;
}) {
  const titleId = useId();
  const embedded = useContext(EmbedContext) !== null;
  return (
    <div className="space-y-12">
      <div className="grid overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-lg shadow-zinc-900/5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <form
          className="space-y-5 p-5 sm:p-7"
          onSubmit={(e) => e.preventDefault()}
          aria-labelledby={titleId}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id={titleId} className="text-lg font-semibold text-zinc-900">
              {title}
            </h2>
            <CalculatorActions onReset={onReset} showCopyLink={showCopyLink} />
          </div>
          <Suspense fallback={null}>
            <LegacyLinkNotice />
          </Suspense>
          {inputs}
        </form>

        <section
          aria-label="Results"
          aria-live="polite"
          className="space-y-4 border-t border-zinc-200 bg-zinc-50/80 p-5 sm:p-7 lg:border-t-0 lg:border-l"
        >
          {results ?? (
            <p className="rounded-xl border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-600">
              {invalidMessage}
            </p>
          )}
        </section>
      </div>
      {!embedded && children}
    </div>
  );
}

/** Small white panel inside the results column. */
export function ResultPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4">
      <p className="mb-3 text-sm font-medium text-zinc-700">{title}</p>
      {children}
    </div>
  );
}

export function inRange(n: number, { min, max }: { min: number; max: number }): boolean {
  return Number.isFinite(n) && n >= min && n <= max;
}
