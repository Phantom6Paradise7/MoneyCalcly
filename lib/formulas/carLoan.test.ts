import { describe, expect, it } from "vitest";
import { calculateCarLoan, type CarLoanInput } from "./carLoan";

const base: CarLoanInput = {
  price: 35_000,
  downPayment: 5_000,
  tradeIn: 8_000,
  salesTaxRate: 6,
  taxBasis: "after-trade-in",
  annualRate: 7,
  months: 60,
};

describe("calculateCarLoan", () => {
  it("taxes the price after trade-in and finances the rest", () => {
    const r = calculateCarLoan(base);
    expect(r?.salesTax).toBe(1_620);
    expect(r?.amountFinanced).toBe(23_620);
    expect(r?.monthlyPayment).toBeCloseTo(467.7, 2);
    expect(r?.totalInterest).toBeCloseTo(4_442.26, 1);
    expect(r?.totalCost).toBeCloseTo(41_062.26, 1);
  });

  it("can tax the full price instead", () => {
    const r = calculateCarLoan({ ...base, taxBasis: "full-price" });
    expect(r?.salesTax).toBe(2_100);
    expect(r?.amountFinanced).toBe(24_100);
    expect(r?.monthlyPayment).toBeCloseTo(477.21, 2);
  });

  it("matches a plain loan with no tax, down payment or trade-in", () => {
    const r = calculateCarLoan({
      ...base,
      price: 30_000,
      downPayment: 0,
      tradeIn: 0,
      salesTaxRate: 0,
      annualRate: 5,
    });
    expect(r?.monthlyPayment).toBeCloseTo(566.14, 2);
  });

  it("handles 0% dealer financing", () => {
    const r = calculateCarLoan({
      ...base,
      price: 24_000,
      downPayment: 0,
      tradeIn: 0,
      salesTaxRate: 0,
      annualRate: 0,
      months: 48,
    });
    expect(r?.monthlyPayment).toBe(500);
    expect(r?.totalInterest).toBe(0);
  });

  it("never finances a negative amount", () => {
    const r = calculateCarLoan({ ...base, downPayment: 40_000 });
    expect(r?.amountFinanced).toBe(0);
    expect(r?.monthlyPayment).toBe(0);
    expect(r?.totalCost).toBeCloseTo(35_000 + 1_620, 6);
  });

  it("does not tax below zero when the trade-in exceeds the price", () => {
    expect(calculateCarLoan({ ...base, tradeIn: 40_000 })?.salesTax).toBe(0);
  });

  it("returns null for invalid input", () => {
    expect(calculateCarLoan({ ...base, price: 0 })).toBeNull();
    expect(calculateCarLoan({ ...base, downPayment: -1 })).toBeNull();
    expect(calculateCarLoan({ ...base, months: 0 })).toBeNull();
    expect(calculateCarLoan({ ...base, annualRate: NaN })).toBeNull();
  });
});
