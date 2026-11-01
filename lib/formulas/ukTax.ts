// UK take-home pay and Stamp Duty, using the 2026/27 figures in lib/data/uk-tax.ts.
// Yearly figures; monthly = ÷ 12, weekly = ÷ 52. Money in pounds, rounded to the penny.
import {
  ALLOWANCE_TAPER_THRESHOLD,
  NATIONAL_INSURANCE,
  PERSONAL_ALLOWANCE,
  RUK_BANDS,
  SCOTLAND_BANDS,
  SDLT_BANDS,
  SDLT_FIRST_TIME_BUYER,
  STANDARD_TAX_CODE,
  STUDENT_LOANS,
  type Band,
  type StudentLoanPlan,
} from "@/lib/data/uk-tax";
import { roundCents } from "./loan";

export type UkRegion = "ruk" | "scotland";

export type TaxCode =
  | { kind: "allowance"; allowance: number; standard: boolean }
  | { kind: "flat"; band: "basic" | "higher" | "additional" }
  | { kind: "no-tax" };

/**
 * Supports the common codes: 1257L (and other number + L/M/N/T), K codes (negative allowance),
 * BR, D0, D1, 0T and NT. A leading S or C (Scotland/Wales) is accepted; the region setting
 * decides which bands apply. Returns null for anything else.
 */
export function parseTaxCode(raw: string): TaxCode | null {
  const code = raw
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "")
    .replace(/^[SC](?=\w)/, "");
  if (code === "BR") return { kind: "flat", band: "basic" };
  if (code === "D0") return { kind: "flat", band: "higher" };
  if (code === "D1") return { kind: "flat", band: "additional" };
  if (code === "NT") return { kind: "no-tax" };
  const k = /^K(\d{1,4})$/.exec(code);
  if (k) return { kind: "allowance", allowance: -Number(k[1]) * 10, standard: false };
  const n = /^(\d{1,4})[LMNT]$/.exec(code);
  if (n) {
    return {
      kind: "allowance",
      allowance: Number(n[1]) * 10,
      standard: code === STANDARD_TAX_CODE,
    };
  }
  return null;
}

/** £12,570 reduced by £1 for every £2 of adjusted net income over £100,000. */
export function taperedAllowance(adjustedNetIncome: number): number {
  const excess = Math.max(0, adjustedNetIncome - ALLOWANCE_TAPER_THRESHOLD);
  return Math.max(0, PERSONAL_ALLOWANCE - Math.floor(excess / 2));
}

/** Progressive tax on taxable income across bands. */
export function bandTax(taxable: number, bands: Band[]): number {
  let tax = 0;
  let lower = 0;
  for (const band of bands) {
    if (taxable <= lower) break;
    tax += (Math.min(taxable, band.upTo) - lower) * band.rate;
    lower = band.upTo;
  }
  return roundCents(tax);
}

export interface TakeHomeInput {
  grossSalary: number;
  region: UkRegion;
  /** Employee pension contribution as % of salary, deducted before tax (net pay arrangement). */
  pensionPercent: number;
  studentLoan: StudentLoanPlan;
  taxCode: string;
}

export interface TakeHomeResult {
  gross: number;
  personalAllowance: number;
  taxableIncome: number;
  incomeTax: number;
  nationalInsurance: number;
  pension: number;
  studentLoan: number;
  takeHome: number;
}

function flatRate(region: UkRegion, band: "basic" | "higher" | "additional"): number {
  const bands = region === "scotland" ? SCOTLAND_BANDS : RUK_BANDS;
  if (band === "additional") return bands[bands.length - 1].rate;
  if (band === "higher") return region === "scotland" ? SCOTLAND_BANDS[3].rate : RUK_BANDS[1].rate;
  return region === "scotland" ? SCOTLAND_BANDS[1].rate : RUK_BANDS[0].rate;
}

/**
 * Yearly take-home pay. Assumptions: the pension uses a net pay arrangement (reduces Income Tax,
 * not National Insurance); NI and student loan are worked out on yearly pay, not per period.
 */
export function takeHomePay(input: TakeHomeInput): TakeHomeResult | null {
  const { grossSalary, region, pensionPercent, studentLoan } = input;
  const code = parseTaxCode(input.taxCode);
  if (
    !code ||
    !Number.isFinite(grossSalary) ||
    grossSalary < 0 ||
    !Number.isFinite(pensionPercent) ||
    pensionPercent < 0 ||
    pensionPercent > 100
  ) {
    return null;
  }

  const gross = roundCents(grossSalary);
  const pension = roundCents((gross * pensionPercent) / 100);
  const adjustedNetIncome = roundCents(gross - pension);
  const bands = region === "scotland" ? SCOTLAND_BANDS : RUK_BANDS;

  let personalAllowance = 0;
  let taxableIncome = 0;
  let incomeTax = 0;
  if (code.kind === "allowance") {
    personalAllowance = code.standard ? taperedAllowance(adjustedNetIncome) : code.allowance;
    taxableIncome = Math.max(0, roundCents(adjustedNetIncome - personalAllowance));
    incomeTax = bandTax(taxableIncome, bands);
  } else if (code.kind === "flat") {
    taxableIncome = adjustedNetIncome;
    incomeTax = roundCents(adjustedNetIncome * flatRate(region, code.band));
  }

  const { primaryThreshold, upperEarningsLimit, mainRate, upperRate } = NATIONAL_INSURANCE;
  const nationalInsurance = roundCents(
    Math.max(0, Math.min(gross, upperEarningsLimit) - primaryThreshold) * mainRate +
      Math.max(0, gross - upperEarningsLimit) * upperRate,
  );

  const plan = studentLoan === "none" ? null : STUDENT_LOANS[studentLoan];
  const studentLoanRepayment = plan
    ? roundCents(Math.max(0, gross - plan.threshold) * plan.rate)
    : 0;

  return {
    gross,
    personalAllowance,
    taxableIncome,
    incomeTax,
    nationalInsurance,
    pension,
    studentLoan: studentLoanRepayment,
    takeHome: roundCents(gross - incomeTax - nationalInsurance - pension - studentLoanRepayment),
  };
}

/** Stamp Duty Land Tax for England and Northern Ireland, main residence, no surcharges. */
export function stampDuty(price: number, firstTimeBuyer: boolean): number {
  if (!Number.isFinite(price) || price <= 0) return 0;
  const bands =
    firstTimeBuyer && price <= SDLT_FIRST_TIME_BUYER.maxPrice
      ? SDLT_FIRST_TIME_BUYER.bands
      : SDLT_BANDS;
  let duty = 0;
  let lower = 0;
  for (const band of bands) {
    if (price <= lower) break;
    duty += (Math.min(price, band.upTo) - lower) * band.rate;
    lower = band.upTo;
  }
  return roundCents(duty);
}
