import type { ScheduleRow, UsState } from "./types";

// Ohio 2026 (CLAUDE.md rule 4): Ohio Department of Taxation, "Employer Withholding Taxes: Optional
// Computer Formula (Effective August 1, 2026)", Rev. 07/26. Taxable wage = annual wages − $650 per
// exemption. Last checked: 2026-11-02.

const FORMULA: ScheduleRow[] = [
  { over: 0, rate: 0.016, base: 0 },
  { over: 26_050, rate: 0.0299, base: 416.8 },
  { over: 100_000, rate: 0.034, base: 2_627.91 },
];
const EXEMPTION = 650;

export const ohio: UsState = {
  slug: "ohio",
  name: "Ohio",
  abbr: "OH",
  incomeTax: {
    schedule: { single: FORMULA, married: FORMULA, head: FORMULA },
    // Assumes 1 exemption (2 if married) on Form IT 4.
    deduction: { single: EXEMPTION, married: 2 * EXEMPTION, head: EXEMPTION },
    excludes401k: true,
    excludesHealth: true,
  },
  payrollTaxes: [],
  localTaxes: [],
  notes: [
    "Ohio income tax uses the withholding formula effective August 1, 2026, with 1 exemption (2 if married) on Form IT 4.",
    "Most Ohio cities and villages levy a municipal income tax, and some school districts levy their own income tax. These vary by location and aren't included.",
  ],
  sources: [
    {
      label:
        "Ohio Department of Taxation: Optional Computer Formula, effective August 1, 2026 (PDF)",
      url: "https://dam.assets.ohio.gov/image/upload/tax.ohio.gov/employer_withholding/2026%20Withholding%20Tables/WHT_OptionalComputerFormula_2026.pdf",
    },
  ],
  lastChecked: "2026-11-02",
};
