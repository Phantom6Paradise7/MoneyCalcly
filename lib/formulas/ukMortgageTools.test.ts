import { describe, expect, it } from "vitest";
import { calculateMonthlyPayment, totalInterest } from "./loan";
import { overpayment, remortgage, type RemortgageInput } from "./ukMortgageTools";

const remo: RemortgageInput = {
  balance: 180_000,
  currentRate: 6.5,
  remainingYears: 20,
  newRate: 4.5,
  newYears: 20,
  fees: 999,
  ercPercent: 0,
  dealYears: 5,
};

describe("remortgage", () => {
  it("compares payments on the same balance and term", () => {
    const r = remortgage(remo)!;
    // 180,000 at 6.5% and 4.5% over 240 months (standard amortization formula).
    expect(r.currentPayment).toBe(1_342.03);
    expect(r.newPayment).toBe(1_138.77);
    expect(r.monthlySaving).toBe(203.26);
  });

  it("five-year deal: interest saved minus fees, break-even in month 4", () => {
    const r = remortgage(remo)!;
    expect(r.dealMonths).toBe(60);
    expect(r.dealSaving).toBe(16_397.21);
    expect(r.breakEvenMonth).toBe(4);
  });

  it("an early repayment charge raises the switching cost and delays break-even", () => {
    const r = remortgage({ ...remo, ercPercent: 2, dealYears: 2 })!;
    expect(r.earlyRepaymentCharge).toBe(3_600);
    expect(r.switchingCosts).toBe(4_599);
    expect(r.dealSaving).toBe(2_523.31);
    expect(r.breakEvenMonth).toBe(16);
  });

  it("the same rate never breaks even when there are fees", () => {
    const r = remortgage({ ...remo, currentRate: 4.5, dealYears: 2 })!;
    expect(r.monthlySaving).toBe(0);
    expect(r.dealSaving).toBe(-999);
    expect(r.breakEvenMonth).toBeNull();
  });

  it("a longer term at the same rate lowers the payment but costs more interest", () => {
    const r = remortgage({ ...remo, newRate: 6.5, newYears: 25, fees: 0 })!;
    expect(r.newPayment).toBe(calculateMonthlyPayment(180_000, 6.5, 300));
    expect(r.monthlySaving).toBeGreaterThan(0);
    // Paying the loan off more slowly means more interest during the deal.
    expect(r.dealSaving).toBe(-1_351.95);
  });

  it("rejects invalid input", () => {
    expect(remortgage({ ...remo, balance: 0 })).toBeNull();
    expect(remortgage({ ...remo, newYears: 2.5 })).toBeNull();
    expect(remortgage({ ...remo, ercPercent: 101 })).toBeNull();
    expect(remortgage({ ...remo, fees: NaN })).toBeNull();
  });
});

describe("overpayment", () => {
  const base = {
    balance: 200_000,
    annualRate: 4.5,
    remainingYears: 25,
    monthlyOverpayment: 0,
    lumpSum: 0,
  };

  it("no overpayment matches the standard schedule", () => {
    const r = overpayment(base)!;
    expect(r.monthlyPayment).toBe(1_111.66);
    expect(r.monthsWithout).toBe(300);
    expect(r.monthsWith).toBe(300);
    expect(r.interestWithout).toBe(totalInterest(200_000, 4.5, 300));
    expect(r.interestSaved).toBe(0);
  });

  it("£200 a month extra", () => {
    const r = overpayment({ ...base, monthlyOverpayment: 200 })!;
    expect(r.monthsWith).toBe(227);
    expect(r.monthsSaved).toBe(73);
    expect(r.interestSaved).toBe(36_281.11);
    expect(r.firstYearOverpaymentPercent).toBeCloseTo(1.2, 5);
  });

  it("£10,000 lump sum now", () => {
    const r = overpayment({ ...base, lumpSum: 10_000 })!;
    expect(r.monthsSaved).toBe(26);
    expect(r.interestSaved).toBe(19_300.83);
    expect(r.firstYearOverpaymentPercent).toBe(5);
  });

  it("both together save more than either alone", () => {
    const r = overpayment({ ...base, monthlyOverpayment: 200, lumpSum: 10_000 })!;
    expect(r.monthsWith).toBe(210);
    expect(r.interestSaved).toBe(48_930.11);
  });

  it("yearly balances fall faster with overpayments and reach zero early", () => {
    const r = overpayment({ ...base, monthlyOverpayment: 200 })!;
    expect(r.years).toHaveLength(25);
    expect(r.years[0].balanceWith).toBeLessThan(r.years[0].balanceWithout);
    expect(r.years[19].balanceWith).toBe(0); // paid off in month 227
    expect(r.years[24].balanceWithout).toBe(0);
  });

  it("0% rate and invalid input", () => {
    expect(overpayment({ ...base, annualRate: 0, monthlyOverpayment: 0 })!.interestWithout).toBe(0);
    expect(overpayment({ ...base, lumpSum: 200_000 })).toBeNull();
    expect(overpayment({ ...base, monthlyOverpayment: -1 })).toBeNull();
    expect(overpayment({ ...base, remainingYears: 0 })).toBeNull();
  });
});
