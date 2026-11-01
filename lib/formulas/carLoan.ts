// Car loan = fixed-rate loan (lib/formulas/loan.ts) on the amount financed after down payment,
// trade-in and sales tax.
import { calculateMonthlyPayment, totalInterest } from "./loan";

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
