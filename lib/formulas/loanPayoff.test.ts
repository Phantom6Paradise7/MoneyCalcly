import { describe, expect, it } from "vitest";
import { compareLoanPayoff, loanPaymentDate } from "./loanPayoff";

const sample = {
  balance: 1_000,
  annualRate: 12,
  basis: { payment: 510 },
  extraMonthly: 0,
  lumpSum: 0,
  fee: 0,
};

describe("fixed-rate loan payoff", () => {
  it("reconciles an independently calculated two-payment loan to the cent", () => {
    const result = compareLoanPayoff(sample)!;
    expect(result.baseline).toEqual([
      { month: 1, payment: 510, principal: 500, interest: 10, balance: 500 },
      { month: 2, payment: 505, principal: 500, interest: 5, balance: 0 },
    ]);
    expect(result.accelerated).toEqual(result.baseline);
    expect(result.interestSaved).toBe(0);
  });

  it("applies a lump sum before interest and excludes a fee from the schedule", () => {
    const result = compareLoanPayoff({ ...sample, lumpSum: 500, fee: 20 })!;
    expect(result.accelerated).toEqual([
      { month: 1, payment: 505, principal: 500, interest: 5, balance: 0 },
    ]);
    expect(result.monthsSaved).toBe(1);
    expect(result.interestSaved).toBe(10);
    expect(result.netSavings).toBe(-10);
  });

  it("calculates zero interest without a division by zero and cuts a one-year term in half", () => {
    const result = compareLoanPayoff({
      ...sample,
      balance: 1_200,
      annualRate: 0,
      basis: { months: 12 },
      extraMonthly: 100,
    })!;
    expect(result.payment).toBe(100);
    expect(result.baseline).toHaveLength(12);
    expect(result.accelerated).toHaveLength(6);
    expect(result.baselineInterest).toBe(0);
    expect(result.interestSaved).toBe(0);
  });

  it("adjusts the final cent in a term-based schedule", () => {
    const result = compareLoanPayoff({
      ...sample,
      balance: 100,
      annualRate: 0,
      basis: { months: 3 },
    })!;
    expect(result.baseline.map((row) => row.payment)).toEqual([33.33, 33.33, 33.34]);
    expect(result.accelerated).toEqual(result.baseline);
  });

  it("caps the final payment instead of overcharging the extra amount", () => {
    const result = compareLoanPayoff({ ...sample, extraMonthly: 1_500 })!;
    expect(result.accelerated).toEqual([
      { month: 1, payment: 1_010, principal: 1_000, interest: 10, balance: 0 },
    ]);
    expect(result.interestSaved).toBe(5);
  });

  it("handles an immediate settlement without creating a scheduled installment", () => {
    const result = compareLoanPayoff({ ...sample, lumpSum: 1_000 })!;
    expect(result.accelerated).toEqual([]);
    expect(result.acceleratedInterest).toBe(0);
    expect(result.monthsSaved).toBe(2);
  });

  it("matches the independently reconciled auto example", () => {
    const result = compareLoanPayoff({
      balance: 20_000,
      annualRate: 6,
      basis: { months: 48 },
      extraMonthly: 100,
      lumpSum: 1_000,
      fee: 0,
    })!;
    expect(result.baseline).toHaveLength(48);
    expect(result.accelerated).toHaveLength(37);
    expect(result.baselineInterest).toBe(2_545.66);
    expect(result.acceleratedInterest).toBe(1_837.99);
    expect(result.interestSaved).toBe(707.67);
  });

  it.each([
    { annualRate: Number.NaN },
    { extraMonthly: -1 },
    { lumpSum: 1_001 },
    { basis: { months: 12.5 } },
    { basis: { payment: 10 } },
    { annualRate: 0, basis: { payment: 1 } },
  ])("rejects unsupported inputs %o", (patch) => {
    expect(compareLoanPayoff({ ...sample, ...patch })).toBeNull();
  });
});

describe("loan payment dates", () => {
  it.each([
    ["2027-01-31", 1, "2027-01-31"],
    ["2027-01-31", 2, "2027-02-28"],
    ["2027-01-31", 3, "2027-03-31"],
    ["2028-01-31", 2, "2028-02-29"],
    ["2028-12-30", 3, "2029-02-28"],
    ["2027-02-29", 1, null],
    ["2027-01-31", 0, null],
  ])("uses the original due day where available for %s, payment %s", (date, payment, expected) => {
    expect(loanPaymentDate(date, payment)).toBe(expected);
  });
});
