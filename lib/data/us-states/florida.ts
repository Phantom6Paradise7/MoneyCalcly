import type { UsState } from "./types";

// Florida (CLAUDE.md rule 4): no personal income tax. Florida Constitution art. VII, sec. 5(a)
// bars a state tax on the income of resident natural persons. Last checked: 2026-11-02.

export const florida: UsState = {
  slug: "florida",
  name: "Florida",
  abbr: "FL",
  incomeTax: null,
  payrollTaxes: [],
  localTaxes: [],
  vehicleTax: {
    // Florida Department of Revenue (Discretionary Sales Surtax brochure GT-800019 and page):
    // the surtax applies only to the first $5,000 of a motor vehicle's sales price, at the rate of
    // the county on the buyer's title or registration. Trade-in allowance deductible by a
    // registered dealer in the same transaction (DOR motor vehicle guidance). 6% state rate.
    // floridarevenue.com refused our connections; these were read via its indexed documents.
    // Rebates: manufacturer rebates don't reduce the taxable price, per the Florida Recreational
    // Vehicle Trade Association knowledge base citing the Florida DOR (supplied by the site owner,
    // Nov 2026; not yet read on a floridarevenue.com page). Verified Nov 2026.
    system: "sales-tax",
    stateRate: 6,
    local: {
      kind: "first5000",
      label: "County surtax",
      defaultRate: 0,
      maxRate: 2.5,
      hint: "Most counties charge 0.5%–1.5%; enter your county's rate (see Florida DOR Form DR-15DSS)",
    },
    tradeIn: "deducted",
    rebates: "taxable",
    rebateNote: "Rebates don't reduce Florida sales tax",
    notes: [
      "Florida charges 6% on the price minus your trade-in, plus your county's surtax on only the first $5,000.",
      "The county is the one on your title or registration address.",
      "Registration and title fees are extra and not included.",
    ],
    sources: [
      {
        label: "Florida Department of Revenue: Discretionary Sales Surtax",
        url: "https://floridarevenue.com/taxes/taxesfees/Pages/discretionary.aspx",
      },
      {
        label: "Florida Department of Revenue: Sales and Use Tax on Motor Vehicles (GT-800030)",
        url: "https://floridarevenue.com/Forms_library/gt800030.pdf",
      },
    ],
    verified: "2026-11-03",
    todo: [
      "2026 county surtax rates (Form DR-15DSS) could not be downloaded, so no default county rate is set",
      "Rebate rule taken from a trade association summary of DOR guidance; confirm it on a floridarevenue.com page",
      "Registration and title fee amounts",
    ],
  },
  notes: [
    "Florida has no state income tax on individuals; its constitution prohibits one. Only federal taxes come out of your paycheck.",
  ],
  sources: [
    {
      label: "The Florida Constitution (art. VII, sec. 5)",
      url: "https://www.flsenate.gov/laws/constitution",
    },
  ],
  lastChecked: "2026-11-02",
};
