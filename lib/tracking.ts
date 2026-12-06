import { type AnalyticsPage, nextAnalyticsPage } from "./analytics-privacy";

// Internal-traffic opt-out for GA4. Visiting any page with ?no_track=1 stores a flag in
// localStorage; while it's set, the GA4 script never loads and no events are sent.
// ?no_track=0 clears the preference. V4 pauses both GA4 and AdSense independently.

export const NO_TRACK_KEY = "cmc_no_track";
export const NO_TRACK_PARAM = "no_track";
/** Fired on window when the flag changes, so components can re-read it. */
export const NO_TRACK_EVENT = "cmc-no-track-change";

type GoogleWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

let activeAnalytics: { id: string; page: AnalyticsPage } | undefined;
let optOutWithoutStorage: boolean | undefined;

/** True when this browser has opted out. localStorage can throw (private mode, blocked storage). */
export function isTrackingDisabled(): boolean {
  if (optOutWithoutStorage !== undefined) return optOutWithoutStorage;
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
    optOutWithoutStorage = undefined;
  } catch {
    optOutWithoutStorage = disabled;
  }
  syncTrackingOptOut();
  window.dispatchEvent(new Event(NO_TRACK_EVENT));
}

/** Also blocks beacons from a previously loaded Google tag, including on cross-tab opt-out. */
export function syncTrackingOptOut(): void {
  if (activeAnalytics) {
    Object.assign(window, { [`ga-disable-${activeAnalytics.id}`]: isTrackingDisabled() });
  }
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

/** Queues one sanitized view per pathname transition and shares that context with the Google tag. */
export function measurePageView(id: string): void {
  if (isTrackingDisabled()) return;
  const w = window as GoogleWindow;
  const previous = activeAnalytics?.id === id ? activeAnalytics.page : undefined;
  const page = nextAnalyticsPage(w.location.href, document.referrer, document.title, previous);
  if (!page) return;

  w.dataLayer ??= [];
  w.gtag ??= function gtag() {
    // Google tags and consent managers use the gtag arguments object on the shared data layer.
    // eslint-disable-next-line prefer-rest-params -- Match the Google tag's command format.
    w.dataLayer?.push(arguments);
  };
  if (!previous) w.gtag("js", new Date());
  activeAnalytics = { id, page };
  syncTrackingOptOut();
  w.gtag("config", id, { ...page, send_page_view: false, ...(previous && { update: true }) });
  w.gtag("event", "page_view", { ...page, send_to: id });
}

/** The only app-defined GA event. Its payload is limited to a route slug and fixed source label. */
export function trackToolClick(slug: string, source: "home" | "search"): void {
  if (typeof window === "undefined" || !activeAnalytics || isTrackingDisabled()) return;
  const w = window as GoogleWindow;
  if (parseNoTrackParam(w.location.href).value === "1") return;
  if (!/^[a-z]+(?:-[a-z]+)*(?:\/[a-z]+(?:-[a-z]+)*)?$/.test(slug) && slug !== "401k-calculator")
    return;
  if (source !== "home" && source !== "search") return;
  w.gtag?.("event", "tool_click", {
    ...activeAnalytics.page,
    send_to: activeAnalytics.id,
    slug,
    source,
  });
}
