// Mortgage payment = fixed-rate loan payment (lib/formulas/loan.ts) plus the monthly share of
// annual property tax, homeowners insurance, PMI and HOA dues.
import { amortizationSchedule, calculateMonthlyPayment, totalInterest } from "./loan";

export type DownPaymentMode = "amount" | "percent";

export interface MortgageInput {
  homePrice: number;
  /** Cash down payment in dollars (convert a percentage with downPaymentAmount first). */
  downPayment: number;
  /** Annual interest rate in percent. */
  annualRate: number;
  years: number;
  /** Yearly amounts in dollars; 0 when not applicable. */
  propertyTaxYear?: number;
  insuranceYear?: number;
  pmiYear?: number;
  hoaYear?: number;
}

export interface MortgageResult {
  loanAmount: number;
  downPaymentPercent: number;
  /** Monthly amounts. */
  principalAndInterest: number;
  propertyTax: number;
  insurance: number;
  pmi: number;
  hoa: number;
  totalMonthly: number;
  /** Interest over the full term. */
  totalInterest: number;
  /**
   * Month in which the scheduled balance first reaches 78% of the home price, when PMI usually
   * ends automatically on conventional loans. Undefined when no PMI is entered.
   */
  pmiEndMonth?: number;
}

/** PMI on conventional loans terminates automatically at 78% loan-to-value (US HPA). */
export const PMI_AUTO_CANCEL_LTV = 0.78;

/** Converts the down payment input to dollars, capped at the home price. */
export function downPaymentAmount(homePrice: number, value: number, mode: DownPaymentMode): number {
  if (!Number.isFinite(homePrice) || !Number.isFinite(value) || homePrice < 0 || value < 0) {
    return NaN;
  }
  const amount = mode === "percent" ? (homePrice * value) / 100 : value;
  return Math.min(amount, homePrice);
}

function nonNegative(n: number | undefined): number {
  return n !== undefined && Number.isFinite(n) && n > 0 ? n : 0;
}

export function calculateMortgage(input: MortgageInput): MortgageResult | null {
  const { homePrice, downPayment, annualRate, years } = input;
  if (
    !Number.isFinite(homePrice) ||
    !Number.isFinite(downPayment) ||
    homePrice <= 0 ||
    downPayment < 0 ||
    downPayment > homePrice
  ) {
    return null;
  }
  const months = Math.round(years * 12);
  const loanAmount = homePrice - downPayment;
  const principalAndInterest = calculateMonthlyPayment(loanAmount, annualRate, months);
  if (Number.isNaN(principalAndInterest)) return null;

  const propertyTax = nonNegative(input.propertyTaxYear) / 12;
  const insurance = nonNegative(input.insuranceYear) / 12;
  const pmi = nonNegative(input.pmiYear) / 12;
  const hoa = nonNegative(input.hoaYear) / 12;

  let pmiEndMonth: number | undefined;
  if (pmi > 0) {
    const threshold = homePrice * PMI_AUTO_CANCEL_LTV;
    pmiEndMonth =
      loanAmount <= threshold
        ? 0
        : amortizationSchedule(loanAmount, annualRate, months).find((r) => r.balance <= threshold)
            ?.month;
  }

  return {
    loanAmount,
    downPaymentPercent: (downPayment / homePrice) * 100,
    principalAndInterest,
    propertyTax,
    insurance,
    pmi,
    hoa,
    totalMonthly: principalAndInterest + propertyTax + insurance + pmi + hoa,
    totalInterest: totalInterest(loanAmount, annualRate, months),
    pmiEndMonth,
  };
}
