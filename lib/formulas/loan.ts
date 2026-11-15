// Fixed-rate, fully amortizing loan math (monthly payments, monthly compounding).
// Rates are annual percentages (6.5 means 6.5%). Invalid input returns NaN or an empty schedule.

export interface AmortizationRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  /** Balance remaining after this payment. */
  balance: number;
}

export interface AmortizationYear {
  year: number;
  payment: number;
  principal: number;
  interest: number;
  /** Balance remaining at the end of the year. */
  balance: number;
  months: AmortizationRow[];
}

/** Rounds to whole cents, the way lenders state payments and interest. */
export function roundCents(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function isValidLoan(principal: number, annualRate: number, months: number): boolean {
  return (
    Number.isFinite(principal) &&
    Number.isFinite(annualRate) &&
    Number.isInteger(months) &&
    principal >= 0 &&
    annualRate >= 0 &&
    months > 0
  );
}

/**
 * Payment for `payments` equal installments, `periodsPerYear` a year (12 monthly, 26 bi-weekly):
 * M = P · r / (1 − (1 + r)^−n) with r = annual rate / periodsPerYear, rounded to the cent like a
 * lender's stated payment. At 0% interest it is simply P / n.
 */
export function periodicPayment(
  principal: number,
  annualRate: number,
  periodsPerYear: number,
  payments: number,
): number {
  if (!isValidLoan(principal, annualRate, payments) || !(periodsPerYear > 0)) return NaN;
  const r = annualRate / 100 / periodsPerYear;
  if (r === 0) return roundCents(principal / payments);
  return roundCents((principal * r) / (1 - Math.pow(1 + r, -payments)));
}

/** Schedule in whole cents for any payment frequency; the final payment clears the balance. */
export function periodicSchedule(
  principal: number,
  annualRate: number,
  periodsPerYear: number,
  payments: number,
): AmortizationRow[] {
  const payment = periodicPayment(principal, annualRate, periodsPerYear, payments);
  if (Number.isNaN(payment)) return [];
  const r = annualRate / 100 / periodsPerYear;
  const rows: AmortizationRow[] = [];
  let balance = roundCents(principal);
  for (let n = 1; n <= payments; n++) {
    const interest = roundCents(balance * r);
    const principalPaid =
      n === payments ? balance : Math.min(balance, roundCents(payment - interest));
    balance = roundCents(balance - principalPaid);
    rows.push({
      month: n,
      payment: roundCents(principalPaid + interest),
      principal: principalPaid,
      interest,
      balance,
    });
  }
  return rows;
}

/** Monthly payment for a fixed-rate loan (see periodicPayment). */
export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  months: number,
): number {
  return periodicPayment(principal, annualRate, 12, months);
}

/** Sum of the schedule's interest, so it always matches the amortization table to the cent. */
export function totalInterest(principal: number, annualRate: number, months: number): number {
  if (!isValidLoan(principal, annualRate, months)) return NaN;
  return roundCents(
    amortizationSchedule(principal, annualRate, months).reduce((s, row) => s + row.interest, 0),
  );
}

/**
 * Month-by-month schedule in whole cents: the rounded payment, interest rounded each month,
 * and a final payment adjusted so the balance ends at exactly 0. Totals therefore add up.
 */
export function amortizationSchedule(
  principal: number,
  annualRate: number,
  months: number,
): AmortizationRow[] {
  return periodicSchedule(principal, annualRate, 12, months);
}

/** Groups a monthly schedule into 12-month years (the last year may be shorter). */
export function yearlySummary(schedule: AmortizationRow[]): AmortizationYear[] {
  const years: AmortizationYear[] = [];
  for (const row of schedule) {
    const year = Math.ceil(row.month / 12);
    let y = years[year - 1];
    if (!y) {
      y = { year, payment: 0, principal: 0, interest: 0, balance: 0, months: [] };
      years.push(y);
    }
    // Rounded as they accumulate so yearly totals equal the sum of the cent rows exactly.
    y.payment = roundCents(y.payment + row.payment);
    y.principal = roundCents(y.principal + row.principal);
    y.interest = roundCents(y.interest + row.interest);
    y.balance = row.balance;
    y.months.push(row);
  }
  return years;
}

/**
 * The largest loan a monthly payment covers at a fixed rate (the payment formula solved for the
 * principal), rounded down to whole dollars. NaN for invalid input.
 */
export function loanForPayment(monthlyPayment: number, annualRate: number, months: number): number {
  if (
    !Number.isFinite(monthlyPayment) ||
    !Number.isFinite(annualRate) ||
    monthlyPayment < 0 ||
    annualRate < 0 ||
    !Number.isInteger(months) ||
    months <= 0
  ) {
    return NaN;
  }
  const r = annualRate / 100 / 12;
  const principal =
    r === 0 ? monthlyPayment * months : (monthlyPayment * (1 - (1 + r) ** -months)) / r;
  // Floor, then step down if rounding the payment to cents would push it over the budget.
  let loan = Math.floor(principal);
  while (loan > 0 && calculateMonthlyPayment(loan, annualRate, months) > monthlyPayment) loan--;
  return loan;
}
