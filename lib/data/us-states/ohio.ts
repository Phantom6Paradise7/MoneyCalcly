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
  vehicleTax: {
    // Ohio Department of Taxation: state rate 5.75%; titled motor vehicles are taxed at the rate
    // of the purchaser's county of residence; rate map effective October 2026: 6.50% to 8.0%
    // (Cuyahoga and Franklin). Motor vehicle FAQ: "A trade-in allowance reduces the price only if
    // you are purchasing a: New motor vehicle..."; not on used vehicles. tax.ohio.gov blocked
    // automated reads; the FAQ was read via its indexed text, the rate map directly.
    // Dealer FAQ: "the rebate amount ... is part of the price paid upon which the tax is based"
    // (manufacturer rebates don't reduce the taxable price). Verified Nov 2026.
    system: "sales-tax",
    stateRate: 5.75,
    local: {
      kind: "rate",
      label: "County tax",
      defaultRate: 2.25,
      maxRate: 2.25,
      hint: "Your county of residence. Franklin and Cuyahoga: 2.25% (8% in total)",
    },
    tradeIn: "new-vehicles-only",
    rebates: "taxable",
    rebateNote: "Rebates don't reduce Ohio sales tax",
    notes: [
      "Ohio uses the tax rate of the county you live in: 5.75% state plus 0.75% to 2.25% county.",
      "A trade-in reduces the taxable price only when you buy a new vehicle, not a used one.",
      "Manufacturer rebates don't reduce the taxable price; a cash discount from the dealer at the time of sale does.",
      "Title fees are paid at a county clerk of courts title office and aren't included.",
    ],
    sources: [
      {
        label: "Ohio Department of Taxation: sales and use tax rate map, October 2026 (PDF)",
        url: "https://dam.assets.ohio.gov/image/upload/tax.ohio.gov/tax_analysis/tax_data_series/sales_and_use/Salestaxmap.pdf",
      },
      {
        label: "Ohio Department of Taxation: Motor Vehicle Taxability FAQ (dealers)",
        url: "https://tax.ohio.gov/help-center/faqs/vehicle-taxability-compliance-dealers/motor-vehicle-taxability-dealers",
      },
      {
        label: "Ohio Department of Taxation: Motor Vehicle Taxability FAQ",
        url: "https://tax.ohio.gov/help-center/faqs/vehicle-taxability-compliance-exemptions-and-taxability/motor-vehicle-taxability-exemptions-and-taxability",
      },
    ],
    verified: "2026-11-03",
    todo: ["BMV title and registration fee amounts"],
  },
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
