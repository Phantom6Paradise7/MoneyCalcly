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

/** Balance below this counts as paid off (absorbs floating-point drift). */
const EPSILON = 1e-6;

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
 * Standard amortization formula: M = P · r / (1 − (1 + r)^−n), with r = annual rate / 12.
 * At 0% interest the payment is simply P / n.
 */
export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  months: number,
): number {
  if (!isValidLoan(principal, annualRate, months)) return NaN;
  const r = annualRate / 100 / 12;
  if (r === 0) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}

export function totalInterest(principal: number, annualRate: number, months: number): number {
  const payment = calculateMonthlyPayment(principal, annualRate, months);
  if (Number.isNaN(payment)) return NaN;
  return Math.max(0, payment * months - principal);
}

export function amortizationSchedule(
  principal: number,
  annualRate: number,
  months: number,
): AmortizationRow[] {
  const payment = calculateMonthlyPayment(principal, annualRate, months);
  if (Number.isNaN(payment)) return [];
  const r = annualRate / 100 / 12;
  const rows: AmortizationRow[] = [];
  let balance = principal;
  for (let month = 1; month <= months; month++) {
    const interest = balance * r;
    // The last payment clears whatever is left, so the schedule always ends at exactly 0.
    const principalPaid = month === months ? balance : payment - interest;
    balance = Math.max(0, balance - principalPaid);
    if (balance < EPSILON) balance = 0;
    rows.push({
      month,
      payment: principalPaid + interest,
      principal: principalPaid,
      interest,
      balance,
    });
  }
  return rows;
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
    y.payment += row.payment;
    y.principal += row.principal;
    y.interest += row.interest;
    y.balance = row.balance;
    y.months.push(row);
  }
  return years;
}
