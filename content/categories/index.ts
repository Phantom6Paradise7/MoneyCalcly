import type { Guide } from "@/content/guides";
import type { CategorySlug } from "@/lib/tools";

// One section per category page: content/categories/<slug>.mdx exporting 3-4 `faqs`.
export const categoryGuides: Record<CategorySlug, () => Promise<Guide>> = {
  loans: () => import("./loans.mdx") as Promise<Guide>,
  mortgage: () => import("./mortgage.mdx") as Promise<Guide>,
  salary: () => import("./salary.mdx") as Promise<Guide>,
  savings: () => import("./savings.mdx") as Promise<Guide>,
  debt: () => import("./debt.mdx") as Promise<Guide>,
};
