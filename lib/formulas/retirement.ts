// Retirement account projections: US 401(k) with employer match, Canadian RRSP.
import { employeeDeferralLimit } from "@/lib/data/us-retirement";
import { rrspNewRoom } from "@/lib/data/canada";
import { roundCents } from "./loan";

// ---- 401(k) -------------------------------------------------------------------------------

export interface FourOhOneKInput {
  age: number;
  retirementAge: number;
  salary: number;
  /** % raise each year. */
  salaryGrowth: number;
  /** % of salary you contribute. */
  contributionPercent: number;
  /** Employer matches this % of your contributions... */
  matchRate: number;
  /** ...on contributions up to this % of salary. */
  matchLimitPercent: number;
  currentBalance: number;
  /** Expected yearly return, %. */
  annualReturn: number;
}

export interface FourOhOneKYear {
  age: number;
  salary: number;
  yourContribution: number;
  employerContribution: number;
  balance: number;
}

export interface FourOhOneKResult {
  finalBalance: number;
  yourContributions: number;
  employerContributions: number;
  /** Investment growth: final balance − starting balance − all contributions. */
  growth: number;
  years: FourOhOneKYear[];
  /** This year's planned contribution vs this year's IRS limit (with catch-up for your age). */
  firstYearContribution: number;
  firstYearLimit: number;
  /** True when your planned contribution is over the limit in any projected year. */
  capped: boolean;
}

/**
 * Contributions are spread evenly over the year and invested monthly; the return compounds
 * monthly at the equivalent of the yearly rate. Your contribution is capped at the current IRS
 * limit for your age (limits are not projected to rise). The match is on what you contribute.
 */
export function project401k(input: FourOhOneKInput): FourOhOneKResult | null {
  const values = Object.values(input) as number[];
  if (!values.every(Number.isFinite)) return null;
  const { age, retirementAge, salary, salaryGrowth, contributionPercent, matchRate } = input;
  const { matchLimitPercent, currentBalance, annualReturn } = input;
  if (
    !Number.isInteger(age) ||
    !Number.isInteger(retirementAge) ||
    retirementAge <= age ||
    salary < 0 ||
    contributionPercent < 0 ||
    contributionPercent > 100 ||
    matchRate < 0 ||
    matchLimitPercent < 0 ||
    currentBalance < 0 ||
    annualReturn <= -100 ||
    salaryGrowth <= -100
  ) {
    return null;
  }

  const monthlyRate = Math.pow(1 + annualReturn / 100, 1 / 12) - 1;
  let balance = currentBalance;
  let yours = 0;
  let employer = 0;
  let capped = false;
  const years: FourOhOneKYear[] = [];

  for (let y = 0; y < retirementAge - age; y++) {
    const yearAge = age + y;
    const yearSalary = salary * Math.pow(1 + salaryGrowth / 100, y);
    const planned = (yearSalary * contributionPercent) / 100;
    const limit = employeeDeferralLimit(yearAge);
    if (planned > limit) capped = true;
    const yourContribution = roundCents(Math.min(planned, limit));
    const matchable = Math.min(yourContribution, (yearSalary * matchLimitPercent) / 100);
    const employerContribution = roundCents((matchable * matchRate) / 100);

    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + monthlyRate) + (yourContribution + employerContribution) / 12;
    }
    yours += yourContribution;
    employer += employerContribution;
    years.push({
      age: yearAge + 1,
      salary: roundCents(yearSalary),
      yourContribution,
      employerContribution,
      balance: roundCents(balance),
    });
  }

  const finalBalance = roundCents(balance);
  return {
    finalBalance,
    yourContributions: roundCents(yours),
    employerContributions: roundCents(employer),
    growth: roundCents(finalBalance - currentBalance - yours - employer),
    years,
    firstYearContribution: roundCents((salary * contributionPercent) / 100),
    firstYearLimit: employeeDeferralLimit(age),
    capped,
  };
}

// ---- RRSP ---------------------------------------------------------------------------------

export interface RrspInput {
  currentBalance: number;
  /** Contributed at the end of each year. */
  yearlyContribution: number;
  years: number;
  annualReturn: number;
  /** Combined federal + provincial marginal tax rate, %. */
  marginalTaxRate: number;
  previousYearIncome: number;
  /** Unused contribution room carried forward (from your CRA notice of assessment). */
  unusedRoom: number;
}

export interface RrspResult {
  futureValue: number;
  totalContributions: number;
  growth: number;
  /** Estimated refund for one year's contribution: contribution × marginal rate. */
  yearlyTaxRefund: number;
  totalTaxRefunds: number;
  /** This year's deduction limit: new room (18% of income, capped) + unused room. */
  contributionRoom: number;
  /** How far the yearly contribution is above the room (0 when within it). */
  overContribution: number;
  balances: number[];
}

export function projectRrsp(input: RrspInput): RrspResult | null {
  const values = Object.values(input) as number[];
  if (!values.every(Number.isFinite)) return null;
  const { currentBalance, yearlyContribution, years, annualReturn, marginalTaxRate } = input;
  if (
    currentBalance < 0 ||
    yearlyContribution < 0 ||
    !Number.isInteger(years) ||
    years < 1 ||
    annualReturn <= -100 ||
    marginalTaxRate < 0 ||
    marginalTaxRate > 100 ||
    input.previousYearIncome < 0 ||
    input.unusedRoom < 0
  ) {
    return null;
  }

  let balance = currentBalance;
  const balances: number[] = [];
  for (let y = 0; y < years; y++) {
    balance = balance * (1 + annualReturn / 100) + yearlyContribution;
    balances.push(roundCents(balance));
  }
  const totalContributions = roundCents(yearlyContribution * years);
  const futureValue = roundCents(balance);
  const contributionRoom = roundCents(rrspNewRoom(input.previousYearIncome) + input.unusedRoom);
  const yearlyTaxRefund = roundCents((yearlyContribution * marginalTaxRate) / 100);
  return {
    futureValue,
    totalContributions,
    growth: roundCents(futureValue - currentBalance - totalContributions),
    yearlyTaxRefund,
    totalTaxRefunds: roundCents(yearlyTaxRefund * years),
    contributionRoom,
    overContribution: roundCents(Math.max(0, yearlyContribution - contributionRoom)),
    balances,
  };
}
