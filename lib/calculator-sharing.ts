import { campaignParams } from "./analytics-privacy";
import { NO_TRACK_PARAM } from "./tracking";

export const CALCULATOR_HISTORY_KEY = "cmcCalculator";
export const REENTER_CALCULATOR_PARAM = "cmc_reenter";
const FRAGMENT_KEY = "calc";
const MAX_FRAGMENT_LENGTH = 24_000;

export function calculatorShareHref(path: string, parameters: URLSearchParams): string {
  return parameters.size
    ? `${path}#${new URLSearchParams({ [FRAGMENT_KEY]: parameters.toString() })}`
    : path;
}

/** Only the explicit sharing fragment is consumed. Section anchors keep their normal meaning. */
export function isCalculatorFragment(hash: string): boolean {
  return hash.startsWith(`#${FRAGMENT_KEY}=`);
}

export function calculatorFragmentParams(hash: string): URLSearchParams | null {
  if (!isCalculatorFragment(hash)) return null;
  const inner =
    hash.length <= MAX_FRAGMENT_LENGTH ? new URLSearchParams(hash.slice(1)).get(FRAGMENT_KEY) : "";
  return new URLSearchParams(inner ?? "");
}

export function calculatorQuery(original: URLSearchParams, flight = false) {
  const kept = campaignParams(original);
  const preference = original.get(NO_TRACK_PARAM);
  if (preference === "0" || preference === "1") kept.set(NO_TRACK_PARAM, preference);
  if (original.get(REENTER_CALCULATOR_PARAM) === "1") kept.set(REENTER_CALCULATOR_PARAM, "1");
  // Next.js uses this short cache key for framework navigation requests.
  const flightKey = original.get("_rsc");
  if (flight && flightKey && /^[a-zA-Z0-9_-]{1,24}$/.test(flightKey)) kept.set("_rsc", flightKey);
  const discarded = kept.size !== original.size;
  if (discarded) kept.set(REENTER_CALCULATOR_PARAM, "1");
  return { kept, discarded };
}

export function cleanCalculatorUrl(url: URL): string {
  const { kept } = calculatorQuery(url.searchParams);
  const query = kept.toString();
  const anchor = isCalculatorFragment(url.hash) ? "" : url.hash;
  return `${url.pathname}${query ? `?${query}` : ""}${anchor}`;
}

export function storedCalculatorParams(state: unknown, pathname: string): string {
  if (typeof state !== "object" || state === null || !(CALCULATOR_HISTORY_KEY in state)) return "";
  const value = state[CALCULATOR_HISTORY_KEY];
  return typeof value === "object" &&
    value !== null &&
    "path" in value &&
    value.path === pathname &&
    "params" in value &&
    typeof value.params === "string"
    ? value.params
    : "";
}

export function copyCalculatorHref(url: URL, params: string, embedOf?: string | null): string {
  const query = campaignParams(url.searchParams).toString();
  const path = `${url.origin}${embedOf ?? url.pathname}${query ? `?${query}` : ""}`;
  return params ? calculatorShareHref(path, new URLSearchParams(params)) : path;
}
