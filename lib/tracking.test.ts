import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  isTrackingDisabled,
  NO_TRACK_KEY,
  parseNoTrackParam,
  setTrackingDisabled,
  trackEvent,
} from "./tracking";

describe("parseNoTrackParam", () => {
  it("reads 1 and 0 and strips the param, keeping other params and the hash", () => {
    expect(
      parseNoTrackParam("https://x.test/loans/loan-calculator?amount=5&no_track=1#faq"),
    ).toEqual({
      value: "1",
      cleanUrl: "/loans/loan-calculator?amount=5#faq",
    });
    expect(parseNoTrackParam("https://x.test/?no_track=0")).toEqual({ value: "0", cleanUrl: "/" });
  });

  it("ignores other values but still strips them", () => {
    expect(parseNoTrackParam("https://x.test/a?no_track=yes")).toEqual({
      value: null,
      cleanUrl: "/a",
    });
  });

  it("leaves URLs without the param alone", () => {
    expect(parseNoTrackParam("https://x.test/a?b=1")).toEqual({ value: null, cleanUrl: null });
  });
});

describe("opt-out flag", () => {
  let store: Map<string, string>;
  const gtag = vi.fn();

  beforeEach(() => {
    store = new Map();
    gtag.mockReset();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
        removeItem: (k: string) => store.delete(k),
      },
      dispatchEvent: () => true,
      gtag,
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("sets and clears cmc_no_track", () => {
    setTrackingDisabled(true);
    expect(store.get(NO_TRACK_KEY)).toBe("1");
    expect(isTrackingDisabled()).toBe(true);
    setTrackingDisabled(false);
    expect(store.has(NO_TRACK_KEY)).toBe(false);
    expect(isTrackingDisabled()).toBe(false);
  });

  it("sends events only while tracking is on", () => {
    trackEvent("tool_click", { slug: "loan-calculator" });
    expect(gtag).toHaveBeenCalledTimes(1);
    setTrackingDisabled(true);
    trackEvent("tool_click", { slug: "loan-calculator" });
    expect(gtag).toHaveBeenCalledTimes(1);
  });

  it("treats blocked storage as tracking on, without throwing", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => {
          throw new Error("SecurityError");
        },
        setItem: () => {
          throw new Error("SecurityError");
        },
        removeItem: () => {},
      },
      dispatchEvent: () => true,
    });
    expect(isTrackingDisabled()).toBe(false);
    expect(() => setTrackingDisabled(true)).not.toThrow();
  });
});
