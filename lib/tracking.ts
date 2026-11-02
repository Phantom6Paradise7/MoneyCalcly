// Internal-traffic opt-out for GA4. Visiting any page with ?no_track=1 stores a flag in
// localStorage; while it's set, the GA4 script never loads and no events are sent.
// ?no_track=0 clears it. AdSense is unaffected.

export const NO_TRACK_KEY = "cmc_no_track";
export const NO_TRACK_PARAM = "no_track";
/** Fired on window when the flag changes, so components can re-read it. */
export const NO_TRACK_EVENT = "cmc-no-track-change";

/** True when this browser has opted out. localStorage can throw (private mode, blocked storage). */
export function isTrackingDisabled(): boolean {
  try {
    return window.localStorage.getItem(NO_TRACK_KEY) === "1";
  } catch {
    return false;
  }
}

export function setTrackingDisabled(disabled: boolean): void {
  try {
    if (disabled) window.localStorage.setItem(NO_TRACK_KEY, "1");
    else window.localStorage.removeItem(NO_TRACK_KEY);
  } catch {
    // Storage unavailable: nothing to persist.
  }
  window.dispatchEvent(new Event(NO_TRACK_EVENT));
}

/**
 * Reads ?no_track from a URL. `value` is "1", "0" or null (absent or another value); `cleanUrl`
 * is the same URL (path, other params and hash) without no_track, or null if it wasn't there.
 */
export function parseNoTrackParam(href: string): {
  value: "1" | "0" | null;
  cleanUrl: string | null;
} {
  const url = new URL(href);
  if (!url.searchParams.has(NO_TRACK_PARAM)) return { value: null, cleanUrl: null };
  const raw = url.searchParams.get(NO_TRACK_PARAM);
  url.searchParams.delete(NO_TRACK_PARAM);
  return {
    value: raw === "1" || raw === "0" ? raw : null,
    cleanUrl: `${url.pathname}${url.search}${url.hash}`,
  };
}

/** Sends a GA4 event, unless GA isn't loaded or this browser opted out. */
export function trackEvent(name: string, params: Record<string, string | number>): void {
  if (typeof window === "undefined" || isTrackingDisabled()) return;
  const w = window as Window & { gtag?: (...args: unknown[]) => void };
  w.gtag?.("event", name, params);
}
