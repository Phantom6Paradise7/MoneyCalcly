import { describe, expect, it } from "vitest";
import {
  compoundGrowth,
  effectiveMonthlyRate,
  inflationImpact,
  monthsBetween,
  requiredMonthlySaving,
} from "./growth";

describe("effectiveMonthlyRate", () => {
  it("is r/12 for monthly compounding", () => {
    expect(effectiveMonthlyRate(6, "monthly")).toBeCloseTo(0.005, 12);
  });

  it("compounds to the same yearly growth as the stated frequency", () => {
    expect(Math.pow(1 + effectiveMonthlyRate(5, "yearly"), 12)).toBeCloseTo(1.05, 12);
    expect(Math.pow(1 + effectiveMonthlyRate(5, "daily"), 12)).toBeCloseTo(
      Math.pow(1 + 0.05 / 365, 365),
      12,
    );
  });
});

describe("compoundGrowth", () => {
  const lump = (compounding: "yearly" | "monthly" | "daily") =>
    compoundGrowth({
      principal: 10_000,
      monthlyContribution: 0,
      annualRate: 5,
      years: 10,
      compounding,
    })?.finalBalance;

  // $10,000 at 5% for 10 years, standard reference values.
  it.each([
    ["yearly", 16_288.95],
    ["monthly", 16_470.09],
    ["daily", 16_486.65],
  ] as const)("lump sum compounded %s → %d", (compounding, expected) => {
    expect(lump(compounding)).toBeCloseTo(expected, 2);
  });

  it("matches the closed-form future value with monthly contributions", () => {
    const r = compoundGrowth({
      principal: 10_000,
      monthlyContribution: 200,
      annualRate: 5,
      years: 10,
      compounding: "monthly",
    });
    expect(r?.finalBalance).toBeCloseTo(47_526.55, 2);
    expect(r?.totalContributions).toBe(34_000);
    expect(r?.interestEarned).toBeCloseTo(13_526.55, 2);
  });

  it("returns one row per year that ends at the final balance", () => {
    const r = compoundGrowth({
      principal: 1_000,
      monthlyContribution: 50,
      annualRate: 6,
      years: 5,
      compounding: "monthly",
    });
    expect(r?.yearly.map((y) => y.year)).toEqual([1, 2, 3, 4, 5]);
    expect(r?.yearly.at(-1)?.balance).toBe(r?.finalBalance);
    expect(r?.yearly[0].contributions).toBe(1_600);
  });

  it("earns nothing at 0%", () => {
    const r = compoundGrowth({
      principal: 1_000,
      monthlyContribution: 100,
      annualRate: 0,
      years: 1,
      compounding: "daily",
    });
    expect(r?.finalBalance).toBeCloseTo(2_200, 9);
    expect(r?.interestEarned).toBeCloseTo(0, 9);
  });

  it("rejects invalid input", () => {
    const ok = { principal: 1, monthlyContribution: 0, annualRate: 5, years: 1 } as const;
    expect(compoundGrowth({ ...ok, years: 0, compounding: "monthly" })).toBeNull();
    expect(compoundGrowth({ ...ok, years: 2.5, compounding: "monthly" })).toBeNull();
    expect(compoundGrowth({ ...ok, annualRate: -1, compounding: "monthly" })).toBeNull();
    expect(compoundGrowth({ ...ok, principal: NaN, compounding: "monthly" })).toBeNull();
  });
});

describe("requiredMonthlySaving", () => {
  it("finds the deposit that reaches the goal with interest", () => {
    const r = requiredMonthlySaving({
      goal: 30_000,
      currentSavings: 5_000,
      annualRate: 4.5,
      months: 48,
    });
    expect(r?.monthlySaving).toBeCloseTo(457.59, 2);
    expect(r?.totalDeposits).toBeCloseTo(21_964.18, 1);
    expect(r?.interestEarned).toBeCloseTo(3_035.82, 1);
  });

  it("matches other reference cases", () => {
    expect(
      requiredMonthlySaving({ goal: 20_000, currentSavings: 2_000, annualRate: 4, months: 36 })
        ?.monthlySaving,
    ).toBeCloseTo(464.77, 2);
    expect(
      requiredMonthlySaving({ goal: 10_000, currentSavings: 0, annualRate: 5, months: 12 })
        ?.monthlySaving,
    ).toBeCloseTo(814.41, 2);
  });

  it("divides evenly at 0%", () => {
    expect(
      requiredMonthlySaving({ goal: 20_000, currentSavings: 2_000, annualRate: 0, months: 36 })
        ?.monthlySaving,
    ).toBeCloseTo(500, 9);
  });

  it("needs nothing more when current savings already grow past the goal", () => {
    const r = requiredMonthlySaving({
      goal: 10_000,
      currentSavings: 9_900,
      annualRate: 5,
      months: 24,
    });
    expect(r?.monthlySaving).toBe(0);
    expect(r?.currentSavingsGrowTo).toBeGreaterThan(10_000);
  });

  it("rejects a past date or invalid amounts", () => {
    expect(
      requiredMonthlySaving({ goal: 1_000, currentSavings: 0, annualRate: 5, months: 0 }),
    ).toBeNull();
    expect(
      requiredMonthlySaving({ goal: 0, currentSavings: 0, annualRate: 5, months: 12 }),
    ).toBeNull();
    expect(
      requiredMonthlySaving({ goal: 1_000, currentSavings: -1, annualRate: 5, months: 12 }),
    ).toBeNull();
  });
});

describe("monthsBetween", () => {
  it("counts whole calendar months", () => {
    expect(monthsBetween({ year: 2026, month: 11 }, { year: 2030, month: 11 })).toBe(48);
    expect(monthsBetween({ year: 2026, month: 11 }, { year: 2027, month: 2 })).toBe(3);
    expect(monthsBetween({ year: 2026, month: 11 }, { year: 2026, month: 10 })).toBe(-1);
  });
});

describe("inflationImpact", () => {
  it("projects future cost and purchasing power", () => {
    const r = inflationImpact(1_000, 3, 10);
    expect(r?.futureCost).toBeCloseTo(1_343.92, 2);
    expect(r?.purchasingPower).toBeCloseTo(744.09, 2);
    expect(r?.purchasingPowerLost).toBeCloseTo(25.59, 2);
    expect(r?.yearly).toHaveLength(10);
  });

  it("matches other reference cases", () => {
    expect(inflationImpact(50_000, 3, 20)?.futureCost).toBeCloseTo(90_305.56, 2);
    expect(inflationImpact(100, 2, 10)?.futureCost).toBeCloseTo(121.9, 2);
  });

  it("leaves values unchanged at 0% and handles deflation", () => {
    expect(inflationImpact(500, 0, 5)?.futureCost).toBe(500);
    expect(inflationImpact(100, -2, 1)?.futureCost).toBeCloseTo(98, 9);
  });

  it("rejects invalid input", () => {
    expect(inflationImpact(100, 3, 0)).toBeNull();
    expect(inflationImpact(-1, 3, 5)).toBeNull();
    expect(inflationImpact(100, -100, 5)).toBeNull();
  });
});
