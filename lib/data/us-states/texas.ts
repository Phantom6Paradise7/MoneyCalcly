import type { UsState } from "./types";

// Texas (CLAUDE.md rule 4): no personal income tax. Texas Constitution art. 8, sec. 24-a prohibits
// a tax on the net incomes of individuals. Last checked: 2026-11-02.

export const texas: UsState = {
  slug: "texas",
  name: "Texas",
  abbr: "TX",
  incomeTax: null,
  payrollTaxes: [],
  localTaxes: [],
  vehicleTax: {
    // Texas Comptroller, Motor Vehicle Sales and Use Tax: "6.25 percent of sales price, minus any
    // trade-in allowance". Motor Vehicle Tax Guide (96-254), total consideration: "Both
    // manufacturer's and dealer's rebates passed directly to customers reduce the total
    // consideration".
    system: "sales-tax",
    stateRate: 6.25,
    local: { kind: "none" },
    tradeIn: "deducted",
    rebates: "reduces",
    notes: [
      "Texas charges 6.25% motor vehicle sales tax on the price minus your trade-in.",
      "Manufacturer and dealer rebates passed to you reduce the taxable price.",
      "Title and registration fees are paid at the county tax office and aren't included.",
    ],
    sources: [
      {
        label: "Texas Comptroller: Motor Vehicle Sales and Use Tax",
        url: "https://comptroller.texas.gov/taxes/motor-vehicle/sales-use.php",
      },
      {
        label: "Texas Comptroller: Motor Vehicle Tax Guide, total consideration",
        url: "https://comptroller.texas.gov/taxes/publications/96-254/total-consideration.php",
      },
    ],
    // Verified Nov 2026.
    verified: "2026-11-03",
    todo: ["County title and registration fee amounts"],
  },
  notes: [
    "Texas has no state income tax, and its constitution prohibits one on individuals. Only federal taxes come out of your paycheck.",
  ],
  sources: [
    {
      label: "Texas Constitution, art. 8, sec. 24-a",
      url: "https://statutes.capitol.texas.gov/docviewer/?docName=CN.8.24-a.htm",
    },
  ],
  lastChecked: "2026-11-02",
};
