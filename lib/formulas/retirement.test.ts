import { describe, expect, it } from "vitest";
import { employeeDeferralLimit, US_401K } from "@/lib/data/us-retirement";
import { rrspNewRoom } from "@/lib/data/canada";
import { project401k, projectRrsp, type FourOhOneKInput, type RrspInput } from "./retirement";

const k: FourOhOneKInput = {
  age: 30,
  retirementAge: 65,
  salary: 70_000,
  salaryGrowth: 3,
  contributionPercent: 6,
  matchRate: 50,
  matchLimitPercent: 6,
  currentBalance: 10_000,
  annualReturn: 7,
};

describe("401(k) projection", () => {
  it("uses the 2026 IRS limits by age", () => {
    expect(US_401K.year).toBe(2026);
    expect(employeeDeferralLimit(30)).toBe(24_500);
    expect(employeeDeferralLimit(55)).toBe(32_500);
    expect(employeeDeferralLimit(61)).toBe(35_750);
    expect(employeeDeferralLimit(64)).toBe(32_500);
  });

  it("calculates the employer match on contributions up to the match limit", () => {
    const r = project401k(k);
    expect(r?.years[0]).toMatchObject({ yourContribution: 4_200, employerContribution: 2_100 });
    const above = project401k({
      ...k,
      contributionPercent: 10,
      matchRate: 100,
      matchLimitPercent: 4,
    });
    expect(above?.years[0].employerContribution).toBe(2_800); // 100% of the first 4%
  });

  it("projects the balance at retirement and splits it into its sources", () => {
    const r = project401k(k)!;
    expect(r.finalBalance).toBe(1_384_390.12);
    expect(r.yourContributions).toBe(253_940.76);
    expect(r.employerContributions).toBe(126_970.37);
    expect(r.finalBalance).toBeCloseTo(
      k.currentBalance + r.yourContributions + r.employerContributions + r.growth,
      6,
    );
  });

  it("grows a lump sum by exactly the yearly return", () => {
    const r = project401k({ ...k, retirementAge: 31, salary: 0, contributionPercent: 0 });
    expect(r?.finalBalance).toBe(10_700);
  });

  it("adds contributions without growth at a 0% return", () => {
    const r = project401k({
      ...k,
      age: 40,
      retirementAge: 42,
      salaryGrowth: 0,
      annualReturn: 0,
      currentBalance: 1_000,
    });
    expect(r?.finalBalance).toBe(13_600); // 1,000 + 2 × (4,200 + 2,100)
  });

  it("caps contributions at the IRS limit and flags it", () => {
    const r = project401k({ ...k, salary: 300_000, contributionPercent: 10, salaryGrowth: 0 })!;
    expect(r.firstYearContribution).toBe(30_000);
    expect(r.firstYearLimit).toBe(24_500);
    expect(r.capped).toBe(true);
    expect(r.years[0].yourContribution).toBe(24_500);
    // Catch-up at 55 makes the same contribution fit.
    expect(
      project401k({ ...k, age: 55, salary: 300_000, contributionPercent: 10, salaryGrowth: 0 })
        ?.capped,
    ).toBe(false);
  });

  it("rejects invalid input", () => {
    expect(project401k({ ...k, retirementAge: 30 })).toBeNull();
    expect(project401k({ ...k, contributionPercent: 120 })).toBeNull();
    expect(project401k({ ...k, salary: NaN })).toBeNull();
  });
});

const rr: RrspInput = {
  currentBalance: 25_000,
  yearlyContribution: 6_000,
  years: 25,
  annualReturn: 6,
  marginalTaxRate: 30,
  previousYearIncome: 75_000,
  unusedRoom: 0,
};

describe("RRSP projection", () => {
  it("projects future value with year-end contributions", () => {
    const r = projectRrsp(rr)!;
    // 25,000 × 1.06^25 + 6,000 × ((1.06^25 − 1) ÷ 0.06)
    const expected = 25_000 * 1.06 ** 25 + 6_000 * ((1.06 ** 25 - 1) / 0.06);
    expect(r.futureValue).toBeCloseTo(expected, 1);
    expect(r.futureValue).toBe(436_483.84);
    expect(r.totalContributions).toBe(150_000);
    expect(r.growth).toBe(261_483.84);
  });

  it("estimates the tax refund at the marginal rate", () => {
    const r = projectRrsp(rr)!;
    expect(r.yearlyTaxRefund).toBe(1_800);
    expect(r.totalTaxRefunds).toBe(45_000);
  });

  it("limits new room to 18% of last year's income, up to the 2026 maximum", () => {
    expect(rrspNewRoom(75_000)).toBe(13_500);
    expect(rrspNewRoom(250_000)).toBe(33_810);
    expect(projectRrsp(rr)?.contributionRoom).toBe(13_500);
  });

  it("flags contributions above the available room, counting unused room", () => {
    expect(projectRrsp({ ...rr, yearlyContribution: 20_000 })?.overContribution).toBe(6_500);
    expect(
      projectRrsp({ ...rr, yearlyContribution: 20_000, unusedRoom: 10_000 })?.overContribution,
    ).toBe(0);
  });

  it("adds contributions without growth at 0%", () => {
    expect(projectRrsp({ ...rr, years: 5, annualReturn: 0 })?.futureValue).toBe(55_000);
  });

  it("rejects invalid input", () => {
    expect(projectRrsp({ ...rr, years: 0 })).toBeNull();
    expect(projectRrsp({ ...rr, marginalTaxRate: 101 })).toBeNull();
    expect(projectRrsp({ ...rr, yearlyContribution: -1 })).toBeNull();
  });
});
