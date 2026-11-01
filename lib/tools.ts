// Tool + category registry: single source of truth (CLAUDE.md rule 1).
// Tools are added in Prompt 3.

export type CategorySlug = "loans" | "mortgage" | "salary" | "savings" | "debt";

export interface Category {
  slug: CategorySlug;
  name: string;
  description: string;
}

export const categories: readonly Category[] = [
  {
    slug: "loans",
    name: "Loans",
    description: "Monthly payments, total interest and payoff schedules for any loan.",
  },
  {
    slug: "mortgage",
    name: "Mortgage",
    description: "Home loan payments, affordability and rent-vs-buy comparisons.",
  },
  {
    slug: "salary",
    name: "Salary",
    description: "Convert pay between hourly and yearly, overtime, raises and take-home pay.",
  },
  {
    slug: "savings",
    name: "Savings",
    description: "Compound interest, savings goals, inflation and retirement accounts.",
  },
  {
    slug: "debt",
    name: "Debt",
    description: "Credit card payoff and debt snowball plans to get debt-free faster.",
  },
];

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
