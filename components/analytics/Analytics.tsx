"use client";

import { usePathname, useSearchParams } from "next/navigation";
import Script from "next/script";
import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  isTrackingDisabled,
  measurePageView,
  NO_TRACK_EVENT,
  NO_TRACK_PARAM,
  parseNoTrackParam,
  setTrackingDisabled,
  syncTrackingOptOut,
} from "@/lib/tracking";

function subscribe(onChange: () => void) {
  const update = () => {
    syncTrackingOptOut();
    onChange();
  };
  window.addEventListener(NO_TRACK_EVENT, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(NO_TRACK_EVENT, update);
    window.removeEventListener("storage", update);
  };
}

const getSnapshot = () => (isTrackingDisabled() ? "off" : "on");
// On the server and during hydration we don't know yet, so render nothing.
const getServerSnapshot = () => "unknown" as const;

/**
 * Loads GA4 unless this browser opted out with ?no_track=1 (lib/tracking.ts), and handles the
 * ?no_track param on every page. While opted out, a small "Tracking off" badge shows.
 */
export function Analytics({ gaId }: { gaId?: string }) {
  const pathname = usePathname();
  const noTrack = useSearchParams().get(NO_TRACK_PARAM);
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Apply URL opt-out and queue a sanitized config before next/script loads the tag.
  useLayoutEffect(() => {
    const { value, cleanUrl } = parseNoTrackParam(window.location.href);
    if (value) setTrackingDisabled(value === "1");
    if (cleanUrl !== null) window.history.replaceState(window.history.state, "", cleanUrl);
    if (gaId) measurePageView(gaId);
  }, [gaId, pathname, noTrack, state]);

  if (state === "off") {
    return (
      <button
        type="button"
        onClick={() => {
          setTrackingDisabled(false);
          window.location.reload();
        }}
        title="Analytics is off in this browser. Click to turn it back on."
        className="fixed right-2 bottom-2 z-50 rounded-full bg-zinc-900/75 px-2.5 py-1 text-[11px] font-medium text-white shadow hover:bg-zinc-900"
      >
        Tracking off
      </button>
    );
  }
  return state === "on" && noTrack !== "1" && gaId ? (
    <Script
      id="clear-money-ga4"
      strategy="afterInteractive"
      referrerPolicy="origin"
      src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
    />
  ) : null;
}
