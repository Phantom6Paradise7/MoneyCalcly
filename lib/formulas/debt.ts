// Debt payoff math: fixed-payment payoff (credit cards, extra payments), snowball vs avalanche,
// personal loans with an origination fee, and student loans with extra payments.
// All money is in whole cents, like a statement: interest is rounded each month and the final
// payment is only what is left, so every table adds up exactly. Rates are APR in percent.
import {
  amortizationSchedule,
  calculateMonthlyPayment,
  roundCents,
  totalInterest,
  type AmortizationRow,
} from "./loan";

/** Longest payoff we simulate (100 years). Anything longer is reported, not computed. */
export const MAX_MONTHS = 1200;

function monthlyRate(apr: number): number {
  return apr / 100 / 12;
}

// ---- Fixed payment → payoff time ----------------------------------------------------------

export type PayoffResult =
  | {
      status: "ok";
      months: number;
      totalInterest: number;
      totalPaid: number;
      /** The last payment, usually smaller than the others. */
      finalPayment: number;
      schedule: AmortizationRow[];
    }
  | {
      /** The payment never gets ahead of the interest. */
      status: "payment-too-low";
      /** Interest charged in the first month. */
      monthlyInterest: number;
      /** Smallest payment that reduces the balance (one cent more than the interest). */
      minimumPayment: number;
    }
  | { status: "too-long"; maxMonths: number };

/**
 * Pays `payment` every month until the balance is gone. Interest is APR ÷ 12 on the balance,
 * rounded to the cent; the last payment is the remaining balance plus that month's interest.
 */
export function payoffWithPayment(
  balance: number,
  apr: number,
  payment: number,
): PayoffResult | null {
  if (![balance, apr, payment].every(Number.isFinite) || balance < 0 || apr < 0 || payment <= 0) {
    return null;
  }
  const fixedPayment = roundCents(payment);
  const firstInterest = roundCents(roundCents(balance) * monthlyRate(apr));
  if (balance > 0 && fixedPayment <= firstInterest) {
    return {
      status: "payment-too-low",
      monthlyInterest: firstInterest,
      minimumPayment: roundCents(firstInterest + 0.01),
    };
  }

  return simulateCardPayoff(balance, apr, () => fixedPayment);
}

/** Illustrative declining minimum: $35 or interest plus 1% of opening principal, whichever is higher. */
export function payoffWithIllustrativeMinimum(balance: number, apr: number): PayoffResult | null {
  if (![balance, apr].every(Number.isFinite) || balance < 0 || apr < 0) return null;
  return simulateCardPayoff(balance, apr, (principal, interest) =>
    Math.max(35, roundCents(interest + principal * 0.01)),
  );
}

function simulateCardPayoff(
  balance: number,
  apr: number,
  payment: (principal: number, interest: number) => number,
): PayoffResult {
  const r = monthlyRate(apr);
  let b = roundCents(balance);
  const schedule: AmortizationRow[] = [];
  let interestSum = 0;
  while (b > 0) {
    if (schedule.length >= MAX_MONTHS) return { status: "too-long", maxMonths: MAX_MONTHS };
    const interest = roundCents(b * r);
    const paid = Math.min(payment(b, interest), roundCents(b + interest));
    const principal = roundCents(paid - interest);
    b = roundCents(b - principal);
    interestSum = roundCents(interestSum + interest);
    schedule.push({ month: schedule.length + 1, payment: paid, principal, interest, balance: b });
  }
  return {
    status: "ok",
    months: schedule.length,
    totalInterest: interestSum,
    totalPaid: roundCents(roundCents(balance) + interestSum),
    finalPayment: schedule.at(-1)?.payment ?? 0,
    schedule,
  };
}

// ---- Target months → payment --------------------------------------------------------------

export interface TargetPayoff {
  /** Rounded monthly payment; the last one is adjusted to clear the balance exactly. */
  monthlyPayment: number;
  totalInterest: number;
  totalPaid: number;
  schedule: AmortizationRow[];
}

export function paymentForMonths(
  balance: number,
  apr: number,
  months: number,
): TargetPayoff | null {
  const monthlyPayment = calculateMonthlyPayment(balance, apr, months);
  if (Number.isNaN(monthlyPayment)) return null;
  const schedule = amortizationSchedule(balance, apr, months);
  const interest = totalInterest(balance, apr, months);
  return {
    monthlyPayment,
    totalInterest: interest,
    totalPaid: roundCents(roundCents(balance) + interest),
    schedule,
  };
}

// ---- Snowball vs avalanche ----------------------------------------------------------------

export interface Debt {
  name: string;
  balance: number;
  apr: number;
  minPayment: number;
}

export type DebtStrategy = "snowball" | "avalanche";

export interface DebtMonth {
  month: number;
  payment: number;
  interest: number;
  /** Total balance left across all debts. */
  balance: number;
  /** Names of debts cleared this month. */
  paidOff: string[];
}

export type DebtPlan =
  | {
      status: "ok";
      strategy: DebtStrategy;
      months: number;
      totalInterest: number;
      totalPaid: number;
      /** Debts in the order they are paid off, with the month each one is cleared. */
      payoffOrder: { index: number; name: string; month: number }[];
      schedule: DebtMonth[];
    }
  | { status: "payment-too-low"; monthlyInterest: number; monthlyBudget: number }
  | { status: "too-long"; maxMonths: number };

/** Payoff priority: snowball = smallest balance first, avalanche = highest APR first. */
export function payoffPriority(debts: Debt[], strategy: DebtStrategy): number[] {
  return debts
    .map((d, index) => ({ ...d, index }))
    .sort((a, b) =>
      strategy === "snowball"
        ? a.balance - b.balance || b.apr - a.apr || a.index - b.index
        : b.apr - a.apr || a.balance - b.balance || a.index - b.index,
    )
    .map((d) => d.index);
}

export function isValidDebt(d: Debt): boolean {
  return (
    [d.balance, d.apr, d.minPayment].every(Number.isFinite) &&
    d.balance >= 0 &&
    d.apr >= 0 &&
    d.minPayment >= 0
  );
}

/**
 * Pays every minimum, then puts the extra amount (plus the minimums of debts already cleared)
 * on the top-priority debt. The total monthly budget stays the same until everything is paid.
 */
export function planDebtPayoff(
  debts: Debt[],
  extraPayment: number,
  strategy: DebtStrategy,
): DebtPlan | null {
  if (
    debts.length === 0 ||
    !debts.every(isValidDebt) ||
    !Number.isFinite(extraPayment) ||
    extraPayment < 0
  ) {
    return null;
  }

  const budget = roundCents(debts.reduce((s, d) => s + d.minPayment, 0) + extraPayment);
  const rates = debts.map((d) => monthlyRate(d.apr));
  const balances = debts.map((d) => roundCents(d.balance));
  const firstInterest = roundCents(balances.reduce((s, b, i) => s + roundCents(b * rates[i]), 0));
  const startTotal = roundCents(balances.reduce((s, b) => s + b, 0));
  if (startTotal > 0 && budget <= firstInterest) {
    return { status: "payment-too-low", monthlyInterest: firstInterest, monthlyBudget: budget };
  }

  const order = payoffPriority(debts, strategy);
  const payoffMonth: (number | undefined)[] = debts.map((d) => (d.balance > 0 ? undefined : 0));
  const schedule: DebtMonth[] = [];
  let interestSum = 0;
  let paidSum = 0;

  while (balances.some((b) => b > 0)) {
    if (schedule.length >= MAX_MONTHS) return { status: "too-long", maxMonths: MAX_MONTHS };
    const month = schedule.length + 1;
    let interest = 0;
    for (let i = 0; i < debts.length; i++) {
      if (balances[i] <= 0) continue;
      const charge = roundCents(balances[i] * rates[i]);
      balances[i] = roundCents(balances[i] + charge);
      interest = roundCents(interest + charge);
    }

    let left = budget;
    // Minimums first, in list order.
    for (let i = 0; i < debts.length; i++) {
      if (balances[i] <= 0) continue;
      const pay = Math.min(debts[i].minPayment, balances[i], left);
      balances[i] = roundCents(balances[i] - pay);
      left = roundCents(left - pay);
    }
    // Everything left goes to the highest-priority debts.
    for (const i of order) {
      if (left <= 0) break;
      if (balances[i] <= 0) continue;
      const pay = Math.min(left, balances[i]);
      balances[i] = roundCents(balances[i] - pay);
      left = roundCents(left - pay);
    }

    const paidOff: string[] = [];
    for (const i of order) {
      if (balances[i] <= 0 && payoffMonth[i] === undefined) {
        payoffMonth[i] = month;
        paidOff.push(debts[i].name);
      }
    }
    const payment = roundCents(budget - left);
    interestSum = roundCents(interestSum + interest);
    paidSum = roundCents(paidSum + payment);
    schedule.push({
      month,
      payment,
      interest,
      balance: roundCents(balances.reduce((s, b) => s + b, 0)),
      paidOff,
    });
  }

  const payoffOrder = order
    .map((index) => ({ index, name: debts[index].name, month: payoffMonth[index] ?? 0 }))
    .sort((a, b) => a.month - b.month || order.indexOf(a.index) - order.indexOf(b.index));

  return {
    status: "ok",
    strategy,
    months: schedule.length,
    totalInterest: interestSum,
    totalPaid: paidSum,
    payoffOrder,
    schedule,
  };
}

// ---- Personal loan with an origination fee ------------------------------------------------

export type FeeMode = "percent" | "amount";

export interface PersonalLoanResult {
  monthlyPayment: number;
  fee: number;
  /** What you actually receive when the fee is taken from the loan. */
  netProceeds: number;
  totalInterest: number;
  /** Interest plus the fee: the full cost of borrowing. */
  totalCost: number;
  /** Everything repaid over the term (loan amount + interest). */
  totalRepaid: number;
  /** Annual rate that equates the payments with the net proceeds, in percent. */
  apr: number;
  schedule: AmortizationRow[];
}

/** Monthly rate i where the present value of `payments` equals `amount` (bisection). */
function solveMonthlyRate(amount: number, payments: number[]): number {
  const pv = (i: number) => payments.reduce((s, p, k) => s + p / Math.pow(1 + i, k + 1), 0);
  let lo = 0;
  let hi = 1;
  if (pv(0) <= amount) return 0;
  for (let n = 0; n < 200; n++) {
    const mid = (lo + hi) / 2;
    if (pv(mid) > amount) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** The fee is deducted from the loan, so you repay the full amount but receive less. */
export function personalLoan(
  amount: number,
  annualRate: number,
  months: number,
  feeValue: number,
  feeMode: FeeMode,
): PersonalLoanResult | null {
  if (!Number.isFinite(feeValue) || feeValue < 0) return null;
  const schedule = amortizationSchedule(amount, annualRate, months);
  if (schedule.length === 0 || amount <= 0) return null;
  const fee = roundCents(feeMode === "percent" ? (amount * feeValue) / 100 : feeValue);
  if (fee >= amount) return null;

  const interest = totalInterest(amount, annualRate, months);
  const netProceeds = roundCents(amount - fee);
  const i = solveMonthlyRate(
    netProceeds,
    schedule.map((r) => r.payment),
  );
  return {
    monthlyPayment: calculateMonthlyPayment(amount, annualRate, months),
    fee,
    netProceeds,
    totalInterest: interest,
    totalCost: roundCents(interest + fee),
    totalRepaid: roundCents(amount + interest),
    apr: i * 12 * 100,
    schedule,
  };
}

// ---- Student loan with extra payments -----------------------------------------------------

export interface StudentLoanResult {
  standard: { monthlyPayment: number; months: number; totalInterest: number };
  withExtra: { monthlyPayment: number; months: number; totalInterest: number };
  monthsSaved: number;
  interestSaved: number;
}

/** Standard repayment over `years`, compared with paying `extra` on top every month. */
export function studentLoan(
  balance: number,
  annualRate: number,
  years: number,
  extra: number,
): StudentLoanResult | null {
  if (!Number.isFinite(extra) || extra < 0 || balance <= 0) return null;
  const months = Math.round(years * 12);
  const standard = paymentForMonths(balance, annualRate, months);
  if (!standard) return null;
  const standardMonths = standard.schedule.length;
  // With no extra, the standard plan is the answer (its last payment absorbs the rounding).
  const faster =
    extra === 0
      ? { months: standardMonths, totalInterest: standard.totalInterest }
      : payoffWithPayment(balance, annualRate, standard.monthlyPayment + extra);
  if (!faster || ("status" in faster && faster.status !== "ok")) return null;
  return {
    standard: {
      monthlyPayment: standard.monthlyPayment,
      months: standardMonths,
      totalInterest: standard.totalInterest,
    },
    withExtra: {
      monthlyPayment: roundCents(standard.monthlyPayment + extra),
      months: faster.months,
      totalInterest: faster.totalInterest,
    },
    monthsSaved: standardMonths - faster.months,
    interestSaved: roundCents(standard.totalInterest - faster.totalInterest),
  };
}
