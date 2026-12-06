import { describe, expect, it } from "vitest";
import { calculateMonthlyPayment } from "./loan";
import { extraToPayOffIn } from "./mortgagePayoff";
import { overpayment } from "./ukMortgageTools";

describe("extraToPayOffIn", () => {
  it("$250,000 at 6.5% with 25 years left, paid off in 15", () => {
    const r = extraToPayOffIn(250_000, 6.5, 25, 15)!;
    expect(r.normalPayment).toBe(1_688.02);
    expect(r.targetPayment).toBe(calculateMonthlyPayment(250_000, 6.5, 180));
    expect(r.extraMonthly).toBe(490);
  });

  it("the extra it returns really meets the target", () => {
    for (const target of [10, 15, 20]) {
      const r = extraToPayOffIn(250_000, 6.5, 25, target)!;
      const run = overpayment({
        balance: 250_000,
        annualRate: 6.5,
        remainingYears: 25,
        monthlyOverpayment: r.extraMonthly,
        lumpSum: 0,
      })!;
      expect(run.monthsWith).toBeLessThanOrEqual(target * 12);
    }
  });

  it("30-year $300,000 loan paid off in 15 years", () => {
    expect(extraToPayOffIn(300_000, 6.5, 30, 15)!.extraMonthly).toBe(718);
  });

  it("0% rate: just the balance spread over fewer months", () => {
    const r = extraToPayOffIn(120_000, 0, 20, 10)!;
    expect(r.normalPayment).toBe(500);
    expect(r.extraMonthly).toBe(500);
  });

  it("rejects targets that aren't sooner and invalid input", () => {
    expect(extraToPayOffIn(250_000, 6.5, 25, 25)).toBeNull();
    expect(extraToPayOffIn(250_000, 6.5, 25, 30)).toBeNull();
    expect(extraToPayOffIn(0, 6.5, 25, 15)).toBeNull();
    expect(extraToPayOffIn(250_000, NaN, 25, 15)).toBeNull();
    expect(extraToPayOffIn(250_000, 6.5, 25, 7.5)).toBeNull();
  });
});

describe("overpayment in dollars (US payoff examples)", () => {
  const base = {
    balance: 250_000,
    annualRate: 6.5,
    remainingYears: 25,
    monthlyOverpayment: 0,
    lumpSum: 0,
  };
  it("$200 extra a month", () => {
    const r = overpayment({ ...base, monthlyOverpayment: 200 })!;
    expect(r.monthsSaved).toBe(66);
    expect(r.interestSaved).toBe(64_927.56);
  });
  it("$10,000 lump sum", () => {
    const r = overpayment({ ...base, lumpSum: 10_000 })!;
    expect(r.monthsSaved).toBe(27);
    expect(r.interestSaved).toBe(36_982.45);
  });
});

it("reconciles the monthly schedule after a lump sum and extra principal", () => {
  const r = overpayment({
    balance: 250_000,
    annualRate: 6.5,
    remainingYears: 25,
    monthlyOverpayment: 100,
    lumpSum: 10_000,
  })!;
  const rows = r.scheduleWith;
  const cents = (amount: number) => Math.round(amount * 100);
  expect(rows).toHaveLength(r.monthsWith);
  expect(rows[0].interest).toBe(1300);
  expect(rows.at(-1)?.balance).toBe(0);
  expect(rows.reduce((sum, row) => sum + cents(row.principal), 0)).toBe(24_000_000);
  expect(rows.reduce((sum, row) => sum + cents(row.interest), 0)).toBe(cents(r.interestWith));
});
