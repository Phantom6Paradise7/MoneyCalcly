import type { ComponentType } from "react";
import { LatestInflationBox } from "./LatestInflationBox";

// Optional server-rendered block shown under a tool page's intro, keyed by tool slug.
export const toolExtras: Record<string, ComponentType> = {
  "inflation-calculator": LatestInflationBox,
};
