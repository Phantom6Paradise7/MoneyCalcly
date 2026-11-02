import type { MDXContent } from "mdx/types";
import type { Faq } from "@/content/guides";

export interface StateGuide {
  default: MDXContent;
  /** Exactly 5 plain-text Q&As: shown on the page and used in FAQPage JSON-LD. */
  faqs: Faq[];
  /** One paragraph under the H1. */
  intro: string;
  /** Meta description, 110-155 characters. */
  description: string;
}

// One guide per paycheck state: content/paycheck/<state>.mdx. The state page throws at build time
// if a state in lib/tools.ts paycheckStates has no guide here.
export const stateGuides: Record<string, () => Promise<StateGuide>> = {
  california: () => import("./california.mdx") as Promise<StateGuide>,
  texas: () => import("./texas.mdx") as Promise<StateGuide>,
  florida: () => import("./florida.mdx") as Promise<StateGuide>,
  "new-york": () => import("./new-york.mdx") as Promise<StateGuide>,
  pennsylvania: () => import("./pennsylvania.mdx") as Promise<StateGuide>,
  illinois: () => import("./illinois.mdx") as Promise<StateGuide>,
  ohio: () => import("./ohio.mdx") as Promise<StateGuide>,
  georgia: () => import("./georgia.mdx") as Promise<StateGuide>,
};
