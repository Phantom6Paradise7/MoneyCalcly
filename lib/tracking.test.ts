import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  isTrackingDisabled,
  measurePageView,
  NO_TRACK_KEY,
  parseNoTrackParam,
  setTrackingDisabled,
  trackToolClick,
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
      location: { href: "https://x.test/loans/loan-calculator?amount=782391&utm_source=audit" },
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
        removeItem: (k: string) => store.delete(k),
      },
      dispatchEvent: () => true,
      gtag,
    });
    vi.stubGlobal("document", {
      referrer: "https://x.test/debt/credit-card-payoff-calculator?balance=732491",
      title: "Loan Calculator",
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

  it("sends sanitized route views and fixed custom event payloads, and disables a loaded tag", () => {
    measurePageView("G-REGRESSION");
    const page_location = "https://x.test/loans/loan-calculator?utm_source=audit";
    const page_referrer = "https://x.test/debt/credit-card-payoff-calculator";
    const page = { page_location, page_referrer, page_title: "Loan Calculator" };
    expect(gtag).toHaveBeenCalledWith("config", "G-REGRESSION", {
      ...page,
      send_page_view: false,
    });
    expect(gtag).toHaveBeenCalledWith("event", "page_view", { ...page, send_to: "G-REGRESSION" });
    trackToolClick("loan-calculator", "home");
    expect(gtag).toHaveBeenCalledWith("event", "tool_click", {
      ...page,
      slug: "loan-calculator",
      source: "home",
      send_to: "G-REGRESSION",
    });
    trackToolClick("loan-calculator?amount=782391", "home");
    window.location.href = "https://x.test/loans/loan-calculator?amount=864297&utm_source=audit";
    measurePageView("G-REGRESSION");
    expect(gtag).toHaveBeenCalledTimes(4);
    window.location.href = "https://x.test/debt/credit-card-payoff-calculator?balance=723954";
    measurePageView("G-REGRESSION");
    expect(gtag).toHaveBeenLastCalledWith("event", "page_view", {
      page_location: "https://x.test/debt/credit-card-payoff-calculator",
      page_referrer: "https://x.test/loans/loan-calculator",
      page_title: "Loan Calculator",
      send_to: "G-REGRESSION",
    });
    window.location.href = "https://x.test/debt/credit-card-payoff-calculator?no_track=1";
    trackToolClick("loan-calculator", "search");
    setTrackingDisabled(true);
    expect(window).toHaveProperty("ga-disable-G-REGRESSION", true);
    trackToolClick("loan-calculator", "home");
    measurePageView("G-REGRESSION");
    expect(gtag).toHaveBeenCalledTimes(6);
  });

  it("keeps an opt-out for the document if storage is blocked", () => {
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
    expect(isTrackingDisabled()).toBe(true);
    setTrackingDisabled(false);
    expect(isTrackingDisabled()).toBe(false);
  });

  it("leaves an existing consent command and gtag function in place", () => {
    const dataLayer: unknown[][] = [["consent", "default", { analytics_storage: "denied" }]];
    const existingTag = vi.fn((...args: unknown[]) => {
      dataLayer.push(args);
    });
    Object.assign(window, { dataLayer, gtag: existingTag });
    measurePageView("G-CONSENTTEST");
    expect(dataLayer[0]).toEqual(["consent", "default", { analytics_storage: "denied" }]);
    expect(dataLayer.filter(([type]) => type === "consent")).toHaveLength(1);
    expect(existingTag).toHaveBeenCalledWith(
      "event",
      "page_view",
      expect.objectContaining({ send_to: "G-CONSENTTEST" }),
    );
  });
});
