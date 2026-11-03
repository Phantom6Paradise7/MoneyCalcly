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
  vehicleTax: {
    // IDOR PIO-101: general merchandise rate 6.25% plus locally imposed taxes (Tax Rate Finder).
    // 86 Ill. Adm. Code 130.425: like-kind trade-ins aren't gross receipts. IDOR ST-556-X
    // instructions: P.A. 102-0353 removed the $10,000 trade-in limit from January 1, 2022.
    // 86 Ill. Adm. Code 130.2125: a manufacturer rebate applied to the price is taxable receipts.
    // ilga.gov refused our connections; the rules were read via their indexed text. IDOR ST-556-X
    // instructions, read directly: "For sales made on or after January 1, 2022, the $10,000
    // trade-in credit limit no longer applies." Verified Nov 2026.
    system: "sales-tax",
    stateRate: 6.25,
    local: {
      kind: "rate",
      label: "Local tax",
      defaultRate: 0,
      maxRate: 5,
      hint: "Added to 6.25% and varies by location: look up the dealer's address in IDOR's Tax Rate Finder",
    },
    tradeIn: "deducted",
    rebates: "taxable",
    notes: [
      "Illinois taxes the price minus your trade-in (no cap since January 1, 2022) at 6.25% plus local taxes.",
      "Manufacturer rebates applied to the price are taxed.",
      "Title and registration fees are paid to the Secretary of State and aren't included.",
    ],
    sources: [
      {
        label: "IDOR: Sales and Use Tax Matrix (PIO-101)",
        url: "https://tax.illinois.gov/research/taxinformation/sales/rot/pio-101.html",
      },
      {
        label: "86 Ill. Adm. Code 130.425: Traded-In Property",
        url: "https://ilga.gov/commission/jcar/admincode/086/086001300D04250R.html",
      },
      {
        label: "IDOR: ST-556-X instructions (trade-in limit removed)",
        url: "https://tax.illinois.gov/forms/sales/vehicleusetax/st-556-x-amended-sales-tax-transaction-return-instructions.html",
      },
    ],
    verified: "2026-11-03",
    todo: [
      "Typical range of local rates on vehicle sales (IDOR only offers a per-address Tax Rate Finder), so no default local rate is set",
      "Secretary of State title and registration fee amounts",
    ],
  },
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
