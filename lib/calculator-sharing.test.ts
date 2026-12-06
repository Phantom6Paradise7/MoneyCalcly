import { describe, expect, it } from "vitest";
import {
  CALCULATOR_HISTORY_KEY,
  calculatorFragmentParams,
  calculatorQuery,
  calculatorShareHref,
  cleanCalculatorUrl,
  copyCalculatorHref,
  storedCalculatorParams,
} from "./calculator-sharing";

describe("calculator sharing", () => {
  it("round trips encoded labels and numbers in the fragment without sending them as query data", () => {
    const params = new URLSearchParams({ balance: "721943", debts: "Test + # card~2814~23~50" });
    const url = new URL(calculatorShareHref("https://example.test/debt?utm_source=qa", params));
    expect(url.search).toBe("?utm_source=qa");
    expect(calculatorFragmentParams(url.hash)).toEqual(params);
    expect(cleanCalculatorUrl(url)).toBe("/debt?utm_source=qa");
  });

  it("cleans legacy and encoded keys while preserving campaign data, opt-out and anchors", () => {
    const url = new URL(
      "https://example.test/debt?%62alance=721943&debts=a%2Bb&pay=123&gclid=click&utm_term=a%2Bb&no_track=1#faq",
    );
    expect(cleanCalculatorUrl(url)).toBe(
      "/debt?gclid=click&utm_term=a%2Bb&no_track=1&cmc_reenter=1#faq",
    );
    expect(calculatorFragmentParams(url.hash)).toBeNull();
  });

  it("cleans again without requesting a second redirect", () => {
    const original = new URLSearchParams("salary=721943&utm_source=example&no_track=1");
    const first = calculatorQuery(original);
    expect(first.discarded).toBe(true);
    expect(calculatorQuery(first.kept)).toEqual({ kept: first.kept, discarded: false });
  });

  it("keeps only valid opt-out and notice values and rejects spoofed document cache keys", () => {
    const original = new URLSearchParams("no_track=0&no_track=721943&cmc_reenter=721943&_rsc=abcd");
    expect(calculatorQuery(original).kept.toString()).toBe("no_track=0&cmc_reenter=1");
  });

  it("retains a Next.js flight cache key for a flight navigation", () => {
    const original = new URLSearchParams("utm_source=example&_rsc=2haqm");
    expect(calculatorQuery(original, true)).toEqual({ kept: original, discarded: false });
  });

  it("rejects oversize fragments without interpreting them as calculator state", () => {
    expect(calculatorFragmentParams(`#calc=${"x".repeat(24_001)}`)?.size).toBe(0);
  });

  it("isolates history state to the calculator path", () => {
    const entry = {
      [CALCULATOR_HISTORY_KEY]: { path: "/loans/loan-calculator", params: "amount=12" },
    };
    expect(storedCalculatorParams(entry, "/loans/loan-calculator")).toBe("amount=12");
    expect(storedCalculatorParams(entry, "/salary/paycheck-calculator")).toBe("");
    expect(storedCalculatorParams(null, "/loans/loan-calculator")).toBe("");
  });

  it("copies an embed's canonical page with a fragment and excludes opt-out and legacy input queries", () => {
    const url = new URL(
      "https://example.test/embed/loan-calculator?no_track=1&utm_source=qa&amount=10&cmc_reenter=1",
    );
    const shared = new URL(copyCalculatorHref(url, "amount=42", "/loans/loan-calculator"));
    expect(shared.pathname + shared.search).toBe("/loans/loan-calculator?utm_source=qa");
    expect(calculatorFragmentParams(shared.hash)?.get("amount")).toBe("42");
  });
});
