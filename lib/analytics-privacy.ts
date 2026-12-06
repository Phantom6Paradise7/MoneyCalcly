// These parameters are for campaign attribution. Calculator state and search terms are excluded
// even if a new calculator adds fields that the GA4 stream doesn't know about yet.
const campaignKeys = new Set([
  "utm_id",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_source_platform",
  "utm_creative_format",
  "utm_marketing_tactic",
  "gclid",
  "dclid",
  "gbraid",
  "wbraid",
  "gclsrc",
  "gad_source",
  "gad_campaignid",
  "srsltid",
]);

export function campaignParams(params: URLSearchParams): URLSearchParams {
  const result = new URLSearchParams();
  for (const [key, value] of params) {
    if (campaignKeys.has(key)) result.append(key, value);
  }
  return result;
}

export type AnalyticsPage = {
  page_location: string;
  page_referrer: string;
  page_title: string;
};

export function nextAnalyticsPage(
  href: string,
  referrer: string,
  title: string,
  previous?: AnalyticsPage,
): AnalyticsPage | undefined {
  const current = new URL(href);
  if (previous && new URL(previous.page_location).pathname === current.pathname) return;
  current.search = campaignParams(current.searchParams).toString();
  current.hash = "";
  current.username = "";
  current.password = "";

  let safeReferrer = "";
  try {
    const from = new URL(previous?.page_location ?? referrer);
    if (from.protocol === "https:" || from.protocol === "http:") {
      safeReferrer =
        from.origin === current.origin ? from.origin + from.pathname : from.origin + "/";
    }
  } catch {
    // An empty or invalid referrer is a direct visit.
  }

  return {
    page_location: current.href,
    page_referrer: safeReferrer,
    page_title: title,
  };
}
