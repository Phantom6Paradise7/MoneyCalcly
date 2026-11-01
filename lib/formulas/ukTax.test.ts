import { describe, expect, it } from "vitest";
import {
  parseTaxCode,
  stampDuty,
  takeHomePay,
  taperedAllowance,
  type TakeHomeInput,
} from "./ukTax";

const base: TakeHomeInput = {
  grossSalary: 30_000,
  region: "ruk",
  pensionPercent: 0,
  studentLoan: "none",
  taxCode: "1257L",
};

// Expected values worked by hand from the 2026/27 gov.uk rates in lib/data/uk-tax.ts.
describe("UK take-home pay (2026/27)", () => {
  it("basic rate: £30,000 in England", () => {
    expect(takeHomePay(base)).toMatchObject({
      personalAllowance: 12_570,
      incomeTax: 3_486, // (30,000 − 12,570) × 20%
      nationalInsurance: 1_394.4, // (30,000 − 12,570) × 8%
      takeHome: 25_119.6,
    });
  });

  it("higher rate: £60,000", () => {
    expect(takeHomePay({ ...base, grossSalary: 60_000 })).toMatchObject({
      incomeTax: 11_432, // 37,700 × 20% + 9,730 × 40%
      nationalInsurance: 3_210.6, // 37,700 × 8% + 9,730 × 2%
      takeHome: 45_357.4,
    });
  });

  it("additional rate: £150,000 with no personal allowance", () => {
    expect(takeHomePay({ ...base, grossSalary: 150_000 })).toMatchObject({
      personalAllowance: 0,
      incomeTax: 53_703, // 7,540 + 87,440 × 40% + 24,860 × 45%
      nationalInsurance: 5_010.6,
      takeHome: 91_286.4,
    });
  });

  it("tapers the personal allowance above £100,000", () => {
    expect(taperedAllowance(110_000)).toBe(7_570);
    expect(taperedAllowance(125_140)).toBe(0);
    expect(takeHomePay({ ...base, grossSalary: 110_000 })).toMatchObject({
      personalAllowance: 7_570,
      incomeTax: 33_432, // taxable 102,430: 7,540 + 64,730 × 40%
      nationalInsurance: 4_210.6,
    });
  });

  it("uses the Scottish bands for Scotland: £40,000", () => {
    expect(takeHomePay({ ...base, grossSalary: 40_000, region: "scotland" })).toMatchObject({
      incomeTax: 5_551.07, // 3,967 × 19% + 12,989 × 20% + 10,474 × 21%
      nationalInsurance: 2_194.4,
      takeHome: 32_254.53,
    });
  });

  it("adds Plan 2 student loan repayments above the threshold", () => {
    const r = takeHomePay({ ...base, grossSalary: 40_000, studentLoan: "plan2" });
    expect(r?.studentLoan).toBe(955.35); // (40,000 − 29,385) × 9%
    expect(
      takeHomePay({ ...base, grossSalary: 25_000, studentLoan: "postgrad" })?.studentLoan,
    ).toBe(240);
  });

  it("deducts pension before Income Tax but not National Insurance", () => {
    expect(takeHomePay({ ...base, grossSalary: 50_000, pensionPercent: 5 })).toMatchObject({
      pension: 2_500,
      incomeTax: 6_986, // (47,500 − 12,570) × 20%
      nationalInsurance: 2_994.4, // on the full £50,000
      takeHome: 37_519.6,
    });
  });

  it("returns zeros for a zero salary", () => {
    expect(
      takeHomePay({ ...base, grossSalary: 0, studentLoan: "plan1", pensionPercent: 5 }),
    ).toMatchObject({
      incomeTax: 0,
      nationalInsurance: 0,
      studentLoan: 0,
      pension: 0,
      takeHome: 0,
    });
  });

  it("handles BR, NT and K tax codes, and rejects unknown codes", () => {
    expect(takeHomePay({ ...base, taxCode: "BR" })?.incomeTax).toBe(6_000);
    expect(takeHomePay({ ...base, taxCode: "NT" })?.incomeTax).toBe(0);
    expect(takeHomePay({ ...base, taxCode: "K100" })?.incomeTax).toBe(6_200); // 31,000 × 20%
    expect(parseTaxCode("S1257L")).toEqual({
      kind: "allowance",
      allowance: 12_570,
      standard: true,
    });
    expect(takeHomePay({ ...base, taxCode: "XYZ" })).toBeNull();
  });
});

describe("Stamp Duty Land Tax (England and NI)", () => {
  it("uses the standard bands", () => {
    expect(stampDuty(125_000, false)).toBe(0);
    expect(stampDuty(300_000, false)).toBe(5_000); // 125k × 2% + 50k × 5%
    expect(stampDuty(1_000_000, false)).toBe(43_750); // 2,500 + 675k × 5% + 75k × 10%
  });

  it("gives first-time buyer relief up to £500,000 only", () => {
    expect(stampDuty(300_000, true)).toBe(0);
    expect(stampDuty(400_000, true)).toBe(5_000);
    expect(stampDuty(550_000, true)).toBe(stampDuty(550_000, false));
    expect(stampDuty(550_000, false)).toBe(17_500);
  });
});
