import { describe, expect, it } from "vitest";
import { FEDERAL_BRACKETS } from "@/lib/data/us-federal-tax";
import { getUsState, US_STATES } from "@/lib/data/us-states";
import { california } from "@/lib/data/us-states/california";
import {
  calculatePaycheck,
  marginalTax,
  medicareTax,
  scheduleTax,
  socialSecurityTax,
  type PaycheckInput,
  type PaycheckResult,
} from "./paycheck";

// Expected values are worked by hand from the published tables cited in lib/data.

function run(slug: string | null, input: Partial<PaycheckInput> = {}): PaycheckResult {
  const result = calculatePaycheck({
    annualGross: 60_000,
    frequency: "biweekly",
    filing: "single",
    k401Percent: 0,
    healthPerPaycheck: 0,
    state: slug ? getUsState(slug)! : null,
    ...input,
  });
  if (!result) throw new Error("expected a result");
  return result;
}

const payroll = (r: PaycheckResult, label: string) =>
  r.annual.statePayrollTaxes.find((p) => p.label === label)?.amount;

describe("federal 2026 brackets (Rev. Proc. 2025-32)", () => {
  it("matches the published tax at each table boundary", () => {
    expect(marginalTax(FEDERAL_BRACKETS.single, 50_400)).toBeCloseTo(5_800, 2);
    expect(marginalTax(FEDERAL_BRACKETS.single, 105_700)).toBeCloseTo(17_966, 2);
    expect(marginalTax(FEDERAL_BRACKETS.single, 640_600)).toBeCloseTo(192_979.25, 2);
    expect(marginalTax(FEDERAL_BRACKETS.married, 100_800)).toBeCloseTo(11_600, 2);
    expect(marginalTax(FEDERAL_BRACKETS.married, 768_700)).toBeCloseTo(206_583.5, 2);
    expect(marginalTax(FEDERAL_BRACKETS.head, 67_450)).toBeCloseTo(7_740, 2);
    expect(marginalTax(FEDERAL_BRACKETS.head, 105_700)).toBeCloseTo(16_155, 2);
  });

  it("returns 0 for zero, negative or NaN income", () => {
    expect(marginalTax(FEDERAL_BRACKETS.single, 0)).toBe(0);
    expect(marginalTax(FEDERAL_BRACKETS.single, -5)).toBe(0);
    expect(marginalTax(FEDERAL_BRACKETS.single, NaN)).toBe(0);
  });
});

describe("Social Security wage base and Additional Medicare Tax", () => {
  it("caps Social Security at 6.2% of the $184,500 wage base", () => {
    expect(socialSecurityTax(100_000)).toBe(6_200);
    expect(socialSecurityTax(184_500)).toBe(11_439);
    expect(socialSecurityTax(250_000)).toBe(11_439);
    expect(socialSecurityTax(1_000_000)).toBe(11_439);
  });

  it("adds 0.9% Additional Medicare Tax only on wages above $200,000", () => {
    expect(medicareTax(100_000)).toBe(1_450);
    expect(medicareTax(200_000)).toBe(2_900);
    expect(medicareTax(250_000)).toBe(3_625 + 450);
    // Withholding ignores filing status: married couples are also withheld on wages over $200,000.
    expect(run(null, { annualGross: 300_000, filing: "married" }).annual.medicare).toBe(
      4_350 + 900,
    );
  });
});

describe("paycheck validation and 401(k) limit", () => {
  it("rejects zero pay and deductions larger than pay", () => {
    const base = {
      frequency: "monthly",
      filing: "single",
      k401Percent: 0,
      healthPerPaycheck: 0,
      state: null,
    } as const;
    expect(calculatePaycheck({ ...base, annualGross: 0 })).toBeNull();
    expect(calculatePaycheck({ ...base, annualGross: NaN })).toBeNull();
    expect(
      calculatePaycheck({ ...base, annualGross: 10_000, healthPerPaycheck: 1_000 }),
    ).toBeNull();
    expect(calculatePaycheck({ ...base, annualGross: 50_000, k401Percent: 101 })).toBeNull();
  });

  it("caps 401(k) contributions at the $24,500 limit", () => {
    const r = run(null, { annualGross: 100_000, k401Percent: 50 });
    expect(r.annual.k401).toBe(24_500);
    expect(r.k401Capped).toBe(true);
    expect(run(null, { k401Percent: 5 }).k401Capped).toBe(false);
  });

  it("per-paycheck lines add up to take-home pay", () => {
    for (const s of US_STATES) {
      const r = run(s.slug, { annualGross: 87_654, k401Percent: 7, healthPerPaycheck: 123.45 });
      const p = r.perPaycheck;
      const sum =
        p.federalIncomeTax +
        p.socialSecurity +
        p.medicare +
        p.stateIncomeTax +
        p.statePayrollTaxes.reduce((t, x) => t + x.amount, 0) +
        p.localTax +
        p.k401 +
        p.health;
      expect(p.takeHome).toBeCloseTo(p.gross - sum, 2);
    }
  });
});

describe("Texas (no state income tax)", () => {
  it("single, $60,000, bi-weekly: federal taxes only", () => {
    const r = run("texas");
    expect(r.annual.federalIncomeTax).toBe(5_020); // 1,240 + 12% × 31,500
    expect(r.annual.socialSecurity).toBe(3_720);
    expect(r.annual.medicare).toBe(870);
    expect(r.annual.stateIncomeTax).toBe(0);
    expect(r.annual.takeHome).toBe(50_390);
    expect(r.perPaycheck.gross).toBe(2_307.69);
    expect(r.perPaycheck.takeHome).toBe(1_938.07);
  });

  it("married, $120,000, monthly", () => {
    const r = run("texas", { annualGross: 120_000, filing: "married", frequency: "monthly" });
    expect(r.annual.federalIncomeTax).toBe(10_040); // 2,480 + 12% × 63,000
    expect(r.perPaycheck.federalIncomeTax).toBe(836.67);
  });

  it("head of household, $80,000 with 10% 401(k)", () => {
    const r = run("texas", { annualGross: 80_000, filing: "head", k401Percent: 10 });
    expect(r.annual.k401).toBe(8_000);
    expect(r.annual.federalIncomeTax).toBe(5_388); // taxable 47,850: 1,770 + 12% × 30,150
    expect(r.annual.socialSecurity).toBe(4_960); // 401(k) is still FICA wages
  });

  it("$250,000: Social Security capped, Additional Medicare applies", () => {
    const r = run("texas", { annualGross: 250_000 });
    expect(r.annual.socialSecurity).toBe(11_439);
    expect(r.annual.medicare).toBe(4_075);
  });

  it("pre-tax health insurance lowers income tax and FICA wages", () => {
    const r = run("texas", { healthPerPaycheck: 200 });
    expect(r.annual.health).toBe(5_200);
    expect(r.annual.socialSecurity).toBe(3_397.6);
    expect(r.annual.medicare).toBe(794.6);
    expect(r.annual.federalIncomeTax).toBe(4_396); // taxable 38,700
  });

  it("has no state payroll or local taxes", () => {
    const r = run("texas", { frequency: "weekly" });
    expect(r.annual.statePayrollTaxes).toEqual([]);
    expect(r.annual.localTax).toBe(0);
  });
});

describe("Florida (no state income tax)", () => {
  it("single, $50,000, weekly", () => {
    const r = run("florida", { annualGross: 50_000, frequency: "weekly" });
    expect(r.annual.federalIncomeTax).toBe(3_820); // taxable 33,900
    expect(r.annual.stateIncomeTax).toBe(0);
    expect(r.perPaycheck.gross).toBe(961.54);
  });

  it("married, $500,000: 32% bracket, SS cap and Additional Medicare", () => {
    const r = run("florida", { annualGross: 500_000, filing: "married" });
    expect(r.annual.federalIncomeTax).toBe(102_608); // taxable 467,800
    expect(r.annual.socialSecurity).toBe(11_439);
    expect(r.annual.medicare).toBe(9_950);
  });

  it("head of household, $30,000, monthly", () => {
    const r = run("florida", { annualGross: 30_000, filing: "head", frequency: "monthly" });
    expect(r.annual.federalIncomeTax).toBe(585); // taxable 5,850 × 10%
    expect(r.perPaycheck.federalIncomeTax).toBe(48.75);
  });

  it("income below the standard deduction owes no federal income tax", () => {
    expect(run("florida", { annualGross: 15_000 }).annual.federalIncomeTax).toBe(0);
  });

  it("401(k) at 6% of $90,000", () => {
    const r = run("florida", { annualGross: 90_000, k401Percent: 6 });
    expect(r.annual.k401).toBe(5_400);
    expect(r.annual.federalIncomeTax).toBe(9_782); // taxable 68,500: 5,800 + 22% × 18,100
  });

  it("has no state payroll taxes", () => {
    expect(run("florida").annual.statePayrollTaxes).toEqual([]);
  });
});

describe("California", () => {
  it("reproduces EDD Method B example E (married, 4 allowances, $57,600)", () => {
    const rules = california.incomeTax!;
    expect(scheduleTax(rules.schedule.married, 57_600 - 11_412) - 4 * 168.3).toBeCloseTo(99.2, 2);
  });

  it("single, $60,000, monthly: income tax and 1.3% SDI", () => {
    const r = run("california", { frequency: "monthly" });
    expect(r.annual.stateIncomeTax).toBe(1_803.48); // taxable 54,294
    expect(payroll(r, "CA SDI")).toBe(780);
  });

  it("married, $120,000, bi-weekly, 5% 401(k)", () => {
    const r = run("california", { annualGross: 120_000, filing: "married", k401Percent: 5 });
    expect(r.stateWages).toBe(114_000);
    expect(r.annual.stateIncomeTax).toBe(3_210.96); // taxable 102,588
    expect(payroll(r, "CA SDI")).toBe(1_560); // SDI is on wages before 401(k)
  });

  it("no income tax withheld at or below the low-income exemption", () => {
    const r = run("california", { annualGross: 18_000 });
    expect(r.annual.stateIncomeTax).toBe(0);
    expect(payroll(r, "CA SDI")).toBe(234);
  });

  it("head of household, $90,000, semi-monthly, $100 health per paycheck", () => {
    const r = run("california", {
      annualGross: 90_000,
      filing: "head",
      frequency: "semimonthly",
      healthPerPaycheck: 100,
    });
    expect(r.annual.stateIncomeTax).toBe(1_970.78); // wages 87,600, taxable 76,188
    expect(payroll(r, "CA SDI")).toBe(1_138.8);
  });

  it("single, $1.2 million, weekly: top 14.63% row and uncapped SDI", () => {
    const r = run("california", { annualGross: 1_200_000, frequency: "weekly" });
    expect(r.annual.stateIncomeTax).toBe(142_477.18);
    expect(payroll(r, "CA SDI")).toBe(15_600);
  });
});

describe("New York", () => {
  it("single, $75,000, bi-weekly: state tax, SDI cap and PFL", () => {
    const r = run("new-york", { annualGross: 75_000 });
    expect(r.annual.stateIncomeTax).toBe(3_485.8); // taxable 67,600
    expect(payroll(r, "NY disability (SDI)")).toBe(31.2);
    expect(payroll(r, "NY Paid Family Leave")).toBe(324);
  });

  it("married, $150,000, monthly, 10% 401(k): PFL capped at $411.91", () => {
    const r = run("new-york", {
      annualGross: 150_000,
      filing: "married",
      frequency: "monthly",
      k401Percent: 10,
    });
    expect(r.annual.stateIncomeTax).toBe(7_226.58); // wages 135,000, taxable 127,050
    expect(payroll(r, "NY Paid Family Leave")).toBe(411.91);
  });

  it("New York City resident tax", () => {
    const r = run("new-york", { annualGross: 75_000, localId: "nyc" });
    expect(r.annual.localTax).toBe(2_661); // taxable 70,000
    expect(r.annual.stateIncomeTax).toBe(3_485.8);
  });

  it("Yonkers resident surcharge is 16.75% of state tax", () => {
    expect(run("new-york", { annualGross: 75_000, localId: "yonkers" }).annual.localTax).toBe(
      583.87,
    );
  });

  it("top incomes use the Method III flat rate", () => {
    const r = run("new-york", { annualGross: 1_500_000 });
    expect(r.annual.stateIncomeTax).toBe(155_976.7); // 1,492,600 × 10.45%
  });

  it("head of household, $50,000, weekly, $50 health: uses the single table", () => {
    const r = run("new-york", {
      annualGross: 50_000,
      filing: "head",
      frequency: "weekly",
      healthPerPaycheck: 50,
    });
    expect(r.annual.stateIncomeTax).toBe(1_995.4); // wages 47,400, taxable 40,000
  });
});

describe("Pennsylvania", () => {
  it("single, $60,000: flat 3.07% and 0.07% UC", () => {
    const r = run("pennsylvania");
    expect(r.annual.stateIncomeTax).toBe(1_842);
    expect(payroll(r, "PA unemployment (UC)")).toBe(42);
  });

  it("401(k) contributions are still taxed by Pennsylvania", () => {
    const r = run("pennsylvania", { annualGross: 80_000, k401Percent: 6 });
    expect(r.annual.stateIncomeTax).toBe(2_456);
    expect(r.federalTaxableIncome).toBe(80_000 - 4_800 - 16_100);
  });

  it("qualified pre-tax health premiums are excluded", () => {
    const r = run("pennsylvania", {
      annualGross: 50_000,
      frequency: "monthly",
      healthPerPaycheck: 200,
    });
    expect(r.annual.stateIncomeTax).toBe(1_461.32); // 47,600 × 3.07%
    expect(payroll(r, "PA unemployment (UC)")).toBe(35);
  });

  it("adds a local earned income tax at the rate entered", () => {
    expect(run("pennsylvania", { localId: "eit", localRate: 1 }).annual.localTax).toBe(600);
  });

  it("married, $100,000, weekly: filing status doesn't change the flat tax", () => {
    const r = run("pennsylvania", { annualGross: 100_000, filing: "married", frequency: "weekly" });
    expect(r.annual.stateIncomeTax).toBe(3_070);
    expect(r.perPaycheck.stateIncomeTax).toBe(59.04);
  });

  it("limits the local rate to 10%", () => {
    expect(run("pennsylvania", { localId: "eit", localRate: 15 }).annual.localTax).toBe(6_000);
  });
});

describe("Illinois", () => {
  it("single, $60,000: 4.95% after one $2,925 allowance", () => {
    expect(run("illinois").annual.stateIncomeTax).toBe(2_825.21);
  });

  it("married, $100,850, monthly: two allowances", () => {
    const r = run("illinois", { annualGross: 100_850, filing: "married", frequency: "monthly" });
    expect(r.annual.stateIncomeTax).toBe(4_702.5); // 95,000 × 4.95%
  });

  it("single, $80,000 with 5% 401(k)", () => {
    expect(run("illinois", { annualGross: 80_000, k401Percent: 5 }).annual.stateIncomeTax).toBe(
      3_617.21,
    );
  });

  it("head of household, $45,000, $150 health per bi-weekly paycheck", () => {
    const r = run("illinois", { annualGross: 45_000, filing: "head", healthPerPaycheck: 150 });
    expect(r.annual.stateIncomeTax).toBe(1_889.66); // taxable 38,175
  });

  it("pay below the allowance has no state tax", () => {
    expect(run("illinois", { annualGross: 2_000 }).annual.stateIncomeTax).toBe(0);
  });

  it("has no employee state payroll taxes", () => {
    expect(run("illinois", { frequency: "weekly" }).annual.statePayrollTaxes).toEqual([]);
  });
});

describe("Ohio", () => {
  it("single, $60,000: middle formula row", () => {
    expect(run("ohio").annual.stateIncomeTax).toBe(1_412.47); // TW 59,350
  });

  it("single, $20,000, weekly: 1.6% row", () => {
    expect(run("ohio", { annualGross: 20_000, frequency: "weekly" }).annual.stateIncomeTax).toBe(
      309.6,
    );
  });

  it("married, $150,000: top row with two exemptions", () => {
    const r = run("ohio", { annualGross: 150_000, filing: "married", frequency: "monthly" });
    expect(r.annual.stateIncomeTax).toBe(4_283.71); // TW 148,700
  });

  it("single, $90,000 with 10% 401(k)", () => {
    expect(run("ohio", { annualGross: 90_000, k401Percent: 10 }).annual.stateIncomeTax).toBe(
      2_040.37,
    );
  });

  it("head of household, $40,000, semi-monthly, $100 health", () => {
    const r = run("ohio", {
      annualGross: 40_000,
      filing: "head",
      frequency: "semimonthly",
      healthPerPaycheck: 100,
    });
    expect(r.annual.stateIncomeTax).toBe(742.71); // TW 36,950
  });

  it("the formula is continuous at the $26,050 boundary", () => {
    expect(run("ohio", { annualGross: 26_700 }).annual.stateIncomeTax).toBe(416.8);
  });
});

describe("Georgia", () => {
  it("single, $60,000: 4.99% after the $15,000 deduction", () => {
    const r = run("georgia");
    expect(r.annual.stateIncomeTax).toBe(2_245.5);
    expect(r.perPaycheck.stateIncomeTax).toBe(86.37);
  });

  it("married, $100,000, monthly", () => {
    const r = run("georgia", { annualGross: 100_000, filing: "married", frequency: "monthly" });
    expect(r.annual.stateIncomeTax).toBe(3_493);
  });

  it("pay below the standard deduction has no state tax", () => {
    expect(run("georgia", { annualGross: 12_000 }).annual.stateIncomeTax).toBe(0);
  });

  it("single, $70,000 with 6% 401(k)", () => {
    expect(run("georgia", { annualGross: 70_000, k401Percent: 6 }).annual.stateIncomeTax).toBe(
      2_534.92,
    );
  });

  it("head of household, $55,000, weekly, $75 health", () => {
    const r = run("georgia", {
      annualGross: 55_000,
      filing: "head",
      frequency: "weekly",
      healthPerPaycheck: 75,
    });
    expect(r.annual.stateIncomeTax).toBe(1_801.39); // taxable 36,100
  });

  it("has no employee state payroll taxes", () => {
    expect(run("georgia").annual.statePayrollTaxes).toEqual([]);
  });
});
