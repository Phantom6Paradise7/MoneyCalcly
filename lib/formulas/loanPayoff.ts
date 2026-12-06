import { calculateMonthlyPayment, roundCents, type AmortizationRow } from "./loan";
import { addMonths, parseYearMonth, toYearMonthValue } from "@/lib/utils/yearMonth";

export const LOAN_PAYOFF_LIMITS = {
  balance: { min: 1, max: 10_000_000 },
  rate: { min: 0, max: 50 },
  months: { min: 1, max: 600 },
  payment: { min: 0.01, max: 20_000_000 },
  extra: { min: 0, max: 20_000_000 },
  lump: { min: 0, max: 10_000_000 },
  fee: { min: 0, max: 10_000_000 },
};

export function loanPaymentDate(firstPayment: string, installment: number): string | null {
  const match = /^(\d{4}-\d{2})-(\d{2})$/.exec(firstPayment);
  if (!match || !Number.isInteger(installment) || installment < 1 || installment > 600) {
    return null;
  }
  const firstMonth = parseYearMonth(match[1]);
  const day = Number(match[2]);
  const lastDay = ({ year, month }: { year: number; month: number }) =>
    new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (
    !firstMonth ||
    firstMonth.year < 1900 ||
    firstMonth.year > 2099 ||
    day < 1 ||
    day > lastDay(firstMonth)
  ) {
    return null;
  }
  const target = addMonths(firstMonth, installment - 1);
  const dueDay = Math.min(day, lastDay(target));
  return `${toYearMonthValue(target)}-${String(dueDay).padStart(2, "0")}`;
}

type PaymentBasis = { months: number } | { payment: number };

type LoanPayoffInput = {
  balance: number;
  annualRate: number;
  basis: PaymentBasis;
  extraMonthly: number;
  lumpSum: number;
  fee: number;
};

function inBounds(value: number, bounds: { min: number; max: number }) {
  return Number.isFinite(value) && value >= bounds.min && value <= bounds.max;
}

function monthlyInterestInCents(balanceCents: number, annualRate: number) {
  return Math.round((balanceCents * annualRate) / 1200 + 1e-9);
}

/** Values are stored in integer cents until a schedule row is written. */
function paymentSchedule(
  balance: number,
  rate: number,
  payment: number,
  maxMonths: number,
  settleAtTerm = false,
): AmortizationRow[] {
  let balanceCents = Math.round(balance * 100);
  const paymentCents = Math.round(payment * 100);
  const rows: AmortizationRow[] = [];
  for (let month = 1; balanceCents > 0 && month <= maxMonths; month++) {
    const interest = monthlyInterestInCents(balanceCents, rate);
    const amountDue = balanceCents + interest;
    const paid =
      settleAtTerm && month === maxMonths ? amountDue : Math.min(amountDue, paymentCents);
    const principal = paid - interest;
    balanceCents -= principal;
    rows.push({
      month,
      payment: paid / 100,
      principal: principal / 100,
      interest: interest / 100,
      balance: balanceCents / 100,
    });
  }
  return rows;
}

function totalInterest(schedule: AmortizationRow[]) {
  return roundCents(schedule.reduce((total, row) => total + row.interest, 0));
}

/** Fixed monthly interest. The lump sum goes to principal before any interest is charged. */
export function compareLoanPayoff(input: LoanPayoffInput) {
  const { basis, annualRate } = input;
  const limits = LOAN_PAYOFF_LIMITS;
  if (
    !inBounds(input.balance, limits.balance) ||
    !inBounds(annualRate, limits.rate) ||
    !inBounds(input.extraMonthly, limits.extra) ||
    !inBounds(input.lumpSum, limits.lump) ||
    !inBounds(input.fee, limits.fee) ||
    roundCents(input.lumpSum) > roundCents(input.balance)
  ) {
    return null;
  }
  if (
    "months" in basis
      ? !Number.isInteger(basis.months) || !inBounds(basis.months, limits.months)
      : !inBounds(basis.payment, limits.payment)
  ) {
    return null;
  }

  const balance = roundCents(input.balance);
  const lumpSum = roundCents(input.lumpSum);
  const fee = roundCents(input.fee);
  const payment =
    "months" in basis
      ? calculateMonthlyPayment(balance, annualRate, basis.months)
      : roundCents(basis.payment);
  if (Math.round(payment * 100) <= monthlyInterestInCents(Math.round(balance * 100), annualRate)) {
    return null;
  }

  const baseline = paymentSchedule(
    balance,
    annualRate,
    payment,
    "months" in basis ? basis.months : limits.months.max,
    "months" in basis,
  );
  if (!baseline.length || baseline.at(-1)?.balance !== 0) return null;

  const accelerated = paymentSchedule(
    roundCents(balance - lumpSum),
    annualRate,
    roundCents(payment + input.extraMonthly),
    baseline.length,
    "months" in basis,
  );
  const baselineInterest = totalInterest(baseline);
  const acceleratedInterest = totalInterest(accelerated);
  const interestSaved = roundCents(baselineInterest - acceleratedInterest);
  return {
    payment,
    lumpSum,
    fee,
    baseline,
    accelerated,
    baselineInterest,
    acceleratedInterest,
    interestSaved,
    netSavings: roundCents(interestSaved - fee),
    monthsSaved: baseline.length - accelerated.length,
  };
}
