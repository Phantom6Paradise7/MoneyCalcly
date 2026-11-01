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
  /** <title> without the site name; with " | <site name>" it must stay ≤ 60 characters. */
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
    metaTitle: "Loan Calculator: Payment & Amortization",
    description:
      "Calculate your monthly loan payment, total interest and full amortization schedule. Free loan calculator for any amount, rate and term.",
    intro:
      "Enter a loan amount, interest rate and term to see your monthly payment, how much interest you'll pay in total, and how each payment splits between principal and interest over the life of the loan.",
    methodology:
      "Uses the standard amortization formula for fixed-rate loans with monthly payments and monthly compounding. Fees, insurance and taxes are not included.",
    related: ["personal-loan-calculator", "car-loan-calculator", "mortgage-calculator"],
    updated: "2026-11-01",
  },
  {
    slug: "mortgage-calculator",
    category: "mortgage",
    name: "Mortgage Calculator",
    metaTitle: "Mortgage Calculator with Taxes & PMI",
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
    metaTitle: "Car Loan Calculator with Tax & Trade-In",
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
    metaTitle: "Compound Interest Calculator & Chart",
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
    metaTitle: "Savings Goal Calculator: Monthly Savings",
    description:
      "Find out how much you need to save each month to reach a savings goal by a target date, including the interest your savings earn along the way.",
    intro:
      "Enter your goal, what you've already saved, your savings rate and a target date to see the monthly amount you need to put aside, how much you'll deposit in total and how much interest helps.",
    methodology:
      "Assumes monthly compounding at a constant rate and a deposit at the end of each month until the target month. Taxes on interest and changes in the rate are not included.",
    related: ["compound-interest-calculator", "inflation-calculator", "debt-snowball-calculator"],
    updated: "2026-11-01",
  },
  {
    slug: "inflation-calculator",
    category: "savings",
    name: "Inflation Calculator",
    metaTitle: "Inflation Calculator: Purchasing Power",
    description:
      "Estimate what today's prices will cost in the future and how much purchasing power your money loses, using an inflation rate you choose.",
    intro:
      "Enter an amount, the inflation rate you expect and a number of years to see what the same spending will cost in the future, and what your money will be worth in today's dollars.",
    methodology:
      "Applies one constant annual inflation rate that you choose: future cost = amount × (1 + rate)^years and purchasing power = amount ÷ (1 + rate)^years. It does not use historical CPI data.",
    related: ["compound-interest-calculator", "savings-goal-calculator", "raise-calculator"],
    updated: "2026-11-01",
  },
  {
    slug: "salary-to-hourly-calculator",
    category: "salary",
    name: "Salary to Hourly Calculator",
    metaTitle: "Salary to Hourly Wage Calculator",
    description:
      "Convert an annual salary to an hourly wage, plus daily, weekly, bi-weekly and monthly pay. Includes your hours, paid weeks and paid days off.",
    intro:
      "Enter your annual salary and your working schedule to see what you earn per hour, day, week, paycheck and month, and how much each hour you actually work is worth once paid time off is counted.",
    methodology:
      "Hourly rate = salary ÷ (hours per week × paid weeks per year). Paid days off are paid but not worked, so they raise the rate per hour actually worked. Monthly pay is yearly ÷ 12; bi-weekly is two working weeks. Amounts are before tax.",
    related: ["hourly-to-salary-calculator", "overtime-calculator", "raise-calculator"],
    updated: "2026-11-01",
  },
  {
    slug: "hourly-to-salary-calculator",
    category: "salary",
    name: "Hourly to Salary Calculator",
    metaTitle: "Hourly to Annual Salary Calculator",
    description:
      "Convert an hourly wage to annual salary and see daily, weekly, bi-weekly and monthly pay, plus what your paid time off is worth.",
    intro:
      "Enter your hourly wage and working schedule to see your yearly salary and pay for every period, along with the value of your paid days off and what you really earn per hour worked.",
    methodology:
      "Yearly pay = hourly wage × hours per week × paid weeks per year. Paid days off are included in pay and valued at your normal daily hours. Monthly pay is yearly ÷ 12; bi-weekly is two working weeks. Amounts are before tax.",
    related: ["salary-to-hourly-calculator", "overtime-calculator", "raise-calculator"],
    updated: "2026-11-01",
  },
  {
    slug: "overtime-calculator",
    category: "salary",
    name: "Overtime Calculator",
    metaTitle: "Overtime Pay Calculator: 1.5x & 2x",
    description:
      "Calculate overtime pay at time and a half or double time. See your overtime rate, regular pay, overtime pay and total pay for the period.",
    intro:
      "Enter your hourly rate, regular hours and overtime hours, and choose time and a half or double time to see your overtime rate, overtime pay and total pay before taxes.",
    methodology:
      "Overtime rate = hourly rate × multiplier (1.5 or 2). Total pay = regular hours × rate + overtime hours × overtime rate. Which hours count as overtime depends on the law where you work and your contract.",
    related: ["hourly-to-salary-calculator", "salary-to-hourly-calculator", "raise-calculator"],
    updated: "2026-11-01",
  },
  {
    slug: "raise-calculator",
    category: "salary",
    name: "Raise Calculator",
    metaTitle: "Raise Calculator: New Salary After Raise",
    description:
      "Work out your new salary after a raise by percentage or dollar amount, and see how much more you'll earn per year, month and paycheck.",
    intro:
      "Enter your current salary and your raise as a percentage or a dollar amount to see your new salary and the difference per year, per month and per bi-weekly paycheck.",
    methodology:
      "New salary = current salary + raise, where a percentage raise is salary × percent. Monthly figures are yearly ÷ 12 and bi-weekly figures are yearly ÷ 26. Amounts are before tax and deductions.",
    related: ["salary-to-hourly-calculator", "inflation-calculator", "savings-goal-calculator"],
    updated: "2026-11-01",
  },
  {
    slug: "credit-card-payoff-calculator",
    category: "debt",
    name: "Credit Card Payoff Calculator",
    metaTitle: "Credit Card Payoff Calculator",
    description:
      "See how long it will take to pay off a credit card and how much interest you'll pay, or find the monthly payment to be debt-free by a set date.",
    intro:
      "Enter your card balance and APR, then either a fixed monthly payment to see when you'll be debt-free, or a number of months to see the payment you need. If a payment can't keep up with the interest, the calculator tells you.",
    methodology:
      "Interest is the APR ÷ 12 charged on the remaining balance each month, rounded to the cent, with no new purchases. Card issuers usually charge interest on the average daily balance, so real statements can differ slightly.",
    related: ["debt-snowball-calculator", "personal-loan-calculator", "loan-calculator"],
    updated: "2026-11-01",
  },
  {
    slug: "debt-snowball-calculator",
    category: "debt",
    name: "Debt Snowball vs Avalanche Calculator",
    metaTitle: "Debt Snowball vs Avalanche Calculator",
    description:
      "Compare the debt snowball and debt avalanche methods for your own debts: payoff date, total interest, interest saved and the order each debt is paid off.",
    intro:
      "List your debts with their balances, APRs and minimum payments, add any extra you can pay each month, and compare paying the smallest balance first (snowball) with paying the highest rate first (avalanche).",
    methodology:
      "Each month every debt is charged APR ÷ 12 interest, all minimums are paid, and the extra plus any freed-up minimums goes to the target debt. The total monthly payment stays the same until every debt is paid. Amounts are rounded to the cent.",
    related: [
      "credit-card-payoff-calculator",
      "personal-loan-calculator",
      "savings-goal-calculator",
    ],
    updated: "2026-11-01",
  },
  {
    slug: "personal-loan-calculator",
    category: "loans",
    name: "Personal Loan Calculator",
    metaTitle: "Personal Loan Calculator with Fee & APR",
    description:
      "Calculate a personal loan's monthly payment, total interest and true APR including an origination fee, so you can compare offers fairly.",
    intro:
      "Enter the loan amount, interest rate, term and any origination fee to see your monthly payment, how much you actually receive, the APR including the fee and the total cost of borrowing.",
    methodology:
      "The payment uses the standard fixed-rate amortization formula. The fee is assumed to be deducted from the loan, so the APR is the rate at which your payments equal the amount you actually receive.",
    related: ["loan-calculator", "credit-card-payoff-calculator", "debt-snowball-calculator"],
    updated: "2026-11-01",
  },
  {
    slug: "student-loan-calculator",
    category: "loans",
    name: "Student Loan Calculator",
    metaTitle: "Student Loan Calculator: Extra Payments",
    description:
      "Estimate your student loan payment on a 10, 20 or 25-year term and see how many months and how much interest you save by paying extra each month.",
    intro:
      "Enter your student loan balance, interest rate and repayment term to see the standard monthly payment, then add an extra monthly amount to see how much sooner you'd be debt-free and how much interest you'd save.",
    methodology:
      "Uses fixed monthly payments on a fixed-rate loan with interest at the rate ÷ 12 each month, rounded to the cent. Federal student loans accrue interest daily and offer other repayment plans, so actual figures can differ slightly.",
    related: ["loan-calculator", "personal-loan-calculator", "debt-snowball-calculator"],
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
