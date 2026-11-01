import { describe, expect, it } from "vitest";
import {
  amortizationSchedule,
  calculateMonthlyPayment,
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
  it("matches payment × months − principal", () => {
    expect(totalInterest(200_000, 6, 360)).toBeCloseTo(231_676.38, 1);
    expect(totalInterest(20_000, 7, 60)).toBeCloseTo(3_761.44, 1);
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
    expect(first.principal).toBeCloseTo(279.36, 2);
    expect(first.balance).toBeCloseTo(19_720.64, 2);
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
    expect(years[0].balance).toBeCloseTo(16_538.04, 2);
    expect(years[0].interest + years[0].principal).toBeCloseTo(years[0].payment, 6);
  });
});
