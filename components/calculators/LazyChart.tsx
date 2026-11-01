"use client";

import dynamic from "next/dynamic";
import { CHART_HEIGHT } from "@/components/ui/chartConfig";

// The chart needs the browser (it measures its width) and isn't needed for first paint, so it
// loads after hydration. The placeholder reserves the same height: no layout shift.
export const LazyStackedColumnChart = dynamic(() => import("@/components/ui/StackedColumnChart"), {
  ssr: false,
  loading: () => (
    <div
      style={{ height: CHART_HEIGHT }}
      className="animate-pulse rounded-lg bg-zinc-100/70"
      aria-hidden="true"
    />
  ),
});
