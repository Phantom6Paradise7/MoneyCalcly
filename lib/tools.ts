// Tool + category registry: single source of truth (CLAUDE.md rule 1).
// Navigation, home, category pages, static params and sitemap read from here; related links
// live in lib/related.ts.

// The .ts extension lets scripts/indexnow.mjs load this file directly with Node.
import { RELATED } from "./related.ts";

export type CategorySlug = "loans" | "mortgage" | "salary" | "savings" | "debt";

export type Country = "US" | "UK" | "CA";

export interface Category {
  slug: CategorySlug;
  name: string;
  /** Singular label for running text, e.g. "View all 5 loan calculators". */
  label: string;
  /** H1 and page title, e.g. "Loan Calculators". */
  title: string;
  description: string;
}

export interface Tool {
  slug: string;
  category: CategorySlug;
  /** Card title and default page heading, e.g. "Loan Calculator". */
  name: string;
  /** Page heading when the card title omits context such as the country. */
  heading?: string;
  /** <title> without the site name; with " | <site name>" it must stay ≤ 60 characters. */
  metaTitle: string;
  /** Use the supplied title verbatim instead of applying the root site template. */
  absoluteMetaTitle?: boolean;
  /** One-line blurb for compact cards (home page), ≤ 50 characters. */
  short: string;
  /** Extra search terms for the home page search box (lowercase). */
  keywords: string[];
  /** Meta description and card blurb; ~140-160 characters. */
  description: string;
  /** One-paragraph intro shown under the H1. */
  intro: string;
  /** "How we calculate" note shown beside the guide: formula used and its assumptions. */
  methodology: string;
  /** Set only for country-specific tools. */
  country?: Country;
  /** ISO date of the last meaningful content/formula change (sitemap lastModified). */
  updated: string;
}

export const categories: readonly Category[] = [
  {
    slug: "loans",
    label: "loan",
    name: "Loans",
    title: "Loan Calculators",
    description: "Monthly payments, total interest and payoff schedules for any loan.",
  },
  {
    slug: "mortgage",
    label: "mortgage",
    name: "Mortgage",
    title: "Mortgage Calculators",
    description: "Home loan payments, affordability and rent-vs-buy comparisons.",
  },
  {
    slug: "salary",
    label: "salary",
    name: "Salary",
    title: "Salary Calculators",
    description:
      "Compare hourly wages and annual salary, calculate overtime or a raise, and estimate take-home pay after taxes and payroll deductions.",
  },
  {
    slug: "savings",
    label: "savings",
    name: "Savings",
    title: "Savings Calculators",
    description: "Compound interest, savings goals, inflation and retirement accounts.",
  },
  {
    slug: "debt",
    label: "debt",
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
    short: "Monthly payment and total interest for any loan",
    keywords: ["loan payment", "amortization", "loan calc", "interest", "emi"],
    metaTitle: "Loan Payment Calculator & Amortization",
    description:
      "Calculate your monthly loan payment, total interest and full amortization schedule. Free loan calculator for any amount, rate and term.",
    intro:
      "Enter a loan amount, interest rate and term to see your monthly payment, how much interest you'll pay in total, and how each payment splits between principal and interest over the life of the loan.",
    methodology:
      "Uses the standard amortization formula for fixed-rate loans with monthly payments and monthly compounding. Fees, insurance and taxes are not included.",
    updated: "2026-12-06",
  },
  {
    slug: "loan-payoff-calculator",
    category: "loans",
    name: "Loan Payoff Calculator",
    short: "Compare regular and early payoff for a loan",
    keywords: [
      "early loan payoff",
      "auto loan payoff",
      "extra principal",
      "lump sum",
      "payoff date",
    ],
    metaTitle: "Loan Payoff Calculator – Extra Payments & Interest Savings",
    absoluteMetaTitle: true,
    description:
      "Compare scheduled and early loan payoff dates, interest savings and monthly schedules with extra principal. Model personal and auto loans.",
    intro:
      "Enter your remaining balance and interest rate, then add an extra monthly or one-time principal payment. Compare payoff timing, interest, and both schedules for an existing fixed-rate loan.",
    methodology:
      "Estimates interest each month on the opening balance at the contract rate divided by 12. The lump sum reduces principal before the first modeled month. A one-time fee reduces net savings.",
    updated: "2026-12-06",
  },
  {
    slug: "mortgage-calculator",
    category: "mortgage",
    name: "Mortgage Calculator",
    short: "Monthly payment with tax, insurance and PMI",
    keywords: ["home loan", "house", "piti", "pmi", "mortgage payment"],
    metaTitle: "Mortgage Calculator with Taxes & PMI",
    description:
      "Estimate your monthly home loan payment, including property tax, homeowners insurance, PMI and HOA dues. Compare costs and see the amortization schedule.",
    intro:
      "Enter the home price, your down payment and the interest rate to see your full monthly housing payment: principal and interest plus property tax, insurance, PMI and HOA dues, with a year-by-year amortization schedule.",
    methodology:
      "Principal and interest use the standard fixed-rate amortization formula with monthly compounding. Yearly tax, insurance, PMI and HOA amounts are divided by 12. The PMI end date assumes automatic cancellation at 78% of the original home price. Closing costs are not included.",
    updated: "2026-12-06",
  },
  {
    slug: "car-loan-calculator",
    category: "loans",
    name: "Car Loan Calculator",
    short: "Car payment with sales tax and trade-in",
    keywords: ["auto loan", "car loan interest", "vehicle", "car finance", "trade-in"],
    metaTitle: "Car Loan Calculator with Tax & Trade-In",
    description:
      "Calculate monthly car payments and total loan interest. Compare down payments, sales tax, trade-in value and the full amortization schedule.",
    intro:
      "Enter the vehicle price, your down payment, trade-in value, sales tax and APR to see your monthly car payment, how much you'll finance, the total interest and what the car really costs you over the loan.",
    methodology:
      "Amount financed = price + sales tax − down payment − trade-in. The payment uses the standard fixed-rate amortization formula with monthly compounding. Registration, title, dealer fees and add-ons are not included.",
    updated: "2026-12-06",
  },
  {
    slug: "compound-interest-calculator",
    category: "savings",
    name: "Compound Interest Calculator",
    short: "See how savings grow with compound interest",
    keywords: ["investment growth", "interest on interest", "apy"],
    metaTitle: "Compound Interest Calculator & Chart",
    description:
      "See how savings grow with compound interest and monthly contributions. Compare yearly, monthly and daily compounding with a year-by-year chart.",
    intro:
      "Enter a starting amount, a monthly contribution, an interest rate and a number of years to see your final balance, how much of it is interest, and how your money grows year by year.",
    methodology:
      "Interest compounds at the chosen frequency, converted to an equivalent monthly rate. Contributions are added at the end of each month. The rate is assumed constant; taxes, fees and inflation are not included.",
    updated: "2026-11-01",
  },
  {
    slug: "savings-goal-calculator",
    category: "savings",
    name: "Savings Goal Calculator",
    short: "How much to save each month to reach a goal",
    keywords: ["save money", "target", "monthly saving"],
    metaTitle: "Savings Goal Calculator: Monthly Savings",
    description:
      "Find out how much you need to save each month to reach a savings goal by a target date, including the interest your savings earn along the way.",
    intro:
      "Enter your goal, what you've already saved, your savings rate and a target date to see the monthly amount you need to put aside, how much you'll deposit in total and how much interest helps.",
    methodology:
      "Assumes monthly compounding at a constant rate and a deposit at the end of each month until the target month. Taxes on interest and changes in the rate are not included.",
    updated: "2026-11-01",
  },
  {
    slug: "inflation-calculator",
    category: "savings",
    name: "Inflation Calculator",
    short: "What today's money is worth in the future",
    keywords: ["purchasing power", "cpi", "prices", "inflation rate today", "current inflation"],
    metaTitle: "Inflation Rate Today & Calculator",
    description:
      "See the latest official inflation rate for the US, UK and Canada, then estimate future prices and how much purchasing power your money loses.",
    intro:
      "Check today's official inflation rate, then enter an amount, the rate you expect and a number of years to see what the same spending will cost in the future, and what your money will be worth in today's dollars.",
    methodology:
      "Applies one constant annual inflation rate: future cost = amount × (1 + rate)^years and purchasing power = amount ÷ (1 + rate)^years. The rate starts at the latest US CPI inflation from the BLS; latest rates come from the BLS, ONS and Statistics Canada releases.",
    updated: "2026-12-05",
  },
  {
    slug: "salary-to-hourly-calculator",
    category: "salary",
    name: "Salary to Hourly Calculator",
    short: "Turn an annual salary into an hourly wage",
    keywords: ["hourly rate", "wage", "pay per hour"],
    metaTitle: "Salary to Hourly Calculator: Gross Pay",
    description:
      "Divide your annual salary by your paid hours to find your gross hourly rate. Compare daily, weekly and monthly pay and account for paid time off.",
    intro:
      "Enter your annual salary and your working schedule to see what you earn per hour, day, week, paycheck and month, and how much each hour you actually work is worth once paid time off is counted.",
    methodology:
      "Hourly rate = salary ÷ (hours per week × paid weeks per year). Paid days off are paid but not worked, so they raise the rate per hour actually worked. Monthly pay is yearly ÷ 12; bi-weekly is two working weeks. Amounts are before tax.",
    updated: "2026-12-05",
  },
  {
    slug: "hourly-to-salary-calculator",
    category: "salary",
    name: "Hourly to Salary Calculator",
    short: "Turn an hourly wage into a yearly salary",
    keywords: ["annual pay", "yearly income", "wage"],
    metaTitle: "Hourly to Salary Calculator: Annual Pay",
    description:
      "Estimate annual gross pay from your hourly wage, weekly hours and paid weeks. See how unpaid time off changes your yearly income.",
    intro:
      "Enter your hourly wage and working schedule to see your yearly salary and pay for every period, along with the value of your paid days off and what you really earn per hour worked.",
    methodology:
      "Yearly pay = hourly wage × hours per week × paid weeks per year. Paid days off are included in pay and valued at your normal daily hours. Monthly pay is yearly ÷ 12; bi-weekly is two working weeks. Amounts are before tax.",
    updated: "2026-12-05",
  },
  {
    slug: "overtime-calculator",
    category: "salary",
    name: "Overtime Calculator",
    short: "Overtime pay at time and a half or double",
    keywords: ["time and a half", "double time", "extra hours"],
    metaTitle: "Overtime Pay Calculator: 1.5x & 2x",
    description:
      "Calculate overtime pay at time and a half or double time. See your overtime rate, regular pay, overtime pay and total pay for the period.",
    intro:
      "Enter your hourly rate, regular hours and overtime hours, and choose time and a half or double time to see your overtime rate, overtime pay and total pay before taxes.",
    methodology:
      "Overtime rate = hourly rate × multiplier (1.5 or 2). Total pay = regular hours × rate + overtime hours × overtime rate. Which hours count as overtime depends on the law where you work and your contract.",
    updated: "2026-11-01",
  },
  {
    slug: "raise-calculator",
    category: "salary",
    name: "Raise Calculator",
    short: "Your new salary after a percentage raise",
    keywords: ["pay rise", "salary increase", "promotion"],
    metaTitle: "Raise Calculator: New Salary After Raise",
    description:
      "Work out your new salary after a raise by percentage or dollar amount, and see how much more you'll earn per year, month and paycheck.",
    intro:
      "Enter your current salary and your raise as a percentage or a dollar amount to see your new salary and the difference per year, per month and per bi-weekly paycheck.",
    methodology:
      "New salary = current salary + raise, where a percentage raise is salary × percent. Monthly figures are yearly ÷ 12 and bi-weekly figures are yearly ÷ 26. Amounts are before tax and deductions.",
    updated: "2026-11-01",
  },
  {
    slug: "credit-card-payoff-calculator",
    category: "debt",
    name: "Credit Card Payoff Calculator",
    short: "How long to pay off a credit card",
    keywords: ["credit card debt", "minimum payment", "apr"],
    metaTitle: "Credit Card Payoff Calculator & Schedule",
    description:
      "Compare fixed and extra credit card payments, estimate interest and payoff time, or calculate a target payment. Download the monthly schedule as a CSV.",
    intro:
      "Enter your card balance and APR, then either a fixed monthly payment to see when you'll be debt-free, or a number of months to see the payment you need. If a payment can't keep up with the interest, the calculator tells you.",
    methodology:
      "Each month, the estimate charges one-twelfth of the annual rate on the remaining balance, rounded to the cent. It assumes a fixed APR and no new purchases or fees. Issuers may calculate interest daily.",
    updated: "2026-12-06",
  },
  {
    slug: "debt-snowball-calculator",
    category: "debt",
    name: "Debt Snowball vs Avalanche Calculator",
    short: "Compare payoff plans for multiple cards and debts",
    keywords: ["avalanche", "multiple credit cards", "pay off debt", "debt payoff plan"],
    metaTitle: "Debt Snowball vs Avalanche Calculator",
    description:
      "Compare snowball and avalanche payoff for multiple credit cards or debts. See the debt-free date, total interest, and order each account is paid off.",
    intro:
      "List your debts with their balances, APRs and minimum payments, add any extra you can pay each month, and compare paying the smallest balance first (snowball) with paying the highest rate first (avalanche).",
    methodology:
      "Each month every debt is charged APR ÷ 12 interest, all minimums are paid, and the extra plus any freed-up minimums goes to the target debt. The total monthly payment stays the same until every debt is paid. Amounts are rounded to the cent.",
    updated: "2026-12-06",
  },
  {
    slug: "personal-loan-calculator",
    category: "loans",
    name: "Personal Loan Calculator",
    short: "Personal loan payment and true APR with fees",
    keywords: ["origination fee", "apr", "unsecured loan"],
    metaTitle: "Personal Loan Calculator with Fee & APR",
    description:
      "Calculate a personal loan's monthly payment, total interest and true APR including an origination fee, so you can compare offers fairly.",
    intro:
      "Enter the loan amount, interest rate, term and any origination fee to see your monthly payment, how much you actually receive, the APR including the fee and the total cost of borrowing.",
    methodology:
      "The payment uses the standard fixed-rate amortization formula. The fee is assumed to be deducted from the loan, so the APR is the rate at which your payments equal the amount you actually receive.",
    updated: "2026-11-01",
  },
  {
    slug: "student-loan-calculator",
    category: "loans",
    name: "Student Loan Calculator",
    short: "Student loan payment and payoff with extra",
    keywords: ["college loan", "education loan", "pay off early"],
    metaTitle: "Student Loan Calculator: Extra Payments",
    description:
      "Estimate your student loan payment on a 10, 20 or 25-year term and see how many months and how much interest you save by paying extra each month.",
    intro:
      "Enter your student loan balance, interest rate and repayment term to see the standard monthly payment, then add an extra monthly amount to see how much sooner you'd be debt-free and how much interest you'd save.",
    methodology:
      "Uses fixed monthly payments on a fixed-rate loan with interest at the rate ÷ 12 each month, rounded to the cent. Federal student loans accrue interest daily and offer other repayment plans, so actual figures can differ slightly.",
    updated: "2026-11-01",
  },
  {
    slug: "rent-vs-buy-calculator",
    category: "mortgage",
    name: "Rent vs Buy Calculator",
    short: "Is renting or buying cheaper for you?",
    keywords: ["buy a house", "renting", "home ownership"],
    metaTitle: "Rent vs Buy Calculator: Which Is Cheaper?",
    description:
      "Compare renting and buying a home over the years you plan to stay: net worth each year, the break-even year and which option leaves you better off.",
    intro:
      "Enter your rent, the home you're considering and how long you'll stay. The calculator compares your net worth if you buy with your net worth if you rent and invest the difference, year by year, to show which comes out ahead and when.",
    methodology:
      "Buying: down payment and closing costs upfront, then mortgage, property tax and upkeep; net worth is the home's value after selling costs minus the loan balance. Renting: the upfront cash is invested, and each month whoever pays less invests the difference at your chosen return. Taxes on gains and mortgage interest deductions are not included.",
    updated: "2026-11-01",
  },
  {
    slug: "401k-calculator",
    category: "savings",
    name: "401(k) Calculator",
    short: "Project your 401(k) balance at retirement",
    keywords: ["retirement", "employer match", "401k"],
    metaTitle: "401(k) Calculator with Employer Match",
    description:
      "Project your 401(k) balance at retirement with your contributions, employer match, salary growth and investment returns, using the 2026 IRS limits.",
    intro:
      "Enter your age, salary, contribution rate and employer match to see how much your 401(k) could be worth at retirement, how much of it comes from you, your employer and investment growth, and whether you're above the IRS limit.",
    methodology:
      "Contributions are invested monthly and grow at your expected return. Your contribution is capped at the 2026 IRS limit for your age ($24,500, plus catch-up from 50; source: IRS, checked November 1, 2026), and the limit is not projected to rise. The match is applied to what you contribute. Taxes, fees and inflation are not included.",
    country: "US",
    updated: "2026-11-01",
  },
  {
    slug: "rrsp-calculator",
    category: "savings",
    name: "RRSP Calculator",
    short: "Project your RRSP and contribution room",
    keywords: ["retirement", "canada", "rrsp room"],
    metaTitle: "RRSP Calculator: Growth & Tax Refund",
    description:
      "Estimate how much your RRSP could grow, the tax refund from each year's contribution and whether you're within your contribution limit for 2026.",
    intro:
      "Enter your current RRSP balance, yearly contribution, expected return and marginal tax rate to see your future RRSP value, your estimated yearly tax refund and your contribution room based on last year's earned income.",
    methodology:
      "Contributions are added at the end of each year and the balance grows at your chosen return. The refund estimate is the contribution × your marginal tax rate. Room is 18% of last year's earned income up to the 2026 limit of $33,810 (CRA, checked November 1, 2026) plus any unused room.",
    country: "CA",
    updated: "2026-11-01",
  },
  {
    slug: "car-loan-calculator-canada",
    category: "loans",
    name: "Car Loan Calculator (Canada)",
    short: "Car payment with GST/HST/PST by province",
    keywords: ["auto loan canada", "hst", "bi-weekly"],
    metaTitle: "Car Loan Calculator Canada (GST/HST/PST)",
    description:
      "Calculate your monthly and bi-weekly car payment in Canada, including GST/HST and provincial sales tax for your province, down payment and trade-in.",
    intro:
      "Enter the vehicle price, your down payment and trade-in, your province and the loan rate and term to see your monthly and bi-weekly payments, the sales tax you'll pay and the total interest.",
    methodology:
      "Sales tax is charged on the price minus the trade-in using GST/HST rates from the CRA and provincial rates checked November 1, 2026. The payment uses the standard fixed-rate formula; bi-weekly payments use 26 payments a year at the annual rate ÷ 26.",
    country: "CA",
    updated: "2026-11-01",
  },
  {
    slug: "mortgage-payoff-calculator",
    category: "mortgage",
    name: "Mortgage Early Payoff Calculator",
    short: "Pay off your mortgage early with extra payments",
    keywords: [
      "home loan payoff calculator",
      "pay off mortgage early",
      "extra payments",
      "payoff date",
      "when will my mortgage be paid off",
      "lump sum",
      "how much extra",
    ],
    metaTitle: "Mortgage Payoff Calculator: Extra Payment",
    description:
      "See how extra principal or a lump sum changes your fixed-rate mortgage payoff date. Compare interest savings and download a monthly amortization schedule.",
    intro:
      "Enter your loan balance, rate and years left, then an extra monthly payment or a one-time payment to see your new payoff date and the interest you'd save. Or pick a target, like 15 years, to see how much extra you'd need to pay each month.",
    methodology:
      "Your regular principal and interest payment comes from the standard fixed-rate formula and stays the same; extra payments go to the principal, so the loan ends sooner. Interest is charged monthly on the remaining balance at your rate, assumed fixed. The target mode finds the payment that clears the balance in the time you choose.",
    updated: "2026-12-06",
  },
  {
    slug: "mortgage-calculator-uk",
    category: "mortgage",
    name: "UK Mortgage Calculator",
    short: "UK repayments, LTV and Stamp Duty",
    keywords: [
      "stamp duty",
      "ltv",
      "uk home loan",
      "how much will my mortgage cost",
      "mortgage payments",
    ],
    metaTitle: "How Much Will My Mortgage Cost? (UK)",
    description:
      "How much will my mortgage cost? Work out UK monthly repayments, total interest and LTV, with payments for £30k to £300k and a Stamp Duty estimate.",
    intro:
      "A simple mortgage calculator for the UK: enter the property price, your deposit, the interest rate and the term to see your monthly payment, total interest and loan-to-value. It works as a mortgage loan calculator for repayment and interest-only deals, with an optional Stamp Duty estimate for England and Northern Ireland.",
    methodology:
      "Repayment mortgages use the standard fixed-rate formula with monthly payments; interest-only payments are the loan × rate ÷ 12. Stamp Duty uses the 2026/27 residential rates from gov.uk (checked 1 November 2026) for a main home, without surcharges.",
    country: "UK",
    updated: "2026-11-03",
  },
  {
    slug: "first-time-buyer-mortgage-calculator-uk",
    category: "mortgage",
    name: "First-Time Buyer Mortgage Calculator (UK)",
    short: "Payment, deposit and Stamp Duty relief",
    keywords: [
      "first time buyer",
      "ftb",
      "how much can i borrow",
      "deposit",
      "stamp duty relief",
      "uk mortgage",
    ],
    metaTitle: "First-Time Buyer Mortgage Calculator UK",
    description:
      "For UK first-time buyers: monthly payment, LTV, deposits for 5%, 10% and 15%, a rough borrowing estimate and Stamp Duty with first-time buyer relief.",
    intro:
      "Enter the price of the home, your deposit, your income (and a second applicant's) and an example rate to see your monthly payment, loan-to-value, the deposit you'd need at 5%, 10% and 15%, a rough idea of what lenders may offer and the Stamp Duty you'd pay with first-time buyer relief.",
    methodology:
      "Payments use the standard repayment mortgage formula with monthly payments. The borrowing estimate is an assumption of 4 to 4.5 times total income; real lenders vary and assess spending too. Stamp Duty uses the 2026/27 rates and first-time buyer relief for England and Northern Ireland from gov.uk (checked 1 November 2026).",
    country: "UK",
    updated: "2026-11-03",
  },
  {
    slug: "remortgage-calculator-uk",
    category: "mortgage",
    name: "Remortgage Calculator (UK)",
    short: "Is switching deals worth the fees?",
    keywords: [
      "remortgage",
      "switch mortgage",
      "product transfer",
      "early repayment charge",
      "erc",
    ],
    metaTitle: "Remortgage Calculator UK: Is It Worth It?",
    description:
      "Compare your UK mortgage payment now with a new deal, including fees and early repayment charges, to see your monthly saving and break-even month.",
    intro:
      "Enter your balance, current rate and years left, then the new rate, term, deal length and fees to see your payment now and after remortgaging, what you'd save over the deal and the month the savings cover the costs.",
    methodology:
      "Both payments use the standard repayment mortgage formula with monthly payments. The saving over the deal is the interest saved during the deal minus fees and any early repayment charge, which keeps a longer new term from looking like a saving. Fees are assumed to be paid upfront.",
    country: "UK",
    updated: "2026-11-04",
  },
  {
    slug: "mortgage-overpayment-calculator-uk",
    category: "mortgage",
    name: "Mortgage Overpayment Calculator (UK)",
    short: "Interest and time saved by overpaying",
    keywords: ["overpay", "overpayment", "lump sum", "pay off mortgage early", "extra payment"],
    metaTitle: "Mortgage Overpayment Calculator UK",
    description:
      "See how much interest and time you'd save by overpaying your UK mortgage each month or with a lump sum, with your new mortgage-free date.",
    intro:
      "Enter your mortgage balance, rate and years left, then a regular monthly overpayment, a one-off lump sum or both, to see your new end date, the months and interest you'd save and how your balance falls year by year.",
    methodology:
      "Your normal monthly payment comes from the standard repayment formula and stays the same; overpayments reduce the balance, so the term shortens. Interest is charged monthly on the balance at your rate, assumed fixed. A lump sum is applied before the next payment.",
    country: "UK",
    updated: "2026-11-04",
  },
  {
    slug: "take-home-pay-calculator-uk",
    category: "salary",
    name: "UK Take-Home Pay Calculator",
    short: "UK salary after tax, NI and pension",
    keywords: ["net pay", "income tax", "national insurance", "paye"],
    metaTitle: "UK Take-Home Pay Calculator 2026/27",
    description:
      "Calculate your UK take-home pay after Income Tax, National Insurance, pension and student loan, with yearly, monthly and weekly figures for 2026/27.",
    intro:
      "Enter your salary or hourly rate, where you pay tax, your pension contribution, student loan plan and tax code to see your take-home pay and every deduction by year, month and week.",
    methodology:
      "Uses the 2026/27 Income Tax bands for England, Wales and Northern Ireland or Scotland, employee National Insurance and student loan thresholds from gov.uk (checked 1 November 2026). Pension is deducted before tax (net pay arrangement). Figures are yearly; payroll works per pay period, so payslips can differ slightly.",
    country: "UK",
    updated: "2026-11-01",
  },
  {
    slug: "paycheck-calculator",
    category: "salary",
    name: "Paycheck Calculator",
    heading: "U.S. Paycheck Calculator",
    short: "US take-home pay per paycheck after tax",
    keywords: [
      "take home pay",
      "net pay",
      "salary after tax",
      "us tax",
      "federal income tax",
      "w-4",
      "withholding",
    ],
    metaTitle: "U.S. Paycheck Calculator 2026 After Tax",
    description:
      "Estimate 2026 U.S. take-home pay after federal income tax, Social Security, Medicare and pre-tax deductions. Add taxes for one of eight supported states.",
    intro:
      "Estimate 2026 take-home pay from a regular U.S. employee paycheck. Enter gross pay, pay frequency, filing status and pre-tax deductions. Choose a supported state to include state taxes or use the federal-only estimate.",
    methodology:
      "Estimates federal withholding for steady wages using 2026 IRS brackets and the standard deduction. It calculates employee Social Security and Medicare separately, then divides annual totals by the number of paychecks. Form W-4 adjustments can change actual withholding.",
    country: "US",
    updated: "2026-12-05",
  },
];

/**
 * US states with their own paycheck page at /salary/paycheck-calculator/<slug>. Tax data lives in
 * lib/data/us-states/<slug>.ts (a test keeps the two lists identical). Kept here as plain data so
 * the sitemap and scripts/indexnow.mjs can read it without importing the tax tables.
 */
export const paycheckStates = [
  { slug: "california", name: "California", updated: "2026-11-02" },
  { slug: "texas", name: "Texas", updated: "2026-12-05" },
  { slug: "florida", name: "Florida", updated: "2026-12-05" },
  { slug: "new-york", name: "New York", updated: "2026-11-02" },
  { slug: "pennsylvania", name: "Pennsylvania", updated: "2026-11-02" },
  { slug: "illinois", name: "Illinois", updated: "2026-11-02" },
  { slug: "ohio", name: "Ohio", updated: "2026-11-02" },
  { slug: "georgia", name: "Georgia", updated: "2026-11-02" },
] as const;

export type PaycheckState = (typeof paycheckStates)[number];

/** Tools shown first for each category on the home page (up to 3; the rest are on the category page). */
export const HOME_FEATURED: Record<CategorySlug, string[]> = {
  loans: ["loan-calculator", "car-loan-calculator", "personal-loan-calculator"],
  mortgage: ["mortgage-calculator", "mortgage-payoff-calculator", "mortgage-calculator-uk"],
  salary: ["paycheck-calculator", "salary-to-hourly-calculator", "hourly-to-salary-calculator"],
  savings: ["compound-interest-calculator", "401k-calculator", "savings-goal-calculator"],
  debt: ["credit-card-payoff-calculator", "debt-snowball-calculator"],
};

/** Footer "Popular calculators", in order. */
export const POPULAR_TOOLS = [
  "loan-calculator",
  "mortgage-calculator",
  "paycheck-calculator",
  "take-home-pay-calculator-uk",
  "car-loan-calculator",
  "compound-interest-calculator",
];

export const PAYCHECK_TOOL = "paycheck-calculator";

/**
 * US states with their own car loan page at /loans/car-loan-calculator/<slug>, each with three
 * states whose vehicle tax rules are most alike. Rules live in lib/data/us-states/<slug>.ts.
 */
export const carLoanStates = [
  {
    slug: "california",
    name: "California",
    updated: "2026-11-03",
    similar: ["new-york", "illinois", "ohio"],
  },
  {
    slug: "texas",
    name: "Texas",
    updated: "2026-11-03",
    similar: ["georgia", "pennsylvania", "florida"],
  },
  {
    slug: "florida",
    name: "Florida",
    updated: "2026-11-03",
    similar: ["ohio", "texas", "georgia"],
  },
  {
    slug: "new-york",
    name: "New York",
    updated: "2026-11-03",
    similar: ["california", "illinois", "ohio"],
  },
  {
    slug: "pennsylvania",
    name: "Pennsylvania",
    updated: "2026-11-03",
    similar: ["texas", "ohio", "illinois"],
  },
  {
    slug: "illinois",
    name: "Illinois",
    updated: "2026-11-03",
    similar: ["new-york", "ohio", "california"],
  },
  {
    slug: "ohio",
    name: "Ohio",
    updated: "2026-11-03",
    similar: ["pennsylvania", "illinois", "florida"],
  },
  {
    slug: "georgia",
    name: "Georgia",
    updated: "2026-11-03",
    similar: ["texas", "florida", "pennsylvania"],
  },
] as const;

export const CAR_LOAN_TOOL = "car-loan-calculator";

/** Tools with per-state pages, and their states. */
export const STATE_PAGE_TOOLS: Record<
  string,
  readonly { slug: string; name: string; updated: string }[]
> = {
  [PAYCHECK_TOOL]: paycheckStates,
  [CAR_LOAN_TOOL]: carLoanStates,
};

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

/** The tool's related calculators from lib/related.ts: same category first, 6 in all. */
export function getRelatedTools(tool: Pick<Tool, "slug">): Tool[] {
  const links = RELATED[tool.slug];
  if (!links) return [];
  return [...links.sameCategory, ...links.otherCategories]
    .map(getTool)
    .filter((t): t is Tool => t !== undefined);
}

// --- Paths ---------------------------------------------------------------------------------

export function categoryPath(category: CategorySlug): string {
  return `/${category}`;
}

export function toolPath(tool: Pick<Tool, "category" | "slug">): string {
  return `/${tool.category}/${tool.slug}`;
}

export function paycheckStatePath(stateSlug: string): string {
  return `/salary/${PAYCHECK_TOOL}/${stateSlug}`;
}

export function carLoanStatePath(stateSlug: string): string {
  return `/loans/${CAR_LOAN_TOOL}/${stateSlug}`;
}

/** Path of a state page of a tool, e.g. /loans/car-loan-calculator/texas. */
export function statePagePath(toolSlug: string, stateSlug: string): string {
  const tool = getTool(toolSlug);
  if (!tool) throw new Error(`Unknown tool ${toolSlug}`);
  return `${toolPath(tool)}/${stateSlug}`;
}

export interface StatePage {
  toolSlug: string;
  stateSlug: string;
  /** e.g. "Texas Car Loan Calculator". */
  name: string;
  path: string;
  updated: string;
}

/** Every state page of every tool (sitemap, IndexNow, search). */
export function allStatePages(): StatePage[] {
  return Object.entries(STATE_PAGE_TOOLS).flatMap(([toolSlug, states]) =>
    states.map((s) => ({
      toolSlug,
      stateSlug: s.slug,
      name: `${s.name} ${getTool(toolSlug)!.name}`,
      path: statePagePath(toolSlug, s.slug),
      updated: s.updated,
    })),
  );
}

export function getPaycheckState(slug: string): PaycheckState | undefined {
  return paycheckStates.find((s) => s.slug === slug);
}
