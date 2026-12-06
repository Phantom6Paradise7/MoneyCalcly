import type { MDXContent } from "mdx/types";

// One entry per article in this folder (frontmatter is read by lib/articles.ts); a test keeps the
// list in step with the .mdx files.
export const articleContent: Record<string, () => Promise<{ default: MDXContent }>> = {
  "credit-card-minimum-vs-fixed-payments": () =>
    import("./credit-card-minimum-vs-fixed-payments.mdx"),
  "how-to-pay-off-credit-card-debt": () => import("./how-to-pay-off-credit-card-debt.mdx"),
  "how-much-car-can-i-afford": () => import("./how-much-car-can-i-afford.mdx"),
  "debt-snowball-vs-avalanche": () => import("./debt-snowball-vs-avalanche.mdx"),
  "25-dollars-an-hour-after-taxes": () => import("./25-dollars-an-hour-after-taxes.mdx"),
  "how-much-interest-will-i-pay-on-a-mortgage": () =>
    import("./how-much-interest-will-i-pay-on-a-mortgage.mdx"),
  "how-to-pay-off-mortgage-early": () => import("./how-to-pay-off-mortgage-early.mdx"),
  "2027-tax-brackets": () => import("./2027-tax-brackets.mdx"),
  "2027-401k-ira-contribution-limits": () => import("./2027-401k-ira-contribution-limits.mdx"),
  "social-security-cola-2027": () => import("./social-security-cola-2027.mdx"),
};
