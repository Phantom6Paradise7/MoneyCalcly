import {
  FEDERAL_BRACKETS,
  FEDERAL_STANDARD_DEDUCTION,
  type FilingStatus,
  type MarginalBracket,
} from "@/lib/data/us-federal-tax";
import { marginalTax } from "./paycheck";
import { roundCents } from "./loan";

export type FederalIncomeTaxYear = 2026 | 2027;

// IRS Rev. Proc. 2026-35, sections 3.01 and 3.15.
// https://www.irs.gov/irb/2026-48_irb (verified 2026-12-05)
const DEDUCTION_2027: Record<FilingStatus, number> = {
  single: 16_600,
  married: 33_200,
  head: 24_925,
};
const RATES = [0.1, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37];
const THRESHOLDS_2027: Record<FilingStatus, number[]> = {
  single: [0, 12_800, 52_025, 109_125, 208_325, 264_550, 661_375],
  married: [0, 25_600, 104_050, 218_250, 416_650, 529_100, 793_650],
  head: [0, 18_250, 69_650, 109_100, 208_300, 264_550, 661_350],
};

export function estimateFederalIncomeTax(
  year: FederalIncomeTaxYear,
  filing: FilingStatus,
  income: number,
) {
  if (!Number.isFinite(income) || income < 0) return null;

  const standardDeduction =
    year === 2027 ? DEDUCTION_2027[filing] : FEDERAL_STANDARD_DEDUCTION[filing];
  const brackets: MarginalBracket[] =
    year === 2027
      ? THRESHOLDS_2027[filing].map((over, i) => ({ over, rate: RATES[i] }))
      : FEDERAL_BRACKETS[filing];
  const taxableIncome = Math.max(0, roundCents(income - standardDeduction));
  return {
    standardDeduction,
    taxableIncome,
    tax: roundCents(marginalTax(brackets, taxableIncome)),
  };
}
