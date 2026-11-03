import { describe, expect, it } from "vitest";
import { firstTimeBuyer, type FirstTimeBuyerInput } from "./firstTimeBuyer";

const base: FirstTimeBuyerInput = {
  price: 250_000,
  deposit: 25_000,
  incomes: [55_000],
  annualRate: 4.5,
  years: 30,
};
const run = (patch: Partial<FirstTimeBuyerInput> = {}) => firstTimeBuyer({ ...base, ...patch })!;

describe("firstTimeBuyer", () => {
  it("£250,000 home, 10% deposit, 4.5% over 30 years", () => {
    const r = run();
    expect(r.loanAmount).toBe(225_000);
    expect(r.ltv).toBe(90);
    expect(r.depositPercent).toBe(10);
    // Standard amortization: 225,000 × 0.00375 ÷ (1 − 1.00375^−360) = 1,140.04
    expect(r.monthlyPayment).toBe(1_140.04);
    expect(r.upfrontCash).toBe(25_000);
  });

  it("deposit targets for 5%, 10% and 15%", () => {
    expect(run().depositTargets).toEqual([
      { percent: 5, deposit: 12_500, loan: 237_500, monthlyPayment: 1_203.38 },
      { percent: 10, deposit: 25_000, loan: 225_000, monthlyPayment: 1_140.04 },
      { percent: 15, deposit: 37_500, loan: 212_500, monthlyPayment: 1_076.71 },
    ]);
  });

  it("borrowing estimate at 4 to 4.5 times combined income", () => {
    const single = run();
    expect(single.borrowing).toEqual({ low: 220_000, high: 247_500 });
    expect(single.borrowingStatus).toBe("stretch"); // 225,000 is between the two
    expect(run({ incomes: [40_000, 35_000] }).borrowing).toEqual({ low: 300_000, high: 337_500 });
    expect(run({ incomes: [70_000] }).borrowingStatus).toBe("within");
    expect(run({ incomes: [30_000] }).borrowingStatus).toBe("above");
  });

  it("Stamp Duty with first-time buyer relief (England and NI)", () => {
    // Up to £300,000: nothing. A home mover would pay 2% of £125,000-£250,000 = £2,500.
    expect(run().stampDuty).toBe(0);
    expect(run().stampDutyWithoutRelief).toBe(2_500);
    // £350,000: 5% of £50,000 = £2,500 (mover: £2,500 + 5% of £100,000 = £7,500).
    const r = run({ price: 350_000, deposit: 35_000 });
    expect(r.stampDuty).toBe(2_500);
    expect(r.stampDutyWithoutRelief).toBe(7_500);
    expect(r.upfrontCash).toBe(37_500);
  });

  it("no relief above £500,000: standard rates on the whole price", () => {
    const r = run({ price: 520_000, deposit: 52_000 });
    expect(r.reliefApplies).toBe(false);
    expect(r.stampDuty).toBe(16_000); // 2,500 + 5% × 270,000
    expect(r.stampDuty).toBe(r.stampDutyWithoutRelief);
  });

  it("0% interest: loan ÷ months", () => {
    expect(run({ annualRate: 0, years: 25 }).monthlyPayment).toBe(750);
  });

  it("rejects invalid input", () => {
    expect(firstTimeBuyer({ ...base, price: 0 })).toBeNull();
    expect(firstTimeBuyer({ ...base, deposit: 250_000 })).toBeNull();
    expect(firstTimeBuyer({ ...base, deposit: -1 })).toBeNull();
    expect(firstTimeBuyer({ ...base, incomes: [NaN] })).toBeNull();
    expect(firstTimeBuyer({ ...base, years: 2.5 })).toBeNull();
    expect(firstTimeBuyer({ ...base, annualRate: -1 })).toBeNull();
  });
});
