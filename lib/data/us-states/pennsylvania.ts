import type { UsState } from "./types";

// Pennsylvania 2026 (CLAUDE.md rule 4). Personal income tax 3.07%, no standard deduction or
// personal exemption, 401(k) deferrals taxable, qualified Section 125 health premiums excluded:
// PA Department of Revenue tax rates page and PA PIT Guide "Gross Compensation".
// Unemployment Compensation employee withholding 0.07%, no wage cap: PA Department of Labor &
// Industry, UC tax "Yearly Tax Highlights" (calendar year 2026). Local taxes: DCED.
// Last checked: 2026-11-02.

const FLAT = [{ over: 0, rate: 0.0307, base: 0 }];

export const pennsylvania: UsState = {
  slug: "pennsylvania",
  name: "Pennsylvania",
  abbr: "PA",
  incomeTax: {
    schedule: { single: FLAT, married: FLAT, head: FLAT },
    deduction: { single: 0, married: 0, head: 0 },
    excludes401k: false,
    excludesHealth: true,
  },
  payrollTaxes: [{ label: "PA unemployment (UC)", rate: 0.0007, base: "gross" }],
  localTaxes: [{ id: "eit", label: "Local earned income tax", kind: "userRate", maxRate: 10 }],
  vehicleTax: {
    // PennDOT Form MV-4ST instructions: taxable amount = purchase price − trade-in; 6%, 7% for
    // Allegheny County residents, 8% for City of Philadelphia residents. Verified Nov 2026.
    system: "sales-tax",
    stateRate: 6,
    local: {
      kind: "options",
      label: "Where you live",
      options: [
        { id: "none", label: "Rest of Pennsylvania (6%)", rate: 0 },
        { id: "allegheny", label: "Allegheny County (7%)", rate: 1 },
        { id: "philadelphia", label: "City of Philadelphia (8%)", rate: 2 },
      ],
    },
    tradeIn: "deducted",
    rebates: null,
    rebateNote: "Rebate tax treatment varies — confirm with your dealer.",
    notes: [
      "Pennsylvania charges 6% on the price minus your trade-in, 7% in Allegheny County and 8% in Philadelphia.",
      "Title and registration fees are paid to PennDOT and aren't included.",
    ],
    sources: [
      {
        label: "PennDOT: Form MV-4ST instructions fact sheet (PDF)",
        url: "https://www.pa.gov/content/dam/copapwp-pagov/en/penndot/documents/public/dvspubsforms/bmv/bmv-fact-sheets/fs-mv4st.pdf",
      },
      {
        label: "PennDOT: Buying and selling a vehicle fact sheet (PDF)",
        url: "https://www.pa.gov/content/dam/copapwp-pagov/en/penndot/documents/public/dvspubsforms/bmv/bmv-fact-sheets/fs-buysell.pdf",
      },
    ],
    verified: "2026-11-03",
    todo: ["How manufacturer rebates are taxed", "PennDOT title and registration fee amounts"],
  },
  notes: [
    "Pennsylvania taxes wages at a flat 3.07% with no standard deduction. Your 401(k) contributions are still taxed by Pennsylvania; qualified pre-tax health premiums are not.",
    "Employees also pay 0.07% of all wages for unemployment compensation.",
    "Most Pennsylvania workers also owe a local earned income tax and a Local Services Tax of up to $52 a year. Rates depend on where you live and work: look yours up with the DCED tool and enter it above.",
  ],
  sources: [
    {
      label: "PA Department of Revenue: personal income tax rates",
      url: "https://www.pa.gov/en/agencies/revenue/resources/tax-rates/personal-income-tax-rates.html",
    },
    {
      label: "PA PIT Guide: Gross Compensation",
      url: "https://www.pa.gov/en/agencies/revenue/forms-and-publications/pa-personal-income-tax-guide/gross-compensation.html",
    },
    {
      label: "PA Labor & Industry: UC tax yearly highlights",
      url: "https://www.pa.gov/en/agencies/dli/resources/for-employers-and-educators/how-to-file/uc-tax/yearly-tax-highlights.html",
    },
    {
      label: "DCED: local income tax information and rate lookup",
      url: "https://dced.pa.gov/local-government/local-income-tax-information/",
    },
    {
      label: "DCED: Local Services Tax",
      url: "https://dced.pa.gov/local-government/local-income-tax-information/local-services-tax/",
    },
  ],
  lastChecked: "2026-11-02",
};
