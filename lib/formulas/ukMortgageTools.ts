// UK mortgage tools: remortgage comparison and overpayments. Pure functions, amounts in pounds,
// money rounded to whole pence like the other loan formulas.

import {
  amortizationSchedule,
  calculateMonthlyPayment,
  roundCents,
  type AmortizationRow,
} from "./loan";

// ---- Remortgage -----------------------------------------------------------------------------

export interface RemortgageInput {
  balance: number;
  currentRate: number;
  /** Years left on the current mortgage. */
  remainingYears: number;
  newRate: number;
  newYears: number;
  /** Arrangement and other fees for the new deal, paid upfront. */
  fees: number;
  /** Early repayment charge on the current deal, percent of the balance (0 if none). */
  ercPercent: number;
  /** Length of the new deal in years, e.g. 2 or 5. */
  dealYears: number;
}

export interface RemortgageResult {
  currentPayment: number;
  newPayment: number;
  /** Current payment − new payment (negative if the new payment is higher). */
  monthlySaving: number;
  earlyRepaymentCharge: number;
  /** Fees + early repayment charge. */
  switchingCosts: number;
  dealMonths: number;
  /** Interest over the deal period on each mortgage. */
  currentInterest: number;
  newInterest: number;
  /**
   * Overall saving over the deal period: interest saved minus switching costs. Interest is used
   * rather than payments so a longer or shorter new term doesn't distort the comparison.
   */
  dealSaving: number;
  /** First month when the interest saved covers the switching costs; null if it never does. */
  breakEvenMonth: number | null;
}

export function remortgage(input: RemortgageInput): RemortgageResult | null {
  const { balance, currentRate, remainingYears, newRate, newYears, fees, ercPercent, dealYears } =
    input;
  const values = [
    balance,
    currentRate,
    remainingYears,
    newRate,
    newYears,
    fees,
    ercPercent,
    dealYears,
  ];
  if (
    !values.every(Number.isFinite) ||
    balance <= 0 ||
    currentRate < 0 ||
    newRate < 0 ||
    fees < 0 ||
    ercPercent < 0 ||
    ercPercent > 100 ||
    ![remainingYears, newYears, dealYears].every((y) => Number.isInteger(y) && y >= 1)
  ) {
    return null;
  }

  const currentMonths = remainingYears * 12;
  const newMonths = newYears * 12;
  const dealMonths = Math.min(dealYears * 12, newMonths);
  const current = amortizationSchedule(balance, currentRate, currentMonths);
  const next = amortizationSchedule(balance, newRate, newMonths);

  const earlyRepaymentCharge = roundCents((balance * ercPercent) / 100);
  const switchingCosts = roundCents(fees + earlyRepaymentCharge);

  let saved = 0;
  let breakEvenMonth: number | null = switchingCosts === 0 ? 0 : null;
  let currentInterest = 0;
  let newInterest = 0;
  for (let m = 0; m < newMonths; m++) {
    const a = current[m]?.interest ?? 0;
    const b = next[m].interest;
    saved += a - b;
    if (m < dealMonths) {
      currentInterest += a;
      newInterest += b;
    }
    if (breakEvenMonth === null && saved >= switchingCosts) breakEvenMonth = m + 1;
  }

  const currentPayment = calculateMonthlyPayment(balance, currentRate, currentMonths);
  const newPayment = calculateMonthlyPayment(balance, newRate, newMonths);
  return {
    currentPayment,
    newPayment,
    monthlySaving: roundCents(currentPayment - newPayment),
    earlyRepaymentCharge,
    switchingCosts,
    dealMonths,
    currentInterest: roundCents(currentInterest),
    newInterest: roundCents(newInterest),
    dealSaving: roundCents(currentInterest - newInterest - switchingCosts),
    breakEvenMonth,
  };
}

// ---- Overpayments ---------------------------------------------------------------------------

export interface OverpaymentInput {
  balance: number;
  annualRate: number;
  remainingYears: number;
  /** Extra paid every month on top of the normal payment. */
  monthlyOverpayment: number;
  /** One-off payment made now, before the next monthly payment. */
  lumpSum: number;
}

export interface OverpaymentYear {
  year: number;
  /** Balance at the end of the year without and with overpayments. */
  balanceWithout: number;
  balanceWith: number;
}

export interface OverpaymentResult {
  monthlyPayment: number;
  monthsWithout: number;
  monthsWith: number;
  monthsSaved: number;
  interestWithout: number;
  interestWith: number;
  interestSaved: number;
  /** Overpayments in the first 12 months as a percent of today's balance. */
  firstYearOverpaymentPercent: number;
  years: OverpaymentYear[];
  /** Monthly payments after applying any lump sum at time zero. */
  scheduleWith: AmortizationRow[];
}

/** Month-by-month balance with optional overpayments; interest rounded to pence each month. */
function simulate(balance: number, annualRate: number, payment: number, extra: number) {
  const r = annualRate / 100 / 12;
  let owed = balance;
  let interest = 0;
  let months = 0;
  const schedule: AmortizationRow[] = [];
  while (owed > 0 && months < 1_200) {
    const opening = owed;
    const monthInterest = roundCents(owed * r);
    interest += monthInterest;
    owed = roundCents(Math.max(0, owed + monthInterest - payment - extra));
    // Pence left over from rounding the payment are cleared with the final payment, as in
    // amortizationSchedule, instead of adding an extra month.
    if (owed > 0 && owed < payment * 0.005) owed = 0;
    months++;
    const principal = roundCents(opening - owed);
    schedule.push({
      month: months,
      principal,
      interest: monthInterest,
      payment: roundCents(principal + monthInterest),
      balance: owed,
    });
  }
  return { months, interest: roundCents(interest), schedule };
}

export function overpayment(input: OverpaymentInput): OverpaymentResult | null {
  const { balance, annualRate, remainingYears, monthlyOverpayment, lumpSum } = input;
  if (
    ![balance, annualRate, remainingYears, monthlyOverpayment, lumpSum].every(Number.isFinite) ||
    balance <= 0 ||
    annualRate < 0 ||
    monthlyOverpayment < 0 ||
    lumpSum < 0 ||
    lumpSum >= balance ||
    !Number.isInteger(remainingYears) ||
    remainingYears < 1
  ) {
    return null;
  }

  const months = remainingYears * 12;
  // The contractual payment stays the same; overpayments shorten the term.
  const monthlyPayment = calculateMonthlyPayment(balance, annualRate, months);
  const without = simulate(balance, annualRate, monthlyPayment, 0);
  const withExtra = simulate(
    roundCents(balance - lumpSum),
    annualRate,
    monthlyPayment,
    monthlyOverpayment,
  );

  const yearCount = Math.ceil(without.months / 12);
  const years: OverpaymentYear[] = [];
  for (let y = 1; y <= yearCount; y++) {
    const i = Math.min(y * 12, without.months) - 1;
    years.push({
      year: y,
      balanceWithout: without.schedule[i]?.balance ?? 0,
      balanceWith: withExtra.schedule[Math.min(y * 12, withExtra.months) - 1]?.balance ?? 0,
    });
  }
  for (const y of years) if (y.year * 12 > withExtra.months) y.balanceWith = 0;

  return {
    monthlyPayment,
    monthsWithout: without.months,
    monthsWith: withExtra.months,
    monthsSaved: without.months - withExtra.months,
    interestWithout: without.interest,
    interestWith: withExtra.interest,
    interestSaved: roundCents(without.interest - withExtra.interest),
    firstYearOverpaymentPercent: ((lumpSum + monthlyOverpayment * 12) / balance) * 100,
    years,
    scheduleWith: withExtra.schedule,
  };
}
