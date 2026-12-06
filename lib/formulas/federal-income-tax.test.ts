import { describe, expect, it } from "vitest";
import { estimateFederalIncomeTax } from "./federal-income-tax";

describe("standard-deduction federal income tax estimates", () => {
  it.each([
    [50_000, 3_752],
    [75_000, 7_389.5],
    [100_000, 12_889.5],
  ])("reproduces the 2027 single estimate for %s of ordinary income", (income, tax) =>
    expect(estimateFederalIncomeTax(2027, "single", income)?.tax).toBe(tax),
  );
  it("uses the correct filing-status deduction and the published boundary tax", () => {
    expect(estimateFederalIncomeTax(2027, "married", 137_250)).toEqual({
      standardDeduction: 33_200,
      taxableIncome: 104_050,
      tax: 11_974,
    });
    expect(estimateFederalIncomeTax(2027, "head", 94_575)?.tax).toBe(7_993);
    expect(estimateFederalIncomeTax(2026, "single", 75_000)?.tax).toBe(7_670);
  });
  it("floors taxable income at zero and rejects negative or non-finite income", () => {
    expect(estimateFederalIncomeTax(2027, "single", 12_000)?.tax).toBe(0);
    expect(estimateFederalIncomeTax(2027, "single", -1)).toBeNull();
    expect(estimateFederalIncomeTax(2027, "single", Infinity)).toBeNull();
  });
});
