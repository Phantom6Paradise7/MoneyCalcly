import type { MDXContent } from "mdx/types";

// One entry per article in this folder (frontmatter is read by lib/articles.ts); a test keeps the
// list in step with the .mdx files.
export const articleContent: Record<string, () => Promise<{ default: MDXContent }>> = {
  "how-much-car-can-i-afford": () => import("./how-much-car-can-i-afford.mdx"),
  "debt-snowball-vs-avalanche": () => import("./debt-snowball-vs-avalanche.mdx"),
  "25-dollars-an-hour-after-taxes": () => import("./25-dollars-an-hour-after-taxes.mdx"),
};
