import { describe, expect, it } from "vitest";
import { calculateMortgage, downPaymentAmount, ukMortgage } from "./mortgage";

describe("downPaymentAmount", () => {
  it("converts a percentage or passes an amount through", () => {
    expect(downPaymentAmount(400_000, 20, "percent")).toBe(80_000);
    expect(downPaymentAmount(400_000, 25_000, "amount")).toBe(25_000);
  });

  it("caps at the home price and rejects negatives", () => {
    expect(downPaymentAmount(300_000, 150, "percent")).toBe(300_000);
    expect(downPaymentAmount(300_000, -1, "amount")).toBeNaN();
  });
});

describe("calculateMortgage", () => {
  // Reference values match standard mortgage tables (rounded to cents).
  it.each([
    [312_500, 62_500, 7, 30, 1663.26], // $250k loan at 7%, 30 years
    [375_000, 75_000, 6, 15, 2531.57], // $300k loan at 6%, 15 years
    [400_000, 80_000, 6.5, 30, 2022.62], // $320k loan at 6.5%, 30 years
  ])("P&I for %d home, %d down, %d%%, %d yrs → %d", (price, down, rate, years, expected) => {
    const r = calculateMortgage({ homePrice: price, downPayment: down, annualRate: rate, years });
    expect(r?.principalAndInterest).toBeCloseTo(expected, 2);
  });

  it("adds monthly tax, insurance, PMI and HOA to the total", () => {
    const r = calculateMortgage({
      homePrice: 400_000,
      downPayment: 80_000,
      annualRate: 6.5,
      years: 30,
      propertyTaxYear: 4_800,
      insuranceYear: 1_800,
      pmiYear: 0,
      hoaYear: 1_200,
    });
    expect(r?.propertyTax).toBe(400);
    expect(r?.insurance).toBe(150);
    expect(r?.hoa).toBe(100);
    expect(r?.totalMonthly).toBeCloseTo(2022.62 + 400 + 150 + 100, 2);
    expect(r?.loanAmount).toBe(320_000);
    expect(r?.downPaymentPercent).toBe(20);
    expect(r?.totalInterest).toBe(408_140.64);
  });

  it("finds the month PMI reaches 78% loan-to-value", () => {
    const r = calculateMortgage({
      homePrice: 400_000,
      downPayment: 40_000,
      annualRate: 6.5,
      years: 30,
      pmiYear: 1_800,
    });
    expect(r?.pmi).toBe(150);
    expect(r?.pmiEndMonth).toBe(109);
  });

  it("reports PMI ending immediately when the loan already starts at or below 78% LTV", () => {
    const r = calculateMortgage({
      homePrice: 400_000,
      downPayment: 100_000,
      annualRate: 6.5,
      years: 30,
      pmiYear: 1_200,
    });
    expect(r?.pmiEndMonth).toBe(0);
  });

  it("handles 0% interest and a 100% down payment", () => {
    expect(
      calculateMortgage({ homePrice: 360_000, downPayment: 0, annualRate: 0, years: 30 })
        ?.principalAndInterest,
    ).toBeCloseTo(1000, 6);
    const cash = calculateMortgage({
      homePrice: 200_000,
      downPayment: 200_000,
      annualRate: 6,
      years: 30,
      insuranceYear: 1_200,
    });
    expect(cash?.principalAndInterest).toBe(0);
    expect(cash?.totalMonthly).toBe(100);
  });

  it("returns null for invalid input", () => {
    expect(
      calculateMortgage({ homePrice: 0, downPayment: 0, annualRate: 6, years: 30 }),
    ).toBeNull();
    expect(
      calculateMortgage({ homePrice: 300_000, downPayment: 400_000, annualRate: 6, years: 30 }),
    ).toBeNull();
    expect(
      calculateMortgage({ homePrice: 300_000, downPayment: 0, annualRate: -1, years: 30 }),
    ).toBeNull();
  });
});

describe("ukMortgage", () => {
  it("calculates a repayment mortgage with LTV", () => {
    const r = ukMortgage(300_000, 30_000, 4.5, 25, "repayment");
    expect(r).toMatchObject({
      loanAmount: 270_000,
      monthlyPayment: 1_500.75,
      totalInterest: 180_223.69,
    });
    expect(r?.ltv).toBe(90);
    expect(r?.schedule).toHaveLength(300);
    expect(r?.schedule.at(-1)?.balance).toBe(0);
  });

  it("calculates interest-only payments and leaves the loan to repay", () => {
    expect(ukMortgage(300_000, 30_000, 4.5, 25, "interest-only")).toMatchObject({
      monthlyPayment: 1_012.5,
      totalInterest: 303_750,
      balanceAtEnd: 270_000,
    });
  });

  it("charges more interest on longer terms and higher rates", () => {
    expect(ukMortgage(300_000, 30_000, 4.5, 30, "repayment")?.monthlyPayment).toBe(1_368.05);
    expect(ukMortgage(300_000, 30_000, 5, 25, "repayment")?.monthlyPayment).toBe(1_578.39);
  });

  it("handles a 0% rate and a full cash purchase", () => {
    expect(ukMortgage(240_000, 0, 0, 20, "repayment")?.monthlyPayment).toBe(1_000);
    expect(ukMortgage(240_000, 240_000, 4, 20, "repayment")?.ltv).toBe(0);
  });

  it("rejects invalid input", () => {
    expect(ukMortgage(0, 0, 4, 25, "repayment")).toBeNull();
    expect(ukMortgage(200_000, 250_000, 4, 25, "repayment")).toBeNull();
    expect(ukMortgage(200_000, 20_000, 4, 0, "repayment")).toBeNull();
  });
});
