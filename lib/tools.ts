// Tool + category registry: single source of truth (CLAUDE.md rule 1).
// Navigation, home, category pages, static params, sitemap and related links all read from here.

export type CategorySlug = "loans" | "mortgage" | "salary" | "savings" | "debt";

export type Country = "US" | "UK" | "CA";

export interface Category {
  slug: CategorySlug;
  name: string;
  /** H1 and page title, e.g. "Loan Calculators". */
  title: string;
  description: string;
}

export interface Tool {
  slug: string;
  category: CategorySlug;
  /** Page H1 and card title, e.g. "Loan Calculator". */
  name: string;
  /** <title> without the site name; keep under ~60 characters with it. */
  metaTitle: string;
  /** Meta description and card blurb; ~140-160 characters. */
  description: string;
  /** One-paragraph intro shown under the H1. */
  intro: string;
  /** "How we calculate" note shown beside the guide: formula used and its assumptions. */
  methodology: string;
  /** Slugs of related tools (any category). */
  related: string[];
  /** Set only for country-specific tools. */
  country?: Country;
  /** ISO date of the last meaningful content/formula change (sitemap lastModified). */
  updated: string;
}

export const categories: readonly Category[] = [
  {
    slug: "loans",
    name: "Loans",
    title: "Loan Calculators",
    description: "Monthly payments, total interest and payoff schedules for any loan.",
  },
  {
    slug: "mortgage",
    name: "Mortgage",
    title: "Mortgage Calculators",
    description: "Home loan payments, affordability and rent-vs-buy comparisons.",
  },
  {
    slug: "salary",
    name: "Salary",
    title: "Salary Calculators",
    description: "Convert pay between hourly and yearly, overtime, raises and take-home pay.",
  },
  {
    slug: "savings",
    name: "Savings",
    title: "Savings Calculators",
    description: "Compound interest, savings goals, inflation and retirement accounts.",
  },
  {
    slug: "debt",
    name: "Debt",
    title: "Debt Calculators",
    description: "Credit card payoff and debt snowball plans to get debt-free faster.",
  },
];

export const tools: readonly Tool[] = [
  {
    slug: "loan-calculator",
    category: "loans",
    name: "Loan Calculator",
    metaTitle: "Loan Calculator: Monthly Payment & Amortization",
    description:
      "Calculate your monthly loan payment, total interest and full amortization schedule. Free loan calculator for any amount, rate and term.",
    intro:
      "Enter a loan amount, interest rate and term to see your monthly payment, how much interest you'll pay in total, and how each payment splits between principal and interest over the life of the loan.",
    methodology:
      "Uses the standard amortization formula for fixed-rate loans with monthly payments and monthly compounding. Fees, insurance and taxes are not included.",
    related: ["car-loan-calculator", "mortgage-calculator", "compound-interest-calculator"],
    updated: "2026-11-01",
  },
  {
    slug: "mortgage-calculator",
    category: "mortgage",
    name: "Mortgage Calculator",
    metaTitle: "Mortgage Calculator with Taxes, Insurance & PMI",
    description:
      "Estimate your monthly mortgage payment with property tax, home insurance, PMI and HOA dues. See the full breakdown and amortization schedule.",
    intro:
      "Enter the home price, your down payment and the interest rate to see your full monthly housing payment: principal and interest plus property tax, insurance, PMI and HOA dues, with a year-by-year amortization schedule.",
    methodology:
      "Principal and interest use the standard fixed-rate amortization formula with monthly compounding. Yearly tax, insurance, PMI and HOA amounts are divided by 12. The PMI end date assumes automatic cancellation at 78% of the original home price. Closing costs are not included.",
    related: ["loan-calculator", "car-loan-calculator", "savings-goal-calculator"],
    updated: "2026-11-01",
  },
  {
    slug: "car-loan-calculator",
    category: "loans",
    name: "Car Loan Calculator",
    metaTitle: "Car Loan Calculator with Sales Tax & Trade-In",
    description:
      "Work out your monthly car payment including sales tax, down payment and trade-in value. See total interest, total cost and the amortization schedule.",
    intro:
      "Enter the vehicle price, your down payment, trade-in value, sales tax and APR to see your monthly car payment, how much you'll finance, the total interest and what the car really costs you over the loan.",
    methodology:
      "Amount financed = price + sales tax − down payment − trade-in. The payment uses the standard fixed-rate amortization formula with monthly compounding. Registration, title, dealer fees and add-ons are not included.",
    related: ["loan-calculator", "mortgage-calculator", "savings-goal-calculator"],
    updated: "2026-11-01",
  },
  {
    slug: "compound-interest-calculator",
    category: "savings",
    name: "Compound Interest Calculator",
    metaTitle: "Compound Interest Calculator with Monthly Deposits",
    description:
      "See how your savings grow with compound interest and regular monthly contributions. Compare yearly, monthly and daily compounding with a year-by-year chart.",
    intro:
      "Enter a starting amount, a monthly contribution, an interest rate and a number of years to see your final balance, how much of it is interest, and how your money grows year by year.",
    methodology:
      "Interest compounds at the chosen frequency, converted to an equivalent monthly rate. Contributions are added at the end of each month. The rate is assumed constant; taxes, fees and inflation are not included.",
    related: ["savings-goal-calculator", "inflation-calculator", "loan-calculator"],
    updated: "2026-11-01",
  },
  {
    slug: "savings-goal-calculator",
    category: "savings",
    name: "Savings Goal Calculator",
    metaTitle: "Savings Goal Calculator: How Much to Save Monthly",
    description:
      "Find out how much you need to save each month to reach a savings goal by a target date, including the interest your savings earn along the way.",
    intro:
      "Enter your goal, what you've already saved, your savings rate and a target date to see the monthly amount you need to put aside, how much you'll deposit in total and how much interest helps.",
    methodology:
      "Assumes monthly compounding at a constant rate and a deposit at the end of each month until the target month. Taxes on interest and changes in the rate are not included.",
    related: ["compound-interest-calculator", "inflation-calculator", "mortgage-calculator"],
    updated: "2026-11-01",
  },
  {
    slug: "inflation-calculator",
    category: "savings",
    name: "Inflation Calculator",
    metaTitle: "Inflation Calculator: Future Cost & Purchasing Power",
    description:
      "Estimate what today's prices will cost in the future and how much purchasing power your money loses, using an inflation rate you choose.",
    intro:
      "Enter an amount, the inflation rate you expect and a number of years to see what the same spending will cost in the future, and what your money will be worth in today's dollars.",
    methodology:
      "Applies one constant annual inflation rate that you choose: future cost = amount × (1 + rate)^years and purchasing power = amount ÷ (1 + rate)^years. It does not use historical CPI data.",
    related: ["compound-interest-calculator", "savings-goal-calculator", "loan-calculator"],
    updated: "2026-11-01",
  },
];

// --- Lookups -------------------------------------------------------------------------------

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function getTool(slug: string): Tool | undefined {
  return tools.find((t) => t.slug === slug);
}

/** Returns the tool only if it lives in the given category (guards against /wrong-cat/slug). */
export function getToolInCategory(category: string, slug: string): Tool | undefined {
  const tool = getTool(slug);
  return tool?.category === category ? tool : undefined;
}

export function getToolsByCategory(category: CategorySlug): Tool[] {
  return tools.filter((t) => t.category === category);
}

/** Categories that have at least one tool. Empty categories get no page or nav link. */
export function getActiveCategories(): Category[] {
  return categories.filter((c) => tools.some((t) => t.category === c.slug));
}

export function getRelatedTools(tool: Tool): Tool[] {
  return tool.related.map(getTool).filter((t): t is Tool => t !== undefined);
}

// --- Paths ---------------------------------------------------------------------------------

export function categoryPath(category: CategorySlug): string {
  return `/${category}`;
}

export function toolPath(tool: Pick<Tool, "category" | "slug">): string {
  return `/${tool.category}/${tool.slug}`;
}
