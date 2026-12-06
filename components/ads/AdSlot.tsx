"use client";

import { useEffect, useRef } from "react";
import { AD_SLOTS, ADSENSE_CLIENT, ADSENSE_DELIVERY_ENABLED, type AdPosition } from "@/lib/ads";

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

// Space is reserved up front so the ad loading in never pushes content down (CLS).
const RESERVED = "min-h-[280px] sm:min-h-[250px]";

/**
 * One AdSense display unit. Renders nothing until both the publisher ID and this position's
 * ad unit ID are configured; in development it shows a placeholder so the layout is visible.
 */
export function AdSlot({ position }: { position: AdPosition }) {
  const slot = AD_SLOTS[position];
  const pushed = useRef(false);

  useEffect(() => {
    if (!ADSENSE_DELIVERY_ENABLED || !ADSENSE_CLIENT || !slot || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Blocked by an ad blocker or not yet approved: leave the reserved space empty.
    }
  }, [slot]);

  if (!ADSENSE_DELIVERY_ENABLED) return null;
  if (!ADSENSE_CLIENT || !slot) {
    if (process.env.NODE_ENV !== "development") return null;
    return (
      <div
        className={`my-10 grid place-items-center rounded-xl border-2 border-dashed border-zinc-300 text-sm text-zinc-400 ${RESERVED}`}
      >
        Ad slot: {position}
      </div>
    );
  }

  return (
    <aside aria-label="Advertisement" className="my-10">
      <p className="mb-1 text-center text-[11px] tracking-wider text-zinc-500 uppercase">
        Advertisement
      </p>
      <div className={`overflow-hidden ${RESERVED}`}>
        <ins
          className="adsbygoogle block"
          style={{ display: "block" }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
