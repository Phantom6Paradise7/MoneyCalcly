import type { MDXContent } from "mdx/types";

export interface Faq {
  question: string;
  /** Plain text: shown on the page and used in FAQPage JSON-LD. */
  answer: string;
}

export interface Guide {
  default: MDXContent;
  faqs: Faq[];
}

// One guide per tool slug: content/guides/<slug>.mdx exporting `faqs`.
export const guides: Record<string, () => Promise<Guide>> = {
  "loan-calculator": () => import("./loan-calculator.mdx") as Promise<Guide>,
  "loan-payoff-calculator": () => import("./loan-payoff-calculator.mdx") as Promise<Guide>,
  "mortgage-calculator": () => import("./mortgage-calculator.mdx") as Promise<Guide>,
  "car-loan-calculator": () => import("./car-loan-calculator.mdx") as Promise<Guide>,
  "compound-interest-calculator": () =>
    import("./compound-interest-calculator.mdx") as Promise<Guide>,
  "savings-goal-calculator": () => import("./savings-goal-calculator.mdx") as Promise<Guide>,
  "inflation-calculator": () => import("./inflation-calculator.mdx") as Promise<Guide>,
  "salary-to-hourly-calculator": () =>
    import("./salary-to-hourly-calculator.mdx") as Promise<Guide>,
  "hourly-to-salary-calculator": () =>
    import("./hourly-to-salary-calculator.mdx") as Promise<Guide>,
  "overtime-calculator": () => import("./overtime-calculator.mdx") as Promise<Guide>,
  "raise-calculator": () => import("./raise-calculator.mdx") as Promise<Guide>,
  "credit-card-payoff-calculator": () =>
    import("./credit-card-payoff-calculator.mdx") as Promise<Guide>,
  "debt-snowball-calculator": () => import("./debt-snowball-calculator.mdx") as Promise<Guide>,
  "personal-loan-calculator": () => import("./personal-loan-calculator.mdx") as Promise<Guide>,
  "student-loan-calculator": () => import("./student-loan-calculator.mdx") as Promise<Guide>,
  "rent-vs-buy-calculator": () => import("./rent-vs-buy-calculator.mdx") as Promise<Guide>,
  "401k-calculator": () => import("./401k-calculator.mdx") as Promise<Guide>,
  "rrsp-calculator": () => import("./rrsp-calculator.mdx") as Promise<Guide>,
  "car-loan-calculator-canada": () => import("./car-loan-calculator-canada.mdx") as Promise<Guide>,
  "mortgage-calculator-uk": () => import("./mortgage-calculator-uk.mdx") as Promise<Guide>,
  "take-home-pay-calculator-uk": () =>
    import("./take-home-pay-calculator-uk.mdx") as Promise<Guide>,
  "paycheck-calculator": () => import("./paycheck-calculator.mdx") as Promise<Guide>,
  "first-time-buyer-mortgage-calculator-uk": () =>
    import("./first-time-buyer-mortgage-calculator-uk.mdx") as Promise<Guide>,
  "remortgage-calculator-uk": () => import("./remortgage-calculator-uk.mdx") as Promise<Guide>,
  "mortgage-overpayment-calculator-uk": () =>
    import("./mortgage-overpayment-calculator-uk.mdx") as Promise<Guide>,
  "mortgage-payoff-calculator": () => import("./mortgage-payoff-calculator.mdx") as Promise<Guide>,
};
