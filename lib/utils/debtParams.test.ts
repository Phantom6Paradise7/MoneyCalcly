import { describe, expect, it } from "vitest";
import { MAX_DEBTS, parseDebts, serializeDebts } from "./debtParams";

const debts = [
  { name: "Credit card", balance: 6500, apr: 24.99, minPayment: 160 },
  { name: "Car loan", balance: 9500.5, apr: 6.9, minPayment: 285 },
];

describe("debt URL params", () => {
  it("round-trips a debt list", () => {
    expect(parseDebts(serializeDebts(debts))).toEqual(debts);
  });

  it("survives URL encoding of names with spaces and symbols", () => {
    const qs = new URLSearchParams({ debts: serializeDebts([{ ...debts[0], name: "Mom & Dad" }]) });
    const back = parseDebts(new URLSearchParams(qs.toString()).get("debts") ?? "");
    expect(back?.[0].name).toBe("Mom & Dad");
  });

  it("strips separator characters from names", () => {
    const text = serializeDebts([{ ...debts[0], name: "a~b|c" }]);
    expect(parseDebts(text)?.[0].name).toBe("a b c");
  });

  it("rejects malformed text and caps the list length", () => {
    expect(parseDebts("")).toBeNull();
    expect(parseDebts("Card~abc~20~50")).toBeNull();
    expect(parseDebts("Card~100~20")).toBeNull();
    const many = Array.from({ length: 15 }, (_, i) => `D${i}~100~10~10`).join("|");
    expect(parseDebts(many)).toHaveLength(MAX_DEBTS);
  });
});
