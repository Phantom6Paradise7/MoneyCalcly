// First-time buyer mortgage estimate (UK): payment, LTV, deposit targets, a rough borrowing range
// from income and Stamp Duty with first-time buyer relief (England and Northern Ireland).

import { SDLT_FIRST_TIME_BUYER } from "@/lib/data/uk-tax";
import { calculateMonthlyPayment, roundCents, totalInterest } from "./loan";
import { stampDuty } from "./ukTax";

/**
 * Income multiples for the rough borrowing estimate. An assumption, not a lender rule: many UK
 * lenders lend around 4 to 4.5 times income, but each lender sets its own limits.
 */
export const INCOME_MULTIPLES = { low: 4, high: 4.5 } as const;

/** Deposit sizes shown as targets (percent of the price). */
export const DEPOSIT_TARGETS = [5, 10, 15] as const;

export interface FirstTimeBuyerInput {
  price: number;
  deposit: number;
  /** Gross yearly income of each applicant (second can be 0). */
  incomes: number[];
  annualRate: number;
  years: number;
}

export interface FirstTimeBuyerResult {
  loanAmount: number;
  /** Loan-to-value, percent. */
  ltv: number;
  depositPercent: number;
  monthlyPayment: number;
  totalInterest: number;
  /** Deposit amounts for each DEPOSIT_TARGETS percentage, with the loan and payment that follow. */
  depositTargets: { percent: number; deposit: number; loan: number; monthlyPayment: number }[];
  totalIncome: number;
  borrowing: { low: number; high: number };
  /** How the loan compares with the borrowing estimate. */
  borrowingStatus: "within" | "stretch" | "above";
  stampDuty: number;
  /** Stamp Duty a home mover (no relief) would pay on the same price. */
  stampDutyWithoutRelief: number;
  reliefApplies: boolean;
  /** Deposit + Stamp Duty: cash needed on completion, before fees. */
  upfrontCash: number;
}

export function isValidFirstTimeBuyer(input: FirstTimeBuyerInput): boolean {
  const { price, deposit, incomes, annualRate, years } = input;
  return (
    [price, deposit, annualRate, years, ...incomes].every(Number.isFinite) &&
    price > 0 &&
    deposit >= 0 &&
    deposit < price &&
    incomes.every((i) => i >= 0) &&
    annualRate >= 0 &&
    Number.isInteger(years) &&
    years >= 1 &&
    years <= 40
  );
}

export function firstTimeBuyer(input: FirstTimeBuyerInput): FirstTimeBuyerResult | null {
  if (!isValidFirstTimeBuyer(input)) return null;
  const { price, deposit, incomes, annualRate, years } = input;
  const months = years * 12;
  const loanAmount = roundCents(price - deposit);
  const totalIncome = roundCents(incomes.reduce((s, i) => s + i, 0));
  const borrowing = {
    low: roundCents(totalIncome * INCOME_MULTIPLES.low),
    high: roundCents(totalIncome * INCOME_MULTIPLES.high),
  };
  const sdlt = stampDuty(price, true);

  return {
    loanAmount,
    ltv: (loanAmount / price) * 100,
    depositPercent: (deposit / price) * 100,
    monthlyPayment: calculateMonthlyPayment(loanAmount, annualRate, months),
    totalInterest: totalInterest(loanAmount, annualRate, months),
    depositTargets: DEPOSIT_TARGETS.map((percent) => {
      const targetDeposit = roundCents((price * percent) / 100);
      const loan = roundCents(price - targetDeposit);
      return {
        percent,
        deposit: targetDeposit,
        loan,
        monthlyPayment: calculateMonthlyPayment(loan, annualRate, months),
      };
    }),
    totalIncome,
    borrowing,
    borrowingStatus:
      loanAmount <= borrowing.low ? "within" : loanAmount <= borrowing.high ? "stretch" : "above",
    stampDuty: sdlt,
    stampDutyWithoutRelief: stampDuty(price, false),
    reliefApplies: price <= SDLT_FIRST_TIME_BUYER.maxPrice,
    upfrontCash: roundCents(deposit + sdlt),
  };
}
