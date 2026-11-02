import type { UsState } from "./types";

// Illinois 2026 (CLAUDE.md rule 4): Booklet IL-700-T, effective January 1, 2026. Flat 4.95% on
// wages minus $2,925 per Form IL-W-4 line 1 allowance. Last checked: 2026-11-02.

const FLAT = [{ over: 0, rate: 0.0495, base: 0 }];
const ALLOWANCE = 2_925;

export const illinois: UsState = {
  slug: "illinois",
  name: "Illinois",
  abbr: "IL",
  incomeTax: {
    schedule: { single: FLAT, married: FLAT, head: FLAT },
    // Assumes 1 basic allowance (2 if married: you and your spouse) on Form IL-W-4.
    deduction: { single: ALLOWANCE, married: 2 * ALLOWANCE, head: ALLOWANCE },
    excludes401k: true,
    excludesHealth: true,
  },
  payrollTaxes: [],
  localTaxes: [],
  notes: [
    "Illinois withholds a flat 4.95% after a $2,925 allowance for you (and one for your spouse if married) on Form IL-W-4.",
    "Illinois has no state disability or family leave payroll tax for employees.",
  ],
  sources: [
    {
      label: "Illinois Department of Revenue: Booklet IL-700-T (2026) (PDF)",
      url: "https://tax.illinois.gov/content/dam/soi/en/web/tax/forms/withholding/documents/currentyear/il-700-t.pdf",
    },
  ],
  lastChecked: "2026-11-02",
};
