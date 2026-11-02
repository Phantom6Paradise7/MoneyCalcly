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
