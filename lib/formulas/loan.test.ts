import { describe, expect, it } from "vitest";
import {
  amortizationSchedule,
  calculateMonthlyPayment,
  loanForPayment,
  totalInterest,
  yearlySummary,
} from "./loan";

// Reference values match standard amortization tables / bank calculators (rounded to cents).
describe("calculateMonthlyPayment", () => {
  it.each([
    [10_000, 5, 36, 299.71],
    [25_000, 7, 60, 495.03],
    [200_000, 6, 360, 1199.1],
    [300_000, 6.5, 360, 1896.2],
    [1_000, 12, 12, 88.85],
  ])("%d at %d%% for %d months → %d", (principal, rate, months, expected) => {
    expect(calculateMonthlyPayment(principal, rate, months)).toBeCloseTo(expected, 2);
  });

  it("divides evenly at 0% interest", () => {
    expect(calculateMonthlyPayment(100_000, 0, 120)).toBeCloseTo(833.33, 2);
  });

  it("returns 0 for a zero principal", () => {
    expect(calculateMonthlyPayment(0, 5, 60)).toBe(0);
  });

  it.each([
    [-1000, 5, 60],
    [1000, -1, 60],
    [1000, 5, 0],
    [1000, 5, 12.5],
    [NaN, 5, 60],
    [1000, Infinity, 60],
  ])("returns NaN for invalid input (%d, %d, %d)", (p, r, n) => {
    expect(calculateMonthlyPayment(p, r, n)).toBeNaN();
  });
});

describe("totalInterest", () => {
  it("is the schedule interest in whole cents (final payment adjusted)", () => {
    expect(totalInterest(200_000, 6, 360)).toBe(231_677.04);
    expect(totalInterest(20_000, 7, 60)).toBe(3_761.48);
  });

  it("is zero at 0% and NaN for invalid input", () => {
    expect(totalInterest(12_000, 0, 24)).toBe(0);
    expect(totalInterest(12_000, 5, -1)).toBeNaN();
  });
});

describe("amortizationSchedule", () => {
  const schedule = amortizationSchedule(20_000, 7, 60);

  it("has one row per month and ends at a zero balance", () => {
    expect(schedule).toHaveLength(60);
    expect(schedule.at(-1)?.balance).toBe(0);
  });

  it("splits the first payment correctly", () => {
    const first = schedule[0];
    expect(first.interest).toBeCloseTo(116.67, 2);
    expect(first.principal).toBe(279.35);
    expect(first.balance).toBe(19_720.65);
  });

  it("repays exactly the principal and the total interest", () => {
    const principal = schedule.reduce((s, r) => s + r.principal, 0);
    const interest = schedule.reduce((s, r) => s + r.interest, 0);
    expect(principal).toBeCloseTo(20_000, 6);
    expect(interest).toBeCloseTo(totalInterest(20_000, 7, 60), 6);
  });

  it("charges no interest at 0%", () => {
    const zero = amortizationSchedule(1_200, 0, 12);
    expect(zero.every((r) => r.interest === 0 && Math.abs(r.principal - 100) < 1e-9)).toBe(true);
  });

  it("is empty for invalid input", () => {
    expect(amortizationSchedule(1000, 5, 0)).toEqual([]);
  });
});

describe("yearlySummary", () => {
  it("groups months into years with a shorter final year", () => {
    const years = yearlySummary(amortizationSchedule(10_000, 5, 30));
    expect(years.map((y) => y.months.length)).toEqual([12, 12, 6]);
    expect(years.at(-1)?.balance).toBe(0);
  });

  it("matches the end-of-year-1 balance of the monthly schedule", () => {
    const years = yearlySummary(amortizationSchedule(20_000, 7, 60));
    expect(years[0].balance).toBe(16_538.1);
    expect(years[0].interest + years[0].principal).toBeCloseTo(years[0].payment, 6);
  });
});

describe("rounding", () => {
  const cents = (n: number) => Math.round(n * 100);

  it("pays the rounded payment every month except an adjusted final one", () => {
    const rows = amortizationSchedule(20_000, 7, 60);
    expect(rows.slice(0, -1).every((r) => r.payment === 396.02)).toBe(true);
    expect(rows.at(-1)?.payment).toBe(396.3);
  });

  it("keeps every row in whole cents and principal + interest = payment", () => {
    for (const r of amortizationSchedule(320_000, 6.5, 360)) {
      expect(cents(r.interest) / 100).toBe(r.interest);
      expect(cents(r.principal) + cents(r.interest)).toBe(cents(r.payment));
    }
  });

  it("makes yearly totals add up exactly to the loan and the total interest", () => {
    const years = yearlySummary(amortizationSchedule(10_000, 5, 36));
    expect(years[0].payment).toBe(3_596.52);
    expect(cents(years[0].principal) + cents(years[0].interest)).toBe(cents(years[0].payment));
    const principal = years.reduce((s, y) => s + cents(y.principal), 0);
    const interest = years.reduce((s, y) => s + cents(y.interest), 0);
    expect(principal).toBe(cents(10_000));
    expect(interest).toBe(cents(totalInterest(10_000, 5, 36)));
  });
});

describe("loanForPayment", () => {
  it("inverts the payment formula", () => {
    // $2,022.62 is the payment on $320,000 at 6.5% for 30 years.
    expect(loanForPayment(2_022.62, 6.5, 360)).toBe(320_000);
  });

  it("never exceeds the budget once the payment is rounded to cents", () => {
    for (const budget of [1_500, 2_000, 3_000]) {
      const loan = loanForPayment(budget, 6.5, 360);
      expect(calculateMonthlyPayment(loan, 6.5, 360)).toBeLessThanOrEqual(budget);
      expect(calculateMonthlyPayment(loan + 100, 6.5, 360)).toBeGreaterThan(budget);
    }
  });

  it("0% rate is payment × months", () => {
    expect(loanForPayment(1_000, 0, 120)).toBe(120_000);
  });

  it("rejects invalid input", () => {
    expect(loanForPayment(-1, 6, 360)).toBeNaN();
    expect(loanForPayment(1_000, 6, 0)).toBeNaN();
    expect(loanForPayment(NaN, 6, 360)).toBeNaN();
  });
});
