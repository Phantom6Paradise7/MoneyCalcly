// US federal payroll taxes for 2026 (CLAUDE.md rule 4: official source + date checked).
//
// Income tax brackets and standard deduction: IRS Rev. Proc. 2025-32, section 4.01 tables 1-3
// and section 4.03, https://www.irs.gov/pub/irs-drop/rp-25-32.pdf ; also the IRS news release
// https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill
// Social Security wage base: SSA, https://www.ssa.gov/oact/cola/cbb.html
// Social Security and Medicare rates, Additional Medicare Tax withholding threshold: IRS Topic 751,
// https://www.irs.gov/taxtopics/tc751
// Last checked: 2026-11-02. Update every autumn when the IRS and SSA publish next year's figures.

export type FilingStatus = "single" | "married" | "head";

export const FILING_STATUSES: { value: FilingStatus; label: string }[] = [
  { value: "single", label: "Single" },
  { value: "married", label: "Married filing jointly" },
  { value: "head", label: "Head of household" },
];

/** One marginal bracket: `rate` applies to taxable income above `over`. */
export interface MarginalBracket {
  over: number;
  rate: number;
}

export const FEDERAL_TAX_YEAR = 2026;

export const FEDERAL_STANDARD_DEDUCTION: Record<FilingStatus, number> = {
  single: 16_100,
  married: 32_200,
  head: 24_150,
};

export const FEDERAL_BRACKETS: Record<FilingStatus, MarginalBracket[]> = {
  single: [
    { over: 0, rate: 0.1 },
    { over: 12_400, rate: 0.12 },
    { over: 50_400, rate: 0.22 },
    { over: 105_700, rate: 0.24 },
    { over: 201_775, rate: 0.32 },
    { over: 256_225, rate: 0.35 },
    { over: 640_600, rate: 0.37 },
  ],
  married: [
    { over: 0, rate: 0.1 },
    { over: 24_800, rate: 0.12 },
    { over: 100_800, rate: 0.22 },
    { over: 211_400, rate: 0.24 },
    { over: 403_550, rate: 0.32 },
    { over: 512_450, rate: 0.35 },
    { over: 768_700, rate: 0.37 },
  ],
  head: [
    { over: 0, rate: 0.1 },
    { over: 17_700, rate: 0.12 },
    { over: 67_450, rate: 0.22 },
    { over: 105_700, rate: 0.24 },
    { over: 201_750, rate: 0.32 },
    { over: 256_200, rate: 0.35 },
    { over: 640_600, rate: 0.37 },
  ],
};

export const SOCIAL_SECURITY = {
  /** Employee share. */
  rate: 0.062,
  /** Wages above this in a calendar year are not taxed for Social Security. */
  wageBase: 184_500,
} as const;

export const MEDICARE = {
  /** Employee share, no wage cap. */
  rate: 0.0145,
  /** Additional Medicare Tax, withheld on wages above the threshold whatever the filing status. */
  additionalRate: 0.009,
  additionalThreshold: 200_000,
} as const;

/** Employee 401(k) elective deferral limit under age 50 (lib/data/us-retirement.ts). */
export { US_401K } from "./us-retirement";
