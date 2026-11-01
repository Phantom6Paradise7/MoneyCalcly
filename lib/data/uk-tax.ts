// UK tax figures for the 2026/27 tax year (6 April 2026 to 5 April 2027).
// CLAUDE.md rule 4: every value below was read from gov.uk on the "last checked" date.
//
// Sources:
// - Income Tax (England, Wales, NI): https://www.gov.uk/income-tax-rates
// - Scottish Income Tax: https://www.gov.uk/scottish-income-tax
// - NI, student loan thresholds, bands as employers apply them:
//   https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027
// - Stamp Duty Land Tax: https://www.gov.uk/stamp-duty-land-tax/residential-property-rates
// Last checked: 2026-11-01. Update each April for the new tax year.

export const UK_TAX_YEAR = "2026/27";
export const UK_TAX_LAST_CHECKED = "2026-11-01";

export interface Band {
  /** Upper limit of the band in taxable income (after allowances); Infinity for the top band. */
  upTo: number;
  rate: number;
  name: string;
}

export const PERSONAL_ALLOWANCE = 12_570;
/** Allowance falls by £1 for every £2 of adjusted net income above this. */
export const ALLOWANCE_TAPER_THRESHOLD = 100_000;
export const STANDARD_TAX_CODE = "1257L";

/** England, Wales and Northern Ireland, on taxable income. */
export const RUK_BANDS: Band[] = [
  { upTo: 37_700, rate: 0.2, name: "Basic rate" },
  { upTo: 125_140, rate: 0.4, name: "Higher rate" },
  { upTo: Infinity, rate: 0.45, name: "Additional rate" },
];

/** Scotland, on taxable income (gov.uk employer rates page, 2026/27). */
export const SCOTLAND_BANDS: Band[] = [
  { upTo: 3_967, rate: 0.19, name: "Starter rate" },
  { upTo: 16_956, rate: 0.2, name: "Basic rate" },
  { upTo: 31_092, rate: 0.21, name: "Intermediate rate" },
  { upTo: 62_430, rate: 0.42, name: "Higher rate" },
  { upTo: 125_140, rate: 0.45, name: "Advanced rate" },
  { upTo: Infinity, rate: 0.48, name: "Top rate" },
];

/** Employee Class 1 National Insurance (category A), yearly figures. */
export const NATIONAL_INSURANCE = {
  primaryThreshold: 12_570,
  upperEarningsLimit: 50_270,
  mainRate: 0.08,
  upperRate: 0.02,
} as const;

export type StudentLoanPlan = "none" | "plan1" | "plan2" | "plan4" | "plan5" | "postgrad";

export const STUDENT_LOANS: Record<
  Exclude<StudentLoanPlan, "none">,
  { threshold: number; rate: number; label: string }
> = {
  plan1: { threshold: 26_900, rate: 0.09, label: "Plan 1" },
  plan2: { threshold: 29_385, rate: 0.09, label: "Plan 2" },
  plan4: { threshold: 33_795, rate: 0.09, label: "Plan 4 (Scotland)" },
  plan5: { threshold: 25_000, rate: 0.09, label: "Plan 5" },
  postgrad: { threshold: 21_000, rate: 0.06, label: "Postgraduate Loan" },
};

/** Stamp Duty Land Tax, England and Northern Ireland, main residence (no surcharges). */
export const SDLT_BANDS: { upTo: number; rate: number }[] = [
  { upTo: 125_000, rate: 0 },
  { upTo: 250_000, rate: 0.02 },
  { upTo: 925_000, rate: 0.05 },
  { upTo: 1_500_000, rate: 0.1 },
  { upTo: Infinity, rate: 0.12 },
];

/** First-time buyer relief: these bands apply only when the price is at most `maxPrice`. */
export const SDLT_FIRST_TIME_BUYER = {
  maxPrice: 500_000,
  bands: [
    { upTo: 300_000, rate: 0 },
    { upTo: 500_000, rate: 0.05 },
  ],
} as const;
