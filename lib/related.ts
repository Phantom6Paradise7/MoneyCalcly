// "Related calculators" shown at the bottom of every calculator page: the one place to edit them.
//
// Each tool lists up to 3 tools from its own category, then tools from other categories, 6 in all.
// Same country first: UK and Canada tools link to their own country's tools before general ones,
// and general (US) tools never link to UK or Canada tools. lib/related.test.ts checks these rules.

export interface RelatedLinks {
  /** Same category, most relevant first (fewer than 3 only when the category has no more). */
  sameCategory: string[];
  /** Other categories, most relevant first. */
  otherCategories: string[];
}

export const RELATED_COUNT = 6;

export const RELATED: Record<string, RelatedLinks> = {
  // ---- Loans
  "loan-calculator": {
    sameCategory: ["loan-payoff-calculator", "personal-loan-calculator", "car-loan-calculator"],
    otherCategories: [
      "mortgage-calculator",
      "credit-card-payoff-calculator",
      "debt-snowball-calculator",
    ],
  },
  "loan-payoff-calculator": {
    sameCategory: ["loan-calculator", "car-loan-calculator", "personal-loan-calculator"],
    otherCategories: [
      "mortgage-payoff-calculator",
      "credit-card-payoff-calculator",
      "debt-snowball-calculator",
    ],
  },
  "car-loan-calculator": {
    sameCategory: ["loan-payoff-calculator", "loan-calculator", "personal-loan-calculator"],
    otherCategories: [
      "paycheck-calculator",
      "savings-goal-calculator",
      "credit-card-payoff-calculator",
    ],
  },
  "personal-loan-calculator": {
    sameCategory: ["loan-payoff-calculator", "loan-calculator", "car-loan-calculator"],
    otherCategories: [
      "credit-card-payoff-calculator",
      "debt-snowball-calculator",
      "paycheck-calculator",
    ],
  },
  "student-loan-calculator": {
    sameCategory: ["loan-calculator", "personal-loan-calculator", "car-loan-calculator"],
    otherCategories: [
      "debt-snowball-calculator",
      "paycheck-calculator",
      "salary-to-hourly-calculator",
    ],
  },
  "car-loan-calculator-canada": {
    sameCategory: ["car-loan-calculator", "loan-calculator", "personal-loan-calculator"],
    otherCategories: ["rrsp-calculator", "savings-goal-calculator", "compound-interest-calculator"],
  },

  // ---- Mortgage (only two general tools; the other four are UK)
  "mortgage-calculator": {
    sameCategory: ["mortgage-payoff-calculator", "rent-vs-buy-calculator"],
    otherCategories: [
      "loan-calculator",
      "paycheck-calculator",
      "savings-goal-calculator",
      "compound-interest-calculator",
    ],
  },
  "rent-vs-buy-calculator": {
    sameCategory: ["mortgage-calculator", "mortgage-payoff-calculator"],
    otherCategories: [
      "compound-interest-calculator",
      "inflation-calculator",
      "savings-goal-calculator",
      "paycheck-calculator",
    ],
  },
  "mortgage-payoff-calculator": {
    sameCategory: ["mortgage-calculator", "rent-vs-buy-calculator"],
    otherCategories: [
      "loan-calculator",
      "savings-goal-calculator",
      "compound-interest-calculator",
      "debt-snowball-calculator",
    ],
  },
  "mortgage-calculator-uk": {
    sameCategory: [
      "first-time-buyer-mortgage-calculator-uk",
      "remortgage-calculator-uk",
      "mortgage-overpayment-calculator-uk",
    ],
    otherCategories: [
      "take-home-pay-calculator-uk",
      "compound-interest-calculator",
      "inflation-calculator",
    ],
  },
  "first-time-buyer-mortgage-calculator-uk": {
    sameCategory: [
      "mortgage-calculator-uk",
      "remortgage-calculator-uk",
      "mortgage-overpayment-calculator-uk",
    ],
    otherCategories: [
      "take-home-pay-calculator-uk",
      "savings-goal-calculator",
      "compound-interest-calculator",
    ],
  },
  "remortgage-calculator-uk": {
    sameCategory: [
      "mortgage-calculator-uk",
      "mortgage-overpayment-calculator-uk",
      "first-time-buyer-mortgage-calculator-uk",
    ],
    otherCategories: [
      "take-home-pay-calculator-uk",
      "inflation-calculator",
      "compound-interest-calculator",
    ],
  },
  "mortgage-overpayment-calculator-uk": {
    sameCategory: [
      "mortgage-calculator-uk",
      "remortgage-calculator-uk",
      "first-time-buyer-mortgage-calculator-uk",
    ],
    otherCategories: [
      "take-home-pay-calculator-uk",
      "compound-interest-calculator",
      "savings-goal-calculator",
    ],
  },

  // ---- Salary
  "salary-to-hourly-calculator": {
    sameCategory: ["paycheck-calculator", "hourly-to-salary-calculator", "overtime-calculator"],
    otherCategories: ["401k-calculator", "savings-goal-calculator", "inflation-calculator"],
  },
  "hourly-to-salary-calculator": {
    sameCategory: ["salary-to-hourly-calculator", "overtime-calculator", "paycheck-calculator"],
    otherCategories: ["401k-calculator", "student-loan-calculator", "savings-goal-calculator"],
  },
  "overtime-calculator": {
    sameCategory: ["hourly-to-salary-calculator", "paycheck-calculator", "raise-calculator"],
    otherCategories: [
      "savings-goal-calculator",
      "credit-card-payoff-calculator",
      "student-loan-calculator",
    ],
  },
  "raise-calculator": {
    sameCategory: [
      "paycheck-calculator",
      "salary-to-hourly-calculator",
      "hourly-to-salary-calculator",
    ],
    otherCategories: ["inflation-calculator", "401k-calculator", "compound-interest-calculator"],
  },
  "take-home-pay-calculator-uk": {
    sameCategory: [
      "salary-to-hourly-calculator",
      "hourly-to-salary-calculator",
      "raise-calculator",
    ],
    otherCategories: [
      "mortgage-calculator-uk",
      "first-time-buyer-mortgage-calculator-uk",
      "remortgage-calculator-uk",
    ],
  },
  "paycheck-calculator": {
    sameCategory: [
      "salary-to-hourly-calculator",
      "hourly-to-salary-calculator",
      "overtime-calculator",
    ],
    otherCategories: ["401k-calculator", "car-loan-calculator", "student-loan-calculator"],
  },

  // ---- Savings
  "compound-interest-calculator": {
    sameCategory: ["savings-goal-calculator", "401k-calculator", "inflation-calculator"],
    otherCategories: ["debt-snowball-calculator", "raise-calculator", "mortgage-calculator"],
  },
  "savings-goal-calculator": {
    sameCategory: ["compound-interest-calculator", "inflation-calculator", "401k-calculator"],
    otherCategories: ["debt-snowball-calculator", "car-loan-calculator", "overtime-calculator"],
  },
  "inflation-calculator": {
    sameCategory: ["compound-interest-calculator", "savings-goal-calculator", "401k-calculator"],
    otherCategories: ["raise-calculator", "paycheck-calculator", "rent-vs-buy-calculator"],
  },
  "401k-calculator": {
    sameCategory: [
      "compound-interest-calculator",
      "savings-goal-calculator",
      "inflation-calculator",
    ],
    otherCategories: ["paycheck-calculator", "raise-calculator", "salary-to-hourly-calculator"],
  },
  "rrsp-calculator": {
    sameCategory: [
      "compound-interest-calculator",
      "savings-goal-calculator",
      "inflation-calculator",
    ],
    otherCategories: [
      "car-loan-calculator-canada",
      "raise-calculator",
      "salary-to-hourly-calculator",
    ],
  },

  // ---- Debt (two tools)
  "credit-card-payoff-calculator": {
    sameCategory: ["debt-snowball-calculator"],
    otherCategories: [
      "personal-loan-calculator",
      "student-loan-calculator",
      "loan-calculator",
      "savings-goal-calculator",
      "paycheck-calculator",
    ],
  },
  "debt-snowball-calculator": {
    sameCategory: ["credit-card-payoff-calculator"],
    otherCategories: [
      "personal-loan-calculator",
      "student-loan-calculator",
      "savings-goal-calculator",
      "overtime-calculator",
      "loan-calculator",
    ],
  },
};

/**
 * The same calculator for other countries, linked as "Also for: …" under the related calculators
 * (kept apart from RELATED so US pages' related cards stay US-only).
 */
export const COUNTRY_VERSIONS: string[][] = [
  ["car-loan-calculator", "car-loan-calculator-canada"],
  ["mortgage-calculator", "mortgage-calculator-uk"],
  ["mortgage-payoff-calculator", "mortgage-overpayment-calculator-uk"],
  ["paycheck-calculator", "take-home-pay-calculator-uk"],
  ["401k-calculator", "rrsp-calculator"],
];

export function countryVersions(slug: string): string[] {
  return COUNTRY_VERSIONS.find((g) => g.includes(slug))?.filter((s) => s !== slug) ?? [];
}
