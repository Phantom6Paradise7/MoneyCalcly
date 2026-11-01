// Shared growth math: compound interest with regular contributions, savings goals and inflation.
// Rates are annual percentages (5 means 5%). Invalid input returns null.

export type Compounding = "yearly" | "monthly" | "daily";

export const COMPOUNDS_PER_YEAR: Record<Compounding, number> = {
  yearly: 1,
  monthly: 12,
  daily: 365,
};

/**
 * Monthly rate equivalent to the annual rate compounded n times a year: (1 + r/n)^(n/12) − 1.
 * Lets monthly contributions be combined with any compounding frequency.
 */
export function effectiveMonthlyRate(annualRate: number, compounding: Compounding): number {
  const n = COMPOUNDS_PER_YEAR[compounding];
  return Math.pow(1 + annualRate / 100 / n, n / 12) - 1;
}

export interface GrowthYear {
  year: number;
  /** Balance at the end of the year. */
  balance: number;
  /** Starting amount plus all contributions so far. */
  contributions: number;
  /** Interest earned so far (balance − contributions). */
  interest: number;
}

export interface CompoundGrowthInput {
  principal: number;
  /** Added at the end of every month. */
  monthlyContribution: number;
  annualRate: number;
  years: number;
  compounding: Compounding;
}

export interface CompoundGrowthResult {
  finalBalance: number;
  totalContributions: number;
  interestEarned: number;
  yearly: GrowthYear[];
}

export function compoundGrowth(input: CompoundGrowthInput): CompoundGrowthResult | null {
  const { principal, monthlyContribution, annualRate, years, compounding } = input;
  if (
    ![principal, monthlyContribution, annualRate].every(Number.isFinite) ||
    principal < 0 ||
    monthlyContribution < 0 ||
    annualRate < 0 ||
    !Number.isInteger(years) ||
    years < 1
  ) {
    return null;
  }

  const i = effectiveMonthlyRate(annualRate, compounding);
  const yearly: GrowthYear[] = [];
  let balance = principal;
  for (let month = 1; month <= years * 12; month++) {
    balance = balance * (1 + i) + monthlyContribution;
    if (month % 12 === 0) {
      const contributions = principal + monthlyContribution * month;
      yearly.push({ year: month / 12, balance, contributions, interest: balance - contributions });
    }
  }

  const totalContributions = principal + monthlyContribution * years * 12;
  return {
    finalBalance: balance,
    totalContributions,
    interestEarned: balance - totalContributions,
    yearly,
  };
}

export interface SavingsGoalInput {
  goal: number;
  currentSavings: number;
  annualRate: number;
  /** Whole months until the target date. */
  months: number;
}

export interface SavingsGoalResult {
  /** Deposit needed at the end of each month (0 when current savings already get there). */
  monthlySaving: number;
  totalDeposits: number;
  /** Interest earned on savings and deposits by the target date. */
  interestEarned: number;
  /** What current savings grow to with no further deposits. */
  currentSavingsGrowTo: number;
}

/** Monthly compounding: deposit = (goal − current·(1+i)^n) · i / ((1+i)^n − 1). */
export function requiredMonthlySaving(input: SavingsGoalInput): SavingsGoalResult | null {
  const { goal, currentSavings, annualRate, months } = input;
  if (
    ![goal, currentSavings, annualRate].every(Number.isFinite) ||
    goal <= 0 ||
    currentSavings < 0 ||
    annualRate < 0 ||
    !Number.isInteger(months) ||
    months < 1
  ) {
    return null;
  }

  const i = annualRate / 100 / 12;
  const growth = Math.pow(1 + i, months);
  const currentSavingsGrowTo = currentSavings * growth;
  const shortfall = goal - currentSavingsGrowTo;

  if (shortfall <= 0) {
    return {
      monthlySaving: 0,
      totalDeposits: 0,
      interestEarned: currentSavingsGrowTo - currentSavings,
      currentSavingsGrowTo,
    };
  }

  const monthlySaving = i === 0 ? shortfall / months : (shortfall * i) / (growth - 1);
  const totalDeposits = monthlySaving * months;
  return {
    monthlySaving,
    totalDeposits,
    interestEarned: goal - currentSavings - totalDeposits,
    currentSavingsGrowTo,
  };
}

/** Whole months from (year, month) to (year, month); months are 1-12. */
export function monthsBetween(
  from: { year: number; month: number },
  to: { year: number; month: number },
): number {
  return (to.year - from.year) * 12 + (to.month - from.month);
}

export interface InflationYear {
  year: number;
  /** What today's amount will cost in that year. */
  futureCost: number;
  /** What the same amount of money will buy, in today's dollars. */
  purchasingPower: number;
}

export interface InflationResult {
  futureCost: number;
  purchasingPower: number;
  /** Share of purchasing power lost, in percent. */
  purchasingPowerLost: number;
  yearly: InflationYear[];
}

/** Constant annual inflation: cost × (1 + r)^t and value ÷ (1 + r)^t. No historical CPI. */
export function inflationImpact(
  amount: number,
  annualRate: number,
  years: number,
): InflationResult | null {
  if (
    !Number.isFinite(amount) ||
    !Number.isFinite(annualRate) ||
    amount < 0 ||
    annualRate <= -100 ||
    !Number.isInteger(years) ||
    years < 1
  ) {
    return null;
  }
  const factor = (t: number) => Math.pow(1 + annualRate / 100, t);
  const yearly = Array.from({ length: years }, (_, k) => ({
    year: k + 1,
    futureCost: amount * factor(k + 1),
    purchasingPower: amount / factor(k + 1),
  }));
  const last = yearly[yearly.length - 1];
  return {
    futureCost: last.futureCost,
    purchasingPower: last.purchasingPower,
    purchasingPowerLost: amount > 0 ? (1 - last.purchasingPower / amount) * 100 : 0,
    yearly,
  };
}
