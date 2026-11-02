import type { UsState } from "./types";

// Georgia 2026 (CLAUDE.md rule 4): Georgia Department of Revenue, 2026 Employer's Tax Guide
// (updated September 2026): flat 4.99% (HB 463; employers may withhold at 4.99% from May 11, 2026),
// percentage method Table E standard deduction $15,000 single/head of household, $30,000 married
// filing joint. 401(k) deferrals are excluded (O.C.G.A. § 48-7-27). Last checked: 2026-11-02.

const FLAT = [{ over: 0, rate: 0.0499, base: 0 }];

export const georgia: UsState = {
  slug: "georgia",
  name: "Georgia",
  abbr: "GA",
  incomeTax: {
    schedule: { single: FLAT, married: FLAT, head: FLAT },
    deduction: { single: 15_000, married: 30_000, head: 15_000 },
    excludes401k: true,
    excludesHealth: true,
  },
  payrollTaxes: [],
  localTaxes: [],
  notes: [
    "Georgia withholds a flat 4.99% after a standard deduction of $15,000 ($30,000 if married filing jointly), with no dependent allowances.",
    "Payrolls before May 11, 2026 could still withhold at the old 5.19% rate, so your actual 2026 withholding may be slightly higher.",
  ],
  sources: [
    {
      label: "Georgia DOR: Employer's Tax Guide (2026 edition)",
      url: "https://dor.georgia.gov/documents/2014-employer-tax-guide",
    },
    {
      label: "Georgia DOR: important tax updates",
      url: "https://dor.georgia.gov/taxes/important-tax-updates",
    },
  ],
  lastChecked: "2026-11-02",
};
