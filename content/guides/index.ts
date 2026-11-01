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
};
