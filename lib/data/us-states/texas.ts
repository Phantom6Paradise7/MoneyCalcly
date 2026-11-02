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
