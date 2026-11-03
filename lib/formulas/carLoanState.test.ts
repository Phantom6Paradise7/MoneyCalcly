import { describe, expect, it } from "vitest";
import { getUsState } from "@/lib/data/us-states";
import { calculateStateCarLoan, type StateCarLoanInput } from "./carLoan";

// $35,000 car, $5,000 down, $10,000 trade-in, 7% APR for 60 months unless stated. Tax figures are
// worked by hand from each state's rules (lib/data/us-states); payments use the loan formula.
const base: StateCarLoanInput = {
  price: 35_000,
  downPayment: 5_000,
  tradeIn: 10_000,
  rebate: 0,
  localRate: 0,
  isNew: true,
  annualRate: 7,
  months: 60,
};
const run = (state: string, patch: Partial<StateCarLoanInput> = {}) =>
  calculateStateCarLoan({ ...base, ...patch }, getUsState(state)!.vehicleTax)!;

describe("California: no trade-in credit, manufacturer rebates taxed", () => {
  it("taxes the full price at 7.25% + 3% district (Los Angeles 10.25%)", () => {
    const r = run("california", { localRate: 3 });
    expect(r.tradeInCredited).toBe(false);
    expect(r.taxableAmount).toBe(35_000);
    expect(r.totalTax).toBe(3_587.5);
    expect(r.amountFinanced).toBe(23_587.5);
    expect(r.monthlyPayment).toBe(467.06);
  });

  it("a $1,000 rebate lowers the loan but not the tax", () => {
    const r = run("california", { localRate: 3, rebate: 1_000 });
    expect(r.totalTax).toBe(3_587.5);
    expect(r.amountFinanced).toBe(22_587.5);
    expect(r.monthlyPayment).toBe(447.26);
  });
});

describe("Texas: 6.25% on price minus trade-in; rebates reduce the taxable price", () => {
  it("trade-in and rebate both reduce the tax", () => {
    const r = run("texas", { rebate: 1_000 });
    expect(r.taxableAmount).toBe(24_000);
    expect(r.totalTax).toBe(1_500);
    expect(r.amountFinanced).toBe(20_500);
    expect(r.monthlyPayment).toBe(405.92);
  });

  it("ignores any local rate (no local tax on vehicles in the rules)", () => {
    expect(run("texas", { localRate: 2 }).localTax).toBe(0);
    expect(run("texas").totalTax).toBe(1_562.5); // 6.25% × 25,000
  });
});

describe("Florida: 6% plus county surtax on the first $5,000 only", () => {
  it("1% surtax is capped at $50 on a $25,000 taxable price", () => {
    const r = run("florida", { localRate: 1 });
    expect(r.stateTax).toBe(1_500);
    expect(r.localTax).toBe(50);
    expect(r.monthlyPayment).toBe(426.72);
  });

  it("below $5,000 the surtax applies to the whole taxable amount", () => {
    const r = run("florida", {
      price: 12_000,
      downPayment: 0,
      tradeIn: 9_000,
      localRate: 1,
      months: 36,
    });
    expect(r.taxableAmount).toBe(3_000);
    expect(r.localTax).toBe(30);
    expect(r.totalTax).toBe(210);
  });
});

describe("New York: 4% + local on price minus trade-in; manufacturer rebates taxed", () => {
  it("New York City 8.875%", () => {
    const r = run("new-york", { localRate: 4.875, rebate: 1_000 });
    expect(r.taxableAmount).toBe(25_000);
    expect(r.stateTax).toBe(1_000);
    expect(r.localTax).toBe(1_218.75);
    expect(r.amountFinanced).toBe(21_218.75);
    expect(r.monthlyPayment).toBe(420.16);
  });

  it("a lower local rate (3%, a 7% area)", () => {
    expect(run("new-york", { localRate: 3 }).totalTax).toBe(1_750);
  });
});

describe("Pennsylvania: 6%, 7% Allegheny, 8% Philadelphia, after trade-in", () => {
  it("Philadelphia 8%", () => {
    const r = run("pennsylvania", { localRate: 2 });
    expect(r.totalTax).toBe(2_000);
    expect(r.monthlyPayment).toBe(435.63);
  });

  it("rest of the state 6% and Allegheny 7%", () => {
    expect(run("pennsylvania").totalTax).toBe(1_500);
    expect(run("pennsylvania", { localRate: 1 }).totalTax).toBe(1_750);
  });
});

describe("Illinois: 6.25% + local after an uncapped trade-in; rebates taxed", () => {
  it("2% local example with a $1,000 manufacturer rebate", () => {
    const r = run("illinois", { localRate: 2, rebate: 1_000 });
    expect(r.taxableAmount).toBe(25_000);
    expect(r.totalTax).toBe(2_062.5);
    expect(r.amountFinanced).toBe(21_062.5);
    expect(r.monthlyPayment).toBe(417.06);
  });

  it("a trade-in above $10,000 is fully credited (cap removed in 2022)", () => {
    expect(run("illinois", { tradeIn: 20_000 }).taxableAmount).toBe(15_000);
  });
});

describe("Ohio: county rate; trade-in credit for new vehicles only", () => {
  it("new car in Franklin County (8%)", () => {
    const r = run("ohio", { localRate: 2.25 });
    expect(r.tradeInCredited).toBe(true);
    expect(r.totalTax).toBe(2_000);
    expect(r.monthlyPayment).toBe(435.63);
  });

  it("used car: the trade-in doesn't reduce the tax", () => {
    const r = run("ohio", { localRate: 2.25, isNew: false });
    expect(r.tradeInCredited).toBe(false);
    expect(r.taxableAmount).toBe(35_000);
    expect(r.totalTax).toBe(2_800);
    expect(r.monthlyPayment).toBe(451.47);
  });
});

describe("Georgia: 7% TAVT on value minus trade-in and dealer rebates", () => {
  it("trade-in and rebate reduce the TAVT", () => {
    const r = run("georgia", { rebate: 1_000 });
    expect(r.taxableAmount).toBe(24_000);
    expect(r.totalTax).toBe(1_680);
    expect(r.amountFinanced).toBe(20_680);
    expect(r.monthlyPayment).toBe(409.49);
  });

  it("no trade-in or rebate: 7% of the price", () => {
    expect(run("georgia", { tradeIn: 0 }).totalTax).toBe(2_450);
  });
});

describe("validation", () => {
  it("rejects negative amounts and a zero price", () => {
    const rules = getUsState("texas")!.vehicleTax;
    expect(calculateStateCarLoan({ ...base, price: 0 }, rules)).toBeNull();
    expect(calculateStateCarLoan({ ...base, rebate: -1 }, rules)).toBeNull();
    expect(calculateStateCarLoan({ ...base, localRate: NaN }, rules)).toBeNull();
  });
});

describe("updated state rules (Nov 2026)", () => {
  it("Florida: surtax on min(taxable after trade-in, $5,000)", () => {
    const r = run("florida", { price: 25_000, tradeIn: 4_000, localRate: 1, downPayment: 0 });
    expect(r.taxableAmount).toBe(21_000);
    expect(r.stateTax).toBe(1_260);
    expect(r.localTax).toBe(50);
  });

  it("Florida: a rebate doesn't reduce the taxable price", () => {
    const r = run("florida", { localRate: 1, rebate: 1_000 });
    expect(r.taxableAmount).toBe(25_000);
    expect(r.totalTax).toBe(1_550);
    expect(r.amountFinanced).toBe(20_550);
  });

  it("Ohio: a rebate doesn't reduce the taxable price", () => {
    const r = run("ohio", { localRate: 2.25, rebate: 1_000 });
    expect(r.taxableAmount).toBe(25_000);
    expect(r.totalTax).toBe(2_000);
    expect(r.amountFinanced).toBe(21_000);
  });

  it("Pennsylvania keeps the rebate field hidden with a note; Allegheny and Philadelphia options", () => {
    const rules = getUsState("pennsylvania")!.vehicleTax;
    expect(rules.rebates).toBeNull();
    expect(rules.rebateNote).toMatch(/confirm with your dealer/);
    expect(rules.local.kind === "options" && rules.local.options.map((o) => o.rate)).toEqual([
      0, 1, 2,
    ]);
  });

  it("Georgia TAVT is 7%; Illinois trade-in credit is uncapped", () => {
    expect(getUsState("georgia")!.vehicleTax.stateRate).toBe(7);
    expect(run("illinois", { tradeIn: 25_000, price: 40_000 }).taxableAmount).toBe(15_000);
  });
});
