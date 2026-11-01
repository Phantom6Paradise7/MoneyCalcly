import { describe, expect, it } from "vitest";
import { formatCurrency, formatNumber, formatPercent, parseNumber } from "./format";

describe("format helpers", () => {
  it("formats currency with two decimals by default", () => {
    expect(formatCurrency(1234.5)).toBe("$1,234.50");
    expect(formatCurrency(1234.5, { decimals: 0 })).toBe("$1,235");
  });

  it("formats plain numbers and percents", () => {
    expect(formatNumber(1234567)).toBe("1,234,567");
    expect(formatPercent(6.5)).toBe("6.5%");
  });

  it("returns a dash for non-finite values", () => {
    expect(formatCurrency(NaN)).toBe("–");
    expect(formatPercent(Infinity)).toBe("–");
  });

  it("parses user input with commas and spaces", () => {
    expect(parseNumber("25,000")).toBe(25000);
    expect(parseNumber(" 6.5 ")).toBe(6.5);
    expect(parseNumber("")).toBeNaN();
    expect(parseNumber("abc")).toBeNaN();
  });
});
