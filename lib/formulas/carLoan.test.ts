import { describe, expect, it } from "vitest";
import { calculateCarLoan, calculateCarLoanCanada, type CarLoanInput } from "./carLoan";

const base: CarLoanInput = {
  price: 35_000,
  downPayment: 5_000,
  tradeIn: 8_000,
  salesTaxRate: 6,
  taxBasis: "after-trade-in",
  annualRate: 7,
  months: 60,
};

describe("calculateCarLoan", () => {
  it("taxes the price after trade-in and finances the rest", () => {
    const r = calculateCarLoan(base);
    expect(r?.salesTax).toBe(1_620);
    expect(r?.amountFinanced).toBe(23_620);
    expect(r?.monthlyPayment).toBeCloseTo(467.7, 2);
    expect(r?.totalInterest).toBe(4_442.3);
    expect(r?.totalCost).toBeCloseTo(41_062.3, 6);
  });

  it("can tax the full price instead", () => {
    const r = calculateCarLoan({ ...base, taxBasis: "full-price" });
    expect(r?.salesTax).toBe(2_100);
    expect(r?.amountFinanced).toBe(24_100);
    expect(r?.monthlyPayment).toBeCloseTo(477.21, 2);
  });

  it("matches a plain loan with no tax, down payment or trade-in", () => {
    const r = calculateCarLoan({
      ...base,
      price: 30_000,
      downPayment: 0,
      tradeIn: 0,
      salesTaxRate: 0,
      annualRate: 5,
    });
    expect(r?.monthlyPayment).toBeCloseTo(566.14, 2);
  });

  it("handles 0% dealer financing", () => {
    const r = calculateCarLoan({
      ...base,
      price: 24_000,
      downPayment: 0,
      tradeIn: 0,
      salesTaxRate: 0,
      annualRate: 0,
      months: 48,
    });
    expect(r?.monthlyPayment).toBe(500);
    expect(r?.totalInterest).toBe(0);
  });

  it("never finances a negative amount", () => {
    const r = calculateCarLoan({ ...base, downPayment: 40_000 });
    expect(r?.amountFinanced).toBe(0);
    expect(r?.monthlyPayment).toBe(0);
    expect(r?.totalCost).toBeCloseTo(35_000 + 1_620, 6);
  });

  it("does not tax below zero when the trade-in exceeds the price", () => {
    expect(calculateCarLoan({ ...base, tradeIn: 40_000 })?.salesTax).toBe(0);
  });

  it("returns null for invalid input", () => {
    expect(calculateCarLoan({ ...base, price: 0 })).toBeNull();
    expect(calculateCarLoan({ ...base, downPayment: -1 })).toBeNull();
    expect(calculateCarLoan({ ...base, months: 0 })).toBeNull();
    expect(calculateCarLoan({ ...base, annualRate: NaN })).toBeNull();
  });
});

describe("calculateCarLoanCanada", () => {
  const on = {
    price: 40_000,
    downPayment: 5_000,
    tradeIn: 0,
    province: "ON" as const,
    annualRate: 6.99,
    months: 72,
  };

  it("charges 13% HST in Ontario and finances the rest", () => {
    expect(calculateCarLoanCanada(on)).toMatchObject({
      gstOrHst: 5_200,
      provincialTax: 0,
      amountFinanced: 40_200,
      monthlyPayment: 685.18,
      biweeklyPayments: 156,
      biweeklyPayment: 315.84,
    });
  });

  it("charges GST plus PST, RST or QST where they apply", () => {
    expect(calculateCarLoanCanada({ ...on, province: "AB" })?.totalTax).toBe(2_000);
    expect(calculateCarLoanCanada({ ...on, province: "SK" })?.totalTax).toBe(4_400);
    expect(calculateCarLoanCanada({ ...on, province: "MB" })?.totalTax).toBe(4_800);
    expect(calculateCarLoanCanada({ ...on, province: "QC" })?.totalTax).toBe(5_990);
    expect(calculateCarLoanCanada({ ...on, province: "NS" })?.totalTax).toBe(5_600);
  });

  it("applies BC's higher PST tier to pricier vehicles", () => {
    expect(calculateCarLoanCanada({ ...on, province: "BC" })?.provincialTax).toBe(2_800);
    expect(calculateCarLoanCanada({ ...on, province: "BC", price: 60_000 })?.provincialTax).toBe(
      6_000,
    );
  });

  it("taxes the price after the trade-in", () => {
    expect(calculateCarLoanCanada({ ...on, tradeIn: 10_000 })).toMatchObject({
      taxableAmount: 30_000,
      gstOrHst: 3_900,
      amountFinanced: 28_900,
    });
  });

  it("pays slightly less interest bi-weekly than monthly", () => {
    const r = calculateCarLoanCanada(on)!;
    expect(r.biweeklyTotalInterest).toBeLessThan(r.monthlyTotalInterest);
  });

  it("handles 0% financing and rejects invalid input", () => {
    const zero = calculateCarLoanCanada({
      ...on,
      province: "AB",
      price: 30_000,
      downPayment: 0,
      annualRate: 0,
      months: 84,
    });
    expect(zero).toMatchObject({
      monthlyPayment: 375,
      monthlyTotalInterest: 0,
      biweeklyPayments: 182,
    });
    expect(calculateCarLoanCanada({ ...on, price: 0 })).toBeNull();
    expect(calculateCarLoanCanada({ ...on, downPayment: -1 })).toBeNull();
  });
});

describe("calculateCarLoanCanada: provincial trade-in rules", () => {
  const base = {
    price: 40_000,
    downPayment: 0,
    tradeIn: 0,
    province: "ON" as const,
    annualRate: 6.99,
    months: 72,
  };

  it("BC: tier from the full price before trade-in, applied to price minus trade-in", () => {
    // $60,000 is in the 10% tier; the trade-in leaves $35,000 taxable → PST $3,500.
    const r = calculateCarLoanCanada({ ...base, province: "BC", price: 60_000, tradeIn: 25_000 });
    expect(r?.provincialRate).toBe(10);
    expect(r?.provincialTaxableAmount).toBe(35_000);
    expect(r?.provincialTax).toBe(3_500);
    expect(r?.gstOrHst).toBe(1_750);
  });

  it("BC: a trade-in doesn't move the price into a lower tier", () => {
    // $56,500 full price → 9% tier, even though price minus trade-in is below $55,000.
    const r = calculateCarLoanCanada({ ...base, province: "BC", price: 56_500, tradeIn: 10_000 });
    expect(r?.provincialRate).toBe(9);
    expect(r?.provincialTax).toBe(4_185); // 46,500 × 9%
  });

  it("Saskatchewan: PST credit for the trade-in only when it qualifies", () => {
    const yes = calculateCarLoanCanada({ ...base, province: "SK", tradeIn: 10_000 });
    const no = calculateCarLoanCanada({
      ...base,
      province: "SK",
      tradeIn: 10_000,
      tradeInPstCredit: false,
    });
    expect(yes?.provincialTax).toBe(1_800); // 30,000 × 6%
    expect(no?.provincialTax).toBe(2_400); // 40,000 × 6%
    expect(no?.gstOrHst).toBe(1_500); // GST still on price minus trade-in
  });

  it("ignores the SK credit setting in other provinces", () => {
    const r = calculateCarLoanCanada({
      ...base,
      province: "MB",
      tradeIn: 10_000,
      tradeInPstCredit: false,
    });
    expect(r?.provincialTax).toBe(2_100); // 30,000 × 7%
  });

  it("Quebec: QST on the pre-GST price, not on GST", () => {
    const r = calculateCarLoanCanada({ ...base, province: "QC" });
    expect(r?.provincialTax).toBe(3_990); // 40,000 × 9.975%, not 42,000 × 9.975%
  });
});
