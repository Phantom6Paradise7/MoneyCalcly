import type { StateGuide } from "@/content/paycheck";

// One guide per car loan state page: content/car-loan/<state>.mdx exporting description, intro and
// 5 faqs. The state page throws at build time if a state in lib/tools.ts carLoanStates has none.
export const carLoanGuides: Record<string, () => Promise<StateGuide>> = {
  california: () => import("./california.mdx") as Promise<StateGuide>,
  texas: () => import("./texas.mdx") as Promise<StateGuide>,
  florida: () => import("./florida.mdx") as Promise<StateGuide>,
  "new-york": () => import("./new-york.mdx") as Promise<StateGuide>,
  pennsylvania: () => import("./pennsylvania.mdx") as Promise<StateGuide>,
  illinois: () => import("./illinois.mdx") as Promise<StateGuide>,
  ohio: () => import("./ohio.mdx") as Promise<StateGuide>,
  georgia: () => import("./georgia.mdx") as Promise<StateGuide>,
};
