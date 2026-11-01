import { describe, expect, it } from "vitest";
import { rentVsBuy, type RentVsBuyInput } from "./rentVsBuy";

const base: RentVsBuyInput = {
  monthlyRent: 2_400,
  rentIncrease: 3,
  homePrice: 400_000,
  downPaymentPercent: 20,
  mortgageRate: 6.5,
  termYears: 30,
  yearsStaying: 10,
  homeAppreciation: 3,
  propertyTaxRate: 1.1,
  maintenanceRate: 1.5,
  closingCostRate: 3,
  sellingCostRate: 6,
  investmentReturn: 6,
};

// A world with no interest, growth, taxes or fees: owning and renting must come out even when
// rent is 0, because the renter invests exactly what the owner pays toward principal.
const neutral: RentVsBuyInput = {
  ...base,
  monthlyRent: 0,
  rentIncrease: 0,
  mortgageRate: 0,
  homeAppreciation: 0,
  propertyTaxRate: 0,
  maintenanceRate: 0,
  closingCostRate: 0,
  sellingCostRate: 0,
  investmentReturn: 0,
};

describe("rent vs buy", () => {
  it("compares the default scenario: buying wins after a break-even year", () => {
    const r = rentVsBuy(base);
    expect(r?.monthlyMortgage).toBe(2_022.62);
    expect(r?.downPayment).toBe(80_000);
    expect(r?.closingCosts).toBe(12_000);
    expect(r?.firstMonthOwnerCost).toBeCloseTo(2_889.29, 2); // 2,022.62 + 400,000 × 2.6% ÷ 12
    expect(r?.cheaper).toBe("buy");
    expect(r?.breakEvenYear).toBe(8);
    expect(r?.years).toHaveLength(10);
  });

  it("comes out exactly even in a world with no costs, growth or interest", () => {
    const r = rentVsBuy(neutral);
    expect(r?.advantage).toBe(0);
    expect(r?.cheaper).toBe("same");
    expect(r?.breakEvenYear).toBe(1);
  });

  it("favors renting for short stays because of buying and selling costs", () => {
    const short = rentVsBuy({ ...base, yearsStaying: 3 });
    expect(short?.cheaper).toBe("rent");
    expect(short?.breakEvenYear).toBeNull();
  });

  it("moves in buying's favor as home appreciation rises", () => {
    const low = rentVsBuy({ ...base, homeAppreciation: 1 });
    const high = rentVsBuy({ ...base, homeAppreciation: 5 });
    expect(high!.advantage).toBeGreaterThan(low!.advantage);
  });

  it("moves in renting's favor as investment returns rise", () => {
    const low = rentVsBuy({ ...base, investmentReturn: 3 });
    const high = rentVsBuy({ ...base, investmentReturn: 9 });
    expect(low!.advantage).toBeGreaterThan(high!.advantage);
  });

  it("handles a cash purchase with no mortgage", () => {
    const r = rentVsBuy({ ...base, downPaymentPercent: 100 });
    expect(r?.monthlyMortgage).toBe(0);
    expect(r?.years.at(-1)?.mortgageBalance).toBe(0);
  });

  it("rejects invalid input", () => {
    expect(rentVsBuy({ ...base, yearsStaying: 0 })).toBeNull();
    expect(rentVsBuy({ ...base, homePrice: 0 })).toBeNull();
    expect(rentVsBuy({ ...base, downPaymentPercent: 120 })).toBeNull();
    expect(rentVsBuy({ ...base, mortgageRate: NaN })).toBeNull();
  });
});
