import { describe, expect, it } from "vitest";
import { defaultValues, readParams, toQueryString } from "./searchParams";

const schema = {
  amount: { type: "number", default: 20000, min: 1, max: 1_000_000 },
  unit: { type: "enum", default: "years", values: ["years", "months"] },
} as const;

describe("search param helpers", () => {
  it("returns defaults when params are missing", () => {
    expect(readParams(new URLSearchParams(""), schema)).toEqual(defaultValues(schema));
  });

  it("reads valid values", () => {
    expect(readParams(new URLSearchParams("amount=5000&unit=months"), schema)).toEqual({
      amount: 5000,
      unit: "months",
    });
  });

  it("ignores malformed, out-of-range and unknown enum values", () => {
    expect(readParams(new URLSearchParams("amount=abc&unit=weeks"), schema)).toEqual({
      amount: 20000,
      unit: "years",
    });
    expect(readParams(new URLSearchParams("amount=0"), schema).amount).toBe(20000);
    expect(readParams(new URLSearchParams("amount=2000000"), schema).amount).toBe(20000);
  });

  it("retains a finite out-of-range local draft so input and formula validation can show the error", () => {
    const value = new URLSearchParams("amount=-1&unit=weeks");
    expect(readParams(value, schema, { localDraft: true })).toEqual({ amount: -1, unit: "years" });
    expect(readParams(value, schema)).toEqual(defaultValues(schema));
  });

  it("omits defaults and invalid numbers when serializing", () => {
    expect(toQueryString({ amount: 20000, unit: "years" }, schema)).toBe("");
    expect(toQueryString({ amount: 7500, unit: "months" }, schema)).toBe(
      "?amount=7500&unit=months",
    );
    expect(toQueryString({ amount: NaN, unit: "years" }, schema)).toBe("");
  });

  it("validates string params against their pattern", () => {
    const s = {
      date: { type: "string", default: "", pattern: /^\d{4}-(0[1-9]|1[0-2])$/ },
    } as const;
    expect(readParams(new URLSearchParams("date=2030-06"), s).date).toBe("2030-06");
    expect(readParams(new URLSearchParams("date=2030-13"), s).date).toBe("");
    expect(toQueryString({ date: "2031-01" }, s)).toBe("?date=2031-01");
  });
});
