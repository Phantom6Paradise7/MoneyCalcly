"use client";

import { Fragment, useState } from "react";
import type { AmortizationYear } from "@/lib/formulas/loan";
import { formatCurrency } from "@/lib/utils/format";

const cell = "px-2 py-2 text-right whitespace-nowrap sm:px-3";

/** Yearly summary rows; each year expands to show its monthly payments. */
export function AmortizationTable({
  years,
  formatMoney = (n: number) => formatCurrency(n),
}: {
  years: AmortizationYear[];
  /** Currency formatting for the cells (defaults to US dollars). */
  formatMoney?: (n: number) => string;
}) {
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set());
  const allOpen = years.length > 0 && open.size === years.length;

  function toggle(year: number) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(year)) next.delete(year);
      else next.add(year);
      return next;
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
          Amortization schedule
        </h2>
        <button
          type="button"
          onClick={() => setOpen(allOpen ? new Set() : new Set(years.map((y) => y.year)))}
          className="rounded-md px-2 py-1 text-sm font-medium text-accent hover:bg-accent-soft"
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <p className="mt-1 text-sm text-zinc-600">
        Select a year to see each monthly payment split into principal and interest.
      </p>
      <div
        className="mt-3 max-h-[32rem] overflow-auto rounded-xl border border-zinc-200"
        tabIndex={0}
        role="region"
        aria-label="Amortization schedule"
      >
        <table className="w-full border-collapse text-sm tabular-nums">
          <thead className="sticky top-0 z-10 bg-zinc-50 text-zinc-600">
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-medium">
                Period
              </th>
              <th scope="col" className={`${cell} font-medium`}>
                Payment
              </th>
              <th scope="col" className={`${cell} font-medium`}>
                Principal
              </th>
              <th scope="col" className={`${cell} font-medium`}>
                Interest
              </th>
              <th scope="col" className={`${cell} font-medium`}>
                Balance
              </th>
            </tr>
          </thead>
          <tbody>
            {years.map((y) => {
              const isOpen = open.has(y.year);
              return (
                <Fragment key={y.year}>
                  <tr className="border-t border-zinc-200 font-medium text-zinc-900">
                    <th scope="row" className="px-3 py-1 text-left">
                      <button
                        type="button"
                        onClick={() => toggle(y.year)}
                        aria-expanded={isOpen}
                        className="-mx-2 flex items-center gap-1.5 rounded-md px-2 py-1 font-medium whitespace-nowrap hover:bg-accent-soft hover:text-accent-strong"
                      >
                        <svg
                          viewBox="0 0 20 20"
                          className={`size-4 transition-transform ${isOpen ? "rotate-90" : ""}`}
                          aria-hidden="true"
                        >
                          <path
                            d="M7 5l5 5-5 5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                        </svg>
                        Year {y.year}
                      </button>
                    </th>
                    <td className={cell}>{formatMoney(y.payment)}</td>
                    <td className={cell}>{formatMoney(y.principal)}</td>
                    <td className={cell}>{formatMoney(y.interest)}</td>
                    <td className={cell}>{formatMoney(y.balance)}</td>
                  </tr>
                  {isOpen &&
                    y.months.map((m) => (
                      <tr key={m.month} className="bg-zinc-50/70 text-zinc-600">
                        <th
                          scope="row"
                          className="py-1.5 pr-2 pl-9 text-left font-normal whitespace-nowrap sm:pr-3"
                        >
                          Month {m.month}
                        </th>
                        <td className={cell}>{formatMoney(m.payment)}</td>
                        <td className={cell}>{formatMoney(m.principal)}</td>
                        <td className={cell}>{formatMoney(m.interest)}</td>
                        <td className={cell}>{formatMoney(m.balance)}</td>
                      </tr>
                    ))}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
