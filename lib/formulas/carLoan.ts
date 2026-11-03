// Car loan = fixed-rate loan (lib/formulas/loan.ts) on the amount financed after down payment,
// trade-in and sales tax.
import type { VehicleTaxRules } from "@/lib/data/us-states/types";
import { PROVINCES, provincialVehicleRate, type ProvinceCode } from "@/lib/data/canada";
import {
  calculateMonthlyPayment,
  periodicPayment,
  periodicSchedule,
  roundCents,
  totalInterest,
} from "./loan";

/** Most US states tax the price after trade-in credit; some tax the full price. */
export type TaxBasis = "after-trade-in" | "full-price";

export interface CarLoanInput {
  price: number;
  downPayment: number;
  tradeIn: number;
  /** Sales tax rate in percent. */
  salesTaxRate: number;
  taxBasis: TaxBasis;
  /** Annual interest rate in percent. */
  annualRate: number;
  months: number;
}

export interface CarLoanResult {
  salesTax: number;
  amountFinanced: number;
  monthlyPayment: number;
  totalInterest: number;
  /** Price + sales tax + interest: everything paid for the car, including down payment and trade-in. */
  totalCost: number;
}

export function calculateCarLoan(input: CarLoanInput): CarLoanResult | null {
  const { price, downPayment, tradeIn, salesTaxRate, taxBasis, annualRate, months } = input;
  const amounts = [price, downPayment, tradeIn, salesTaxRate];
  if (amounts.some((n) => !Number.isFinite(n) || n < 0) || price === 0) return null;

  const taxable = taxBasis === "after-trade-in" ? Math.max(0, price - tradeIn) : price;
  const salesTax = (taxable * salesTaxRate) / 100;
  // Down payment and trade-in larger than the cost leave nothing to finance (never negative).
  const amountFinanced = Math.max(0, price + salesTax - downPayment - tradeIn);

  const monthlyPayment = calculateMonthlyPayment(amountFinanced, annualRate, months);
  if (Number.isNaN(monthlyPayment)) return null;
  const interest = totalInterest(amountFinanced, annualRate, months);

  return {
    salesTax,
    amountFinanced,
    monthlyPayment,
    totalInterest: interest,
    totalCost: price + salesTax + interest,
  };
}

// ---- Canada: GST/HST + provincial sales tax, monthly and bi-weekly payments --------------

export interface CanadaCarLoanInput {
  price: number;
  downPayment: number;
  tradeIn: number;
  province: ProvinceCode;
  /** Annual interest rate in percent. */
  annualRate: number;
  months: number;
  /**
   * Saskatchewan only: the trade-in reduces the PST only if it was registered for 90+ days and
   * PST was paid on it. Defaults to true. Ignored in other provinces.
   */
  tradeInPstCredit?: boolean;
}

export interface CanadaCarLoanResult {
  /** Price minus trade-in: the amount GST/HST is charged on. */
  taxableAmount: number;
  /** Amount the provincial tax is charged on (the full price when a SK trade-in doesn't qualify). */
  provincialTaxableAmount: number;
  /** Provincial rate used, in percent (BC's tier depends on the full price). */
  provincialRate: number;
  gstOrHst: number;
  provincialTax: number;
  totalTax: number;
  amountFinanced: number;
  monthlyPayment: number;
  monthlyTotalInterest: number;
  /** 26 payments a year at the annual rate ÷ 26, over the same length of time. */
  biweeklyPayment: number;
  biweeklyPayments: number;
  biweeklyTotalInterest: number;
}

/**
 * Sales tax is charged on the price minus the trade-in (see lib/data/canada.ts for each
 * province's trade-in rule). BC's PST tier is set by the full price before the trade-in.
 */
export function calculateCarLoanCanada(input: CanadaCarLoanInput): CanadaCarLoanResult | null {
  const { price, downPayment, tradeIn, province, annualRate, months } = input;
  const amounts = [price, downPayment, tradeIn];
  const tax = PROVINCES[province];
  if (!tax || amounts.some((n) => !Number.isFinite(n) || n < 0) || price === 0) return null;

  const taxableAmount = roundCents(Math.max(0, price - tradeIn));
  const tradeInCountsForPst = tax.tradeIn !== "sk-conditional" || input.tradeInPstCredit !== false;
  const provincialTaxableAmount = tradeInCountsForPst ? taxableAmount : roundCents(price);
  const provincialRate = provincialVehicleRate(province, price);
  const gstOrHst = roundCents((taxableAmount * tax.gstOrHst) / 100);
  const provincialTax = roundCents((provincialTaxableAmount * provincialRate) / 100);
  const totalTax = roundCents(gstOrHst + provincialTax);
  const amountFinanced = roundCents(Math.max(0, price + totalTax - downPayment - tradeIn));

  const monthlyPayment = calculateMonthlyPayment(amountFinanced, annualRate, months);
  if (Number.isNaN(monthlyPayment)) return null;
  const biweeklyPayments = Math.round((months * 26) / 12);
  const biweekly = periodicSchedule(amountFinanced, annualRate, 26, biweeklyPayments);

  return {
    taxableAmount,
    provincialTaxableAmount,
    provincialRate,
    gstOrHst,
    provincialTax,
    totalTax,
    amountFinanced,
    monthlyPayment,
    monthlyTotalInterest: totalInterest(amountFinanced, annualRate, months),
    biweeklyPayment: periodicPayment(amountFinanced, annualRate, 26, biweeklyPayments),
    biweeklyPayments,
    biweeklyTotalInterest: roundCents(biweekly.reduce((s, r) => s + r.interest, 0)),
  };
}

// ---- US state rules: trade-in credit, rebates, local tax, Georgia TAVT ---------------------

export interface StateCarLoanInput {
  price: number;
  downPayment: number;
  tradeIn: number;
  /** Rebate applied at purchase (taxed or not according to the state's rule). */
  rebate: number;
  /** Local rate in percent (the "rate"/"first5000" kinds, or the chosen "options" rate). */
  localRate: number;
  /** Ohio: the trade-in credit only applies to new vehicles. */
  isNew: boolean;
  /** Annual interest rate in percent. */
  annualRate: number;
  months: number;
}

export interface StateCarLoanResult {
  /** Price the tax is charged on, after any allowed trade-in and rebate credits. */
  taxableAmount: number;
  stateTax: number;
  localTax: number;
  totalTax: number;
  /** Whether the trade-in reduced the taxable amount. */
  tradeInCredited: boolean;
  amountFinanced: number;
  monthlyPayment: number;
  totalInterest: number;
  /** Price + tax + interest. */
  totalCost: number;
}

/** Florida's county surtax applies only to the first $5,000 of a vehicle's price. */
export const SURTAX_LIMIT = 5_000;

export function calculateStateCarLoan(
  input: StateCarLoanInput,
  rules: VehicleTaxRules,
): StateCarLoanResult | null {
  const { price, downPayment, tradeIn, rebate, localRate, isNew, annualRate, months } = input;
  const amounts = [price, downPayment, tradeIn, rebate, localRate];
  if (amounts.some((n) => !Number.isFinite(n) || n < 0) || price === 0) return null;

  const tradeInCredited =
    tradeIn > 0 &&
    (rules.tradeIn === "deducted" || (rules.tradeIn === "new-vehicles-only" && isNew));
  const taxableAmount = roundCents(
    Math.max(
      0,
      price - (tradeInCredited ? tradeIn : 0) - (rules.rebates === "reduces" ? rebate : 0),
    ),
  );
  const stateTax = roundCents((taxableAmount * rules.stateRate) / 100);
  const local = rules.local.kind === "none" ? 0 : localRate;
  const localBase =
    rules.local.kind === "first5000" ? Math.min(taxableAmount, SURTAX_LIMIT) : taxableAmount;
  const localTax = roundCents((localBase * local) / 100);
  const totalTax = roundCents(stateTax + localTax);

  const amountFinanced = roundCents(Math.max(0, price + totalTax - downPayment - tradeIn - rebate));
  const monthlyPayment = calculateMonthlyPayment(amountFinanced, annualRate, months);
  if (Number.isNaN(monthlyPayment)) return null;
  const interest = totalInterest(amountFinanced, annualRate, months);

  return {
    taxableAmount,
    stateTax,
    localTax,
    totalTax,
    tradeInCredited,
    amountFinanced,
    monthlyPayment,
    totalInterest: interest,
    totalCost: roundCents(price + totalTax + interest),
  };
}
