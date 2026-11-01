"use client";

import { useState } from "react";
import type { YearMonth } from "@/lib/utils/yearMonth";

/**
 * The current month, read once in the browser. Only call this from the URL-connected part of a
 * calculator (it runs client-side only); the prerendered fallback passes `today = null`.
 */
export function useToday(): YearMonth {
  const [today] = useState<YearMonth>(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() + 1 };
  });
  return today;
}
