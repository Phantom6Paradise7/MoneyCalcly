"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { useEffect, useSyncExternalStore } from "react";
import {
  isTrackingDisabled,
  NO_TRACK_EVENT,
  parseNoTrackParam,
  setTrackingDisabled,
} from "@/lib/tracking";

function subscribe(onChange: () => void) {
  window.addEventListener(NO_TRACK_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(NO_TRACK_EVENT, onChange);
    window.removeEventListener("storage", onChange);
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
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    const { value, cleanUrl } = parseNoTrackParam(window.location.href);
    if (value) setTrackingDisabled(value === "1");
    // Drop the param so the URL isn't shared or indexed with it.
    if (cleanUrl !== null) window.history.replaceState(window.history.state, "", cleanUrl);
  }, []);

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
  return state === "on" && gaId ? <GoogleAnalytics gaId={gaId} /> : null;
}
