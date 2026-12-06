"use client";

import { useState } from "react";
import { NumberInput } from "@/components/ui/NumberInput";
import { Select } from "@/components/ui/Select";
import { FILING_STATUSES, type FilingStatus } from "@/lib/data/us-federal-tax";
import { estimateFederalIncomeTax } from "@/lib/formulas/federal-income-tax";
import { formatCurrency } from "@/lib/utils/format";

export function FederalTaxComparison() {
  const [income, setIncome] = useState(75_000);
  const [filing, setFiling] = useState<FilingStatus>("single");
  const limit = 10_000_000;
  const rows = ([2026, 2027] as const).map((year) => ({
    year,
    result: income <= limit ? estimateFederalIncomeTax(year, filing, income) : null,
  }));
  return (
    <div className="my-6 rounded-2xl border border-zinc-200 bg-white p-4 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberInput
          label="Annual ordinary income before the standard deduction"
          prefix="$"
          min={0}
          max={limit}
          decimals={2}
          value={income}
          onChange={setIncome}
        />
        <Select
          label="Filing status"
          options={FILING_STATUSES}
          value={filing}
          onChange={setFiling}
        />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2" aria-live="polite">
        {rows.map(({ year, result }) => (
          <div key={year} className="rounded-xl bg-zinc-50 px-3 py-2">
            <p>{year} estimated federal income tax</p>
            <p className="text-xl font-semibold">{result ? formatCurrency(result.tax) : "—"}</p>
            {result && (
              <p className="text-sm">Taxable income {formatCurrency(result.taxableIncome)}</p>
            )}
          </div>
        ))}
      </div>
      {rows[0].result === null && <p>Enter an annual income from $0 to $10 million.</p>}
    </div>
  );
}
