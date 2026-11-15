// Mortgage payoff: how much extra a month pays a mortgage off by a target date. The effect of a
// given extra payment or lump sum comes from `overpayment` (lib/formulas/ukMortgageTools.ts), which
// is currency-agnostic.

import { calculateMonthlyPayment, roundCents } from "./loan";

export interface PayoffTargetResult {
  /** Current monthly principal and interest. */
  normalPayment: number;
  /** Payment that clears the balance in the target time. */
  targetPayment: number;
  /** targetPayment − normalPayment, rounded up to the next dollar so the target is met. */
  extraMonthly: number;
}

/**
 * Extra monthly payment needed to pay off `balance` in `targetYears` instead of the
 * `remainingYears` left. Null for invalid input or a target that isn't sooner.
 */
export function extraToPayOffIn(
  balance: number,
  annualRate: number,
  remainingYears: number,
  targetYears: number,
): PayoffTargetResult | null {
  if (
    ![balance, annualRate, remainingYears, targetYears].every(Number.isFinite) ||
    balance <= 0 ||
    annualRate < 0 ||
    !Number.isInteger(remainingYears) ||
    !Number.isInteger(targetYears) ||
    targetYears < 1 ||
    targetYears >= remainingYears
  ) {
    return null;
  }
  const normalPayment = calculateMonthlyPayment(balance, annualRate, remainingYears * 12);
  const targetPayment = calculateMonthlyPayment(balance, annualRate, targetYears * 12);
  return {
    normalPayment,
    targetPayment,
    extraMonthly: Math.ceil(roundCents(targetPayment - normalPayment)),
  };
}
