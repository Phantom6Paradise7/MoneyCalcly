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
  vehicleTax: {
    // Georgia DOR: "The current TAVT rate is 7.0% of the fair market value of the vehicle"; TAVT
    // replaced sales tax and annual ad valorem tax. TAVT FAQ: for a new vehicle, fair market value
    // is the greater of the selling price or the assessment manual value, reduced by the trade-in
    // (dealer sales only) and by rebates or cash discounts from the selling dealer.
    // Rate re-checked on dor.georgia.gov in Nov 2026: 7.0% (a temporary 6.6% rate applied from
    // January 1, 2020 to June 30, 2023). Verified Nov 2026.
    system: "tavt",
    stateRate: 7,
    local: { kind: "none" },
    tradeIn: "deducted",
    rebates: "reduces",
    notes: [
      "Georgia charges a one-time 7% Title Ad Valorem Tax (TAVT) instead of sales tax.",
      "TAVT is based on fair market value: for a new car, the higher of the price or the state's value. This calculator uses the price.",
      "A dealer trade-in and the selling dealer's rebates or cash discounts reduce the taxable value.",
    ],
    sources: [
      {
        label: "Georgia DOR: Vehicle Taxes, TAVT and Annual Ad Valorem Tax",
        url: "https://dor.georgia.gov/motor-vehicles/vehicle-registration-license-plates/vehicle-taxes-title-ad-valorem-tax-tavt-and",
      },
      {
        label: "Georgia DOR: TAVT FAQ",
        url: "https://dor.georgia.gov/title-ad-valorem-tax-tavt-faq",
      },
    ],
    verified: "2026-11-03",
    todo: ["Title and registration fee amounts"],
  },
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
