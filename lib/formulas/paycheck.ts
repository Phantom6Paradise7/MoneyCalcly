// US paycheck estimate: federal income tax, FICA, state income tax, state payroll taxes and an
// optional local tax, annualized and split per paycheck. Pure functions, no formatting.
//
// Federal income tax uses the basic 2026 standard withholding schedule for steady wages. Other
// Form W-4 entries and the final Form 1040 calculation are outside the model.

import {
  FEDERAL_BRACKETS,
  FEDERAL_STANDARD_DEDUCTION,
  MEDICARE,
  SOCIAL_SECURITY,
  US_401K,
  type FilingStatus,
  type MarginalBracket,
} from "@/lib/data/us-federal-tax";
import type { LocalTax, ScheduleRow, StateIncomeTax, UsState } from "@/lib/data/us-states/types";
import { roundCents } from "./loan";

export const PAY_FREQUENCIES = {
  weekly: 52,
  biweekly: 26,
  semimonthly: 24,
  monthly: 12,
} as const;

export type PayFrequency = keyof typeof PAY_FREQUENCIES;

export interface PaycheckInput {
  /** Gross pay for the year, before any deductions. */
  annualGross: number;
  frequency: PayFrequency;
  filing: FilingStatus;
  /** Pre-tax 401(k) contribution as a percent of gross pay (capped at the IRS limit). */
  k401Percent: number;
  /** Pre-tax (Section 125) health insurance premium taken from each paycheck. */
  healthPerPaycheck: number;
  /** null = federal taxes only. */
  state: UsState | null;
  /** Id of one of the state's `localTaxes` to include, if any. */
  localId?: string | null;
  /** Percent, for a local tax of kind "userRate" (e.g. 1 for 1%). */
  localRate?: number;
}

export interface PayrollTaxLine {
  label: string;
  amount: number;
}

/** Yearly amounts, in dollars and cents. */
export interface PaycheckAmounts {
  gross: number;
  federalIncomeTax: number;
  socialSecurity: number;
  medicare: number;
  stateIncomeTax: number;
  statePayrollTaxes: PayrollTaxLine[];
  localTax: number;
  k401: number;
  health: number;
  takeHome: number;
}

export interface PaycheckResult {
  annual: PaycheckAmounts;
  perPaycheck: PaycheckAmounts;
  paychecks: number;
  /** True when the 401(k) percentage was cut back to the IRS elective deferral limit. */
  k401Capped: boolean;
  federalTaxableIncome: number;
  stateWages: number;
}

/** Tax on `taxable` from marginal brackets (each rate applies above its `over`). */
export function marginalTax(brackets: MarginalBracket[], taxable: number): number {
  if (!(taxable > 0)) return 0;
  let tax = 0;
  for (let i = 0; i < brackets.length; i++) {
    const lower = brackets[i].over;
    if (taxable <= lower) break;
    const upper = brackets[i + 1]?.over ?? Infinity;
    tax += (Math.min(taxable, upper) - lower) * brackets[i].rate;
  }
  return tax;
}

/** Tax from a withholding schedule: base + (taxable − over) × rate on the row `taxable` falls in. */
export function scheduleTax(rows: ScheduleRow[], taxable: number): number {
  if (!(taxable > 0)) return 0;
  let row = rows[0];
  for (const r of rows) if (taxable > r.over) row = r;
  return row.base + (taxable - row.over) * row.rate;
}

/** Estimated annual federal withholding for steady wages and basic Form W-4 settings. */
export function federalIncomeTax(wages: number, filing: FilingStatus): number {
  const taxable = Math.max(0, wages - FEDERAL_STANDARD_DEDUCTION[filing]);
  return roundCents(marginalTax(FEDERAL_BRACKETS[filing], taxable));
}

/** Employee Social Security tax: 6.2% of wages up to the yearly wage base. */
export function socialSecurityTax(ficaWages: number): number {
  const wages = Math.max(0, ficaWages);
  return roundCents(Math.min(wages, SOCIAL_SECURITY.wageBase) * SOCIAL_SECURITY.rate);
}

/** Employee Medicare tax: 1.45% of all wages plus 0.9% Additional Medicare Tax above $200,000. */
export function medicareTax(ficaWages: number): number {
  const wages = Math.max(0, ficaWages);
  const additional = Math.max(0, wages - MEDICARE.additionalThreshold) * MEDICARE.additionalRate;
  return roundCents(wages * MEDICARE.rate + additional);
}

/** State income tax withheld on annual state wages, following the state's method. */
export function stateIncomeTax(rules: StateIncomeTax, wages: number, filing: FilingStatus): number {
  if (!(wages > 0)) return 0;
  const lowIncome = rules.lowIncomeExemption?.[filing];
  if (lowIncome !== undefined && wages <= lowIncome) return 0;
  const taxable = Math.max(0, wages - rules.deduction[filing]);
  const top = rules.topIncome?.[filing];
  let tax: number;
  if (top && taxable >= top.threshold) {
    const rate = top.rates.filter((r) => taxable >= r.from).at(-1)?.rate ?? top.rates[0].rate;
    tax = taxable * rate;
  } else {
    tax = scheduleTax(rules.schedule[filing], taxable);
  }
  tax -= rules.credit?.[filing] ?? 0;
  return roundCents(Math.max(0, tax));
}

function localTax(
  local: LocalTax,
  stateWages: number,
  stateTax: number,
  filing: FilingStatus,
  userRate: number,
): number {
  switch (local.kind) {
    case "schedule":
      return roundCents(
        scheduleTax(local.schedule, Math.max(0, stateWages - local.deduction[filing])),
      );
    case "surcharge":
      return roundCents(stateTax * local.rate);
    case "userRate": {
      const rate = Math.min(Math.max(0, userRate), local.maxRate) / 100;
      return roundCents(Math.max(0, stateWages) * rate);
    }
  }
}

export function isValidPaycheck(input: PaycheckInput): boolean {
  const { annualGross, k401Percent, healthPerPaycheck, frequency } = input;
  const paychecks = PAY_FREQUENCIES[frequency];
  return (
    Number.isFinite(annualGross) &&
    annualGross > 0 &&
    Number.isFinite(k401Percent) &&
    k401Percent >= 0 &&
    k401Percent <= 100 &&
    Number.isFinite(healthPerPaycheck) &&
    healthPerPaycheck >= 0 &&
    paychecks !== undefined &&
    // Pre-tax deductions can't exceed pay.
    healthPerPaycheck * paychecks +
      Math.min(annualGross * (k401Percent / 100), US_401K.electiveDeferralLimit) <=
      annualGross
  );
}

/** Full paycheck breakdown, or null for invalid input. */
export function calculatePaycheck(input: PaycheckInput): PaycheckResult | null {
  if (!isValidPaycheck(input)) return null;
  const { filing, state } = input;
  const paychecks = PAY_FREQUENCIES[input.frequency];
  const gross = roundCents(input.annualGross);

  const k401Wanted = roundCents((gross * input.k401Percent) / 100);
  const k401 = Math.min(k401Wanted, US_401K.electiveDeferralLimit);
  const health = roundCents(input.healthPerPaycheck * paychecks);

  // 401(k) deferrals reduce income-tax wages but not Social Security/Medicare wages; Section 125
  // health premiums reduce both.
  const federalWages = gross - k401 - health;
  const ficaWages = gross - health;

  const federal = federalIncomeTax(federalWages, filing);
  const socialSecurity = socialSecurityTax(ficaWages);
  const medicare = medicareTax(ficaWages);

  let stateWages = 0;
  let stateTax = 0;
  const payroll: PayrollTaxLine[] = [];
  let local = 0;
  if (state) {
    const rules = state.incomeTax;
    stateWages = rules
      ? gross - (rules.excludes401k ? k401 : 0) - (rules.excludesHealth ? health : 0)
      : ficaWages;
    stateTax = rules ? stateIncomeTax(rules, stateWages, filing) : 0;
    for (const t of state.payrollTaxes) {
      const base = t.base === "gross" ? gross : ficaWages;
      const amount = Math.min(base * t.rate, t.annualCap ?? Infinity);
      payroll.push({ label: t.label, amount: roundCents(Math.max(0, amount)) });
    }
    const chosen = state.localTaxes.find((l) => l.id === input.localId);
    if (chosen) local = localTax(chosen, stateWages, stateTax, filing, input.localRate ?? 0);
  }

  const annual = withTakeHome({
    gross,
    federalIncomeTax: federal,
    socialSecurity,
    medicare,
    stateIncomeTax: stateTax,
    statePayrollTaxes: payroll,
    localTax: local,
    k401,
    health,
  });
  const per = (n: number) => roundCents(n / paychecks);
  const perPaycheck = withTakeHome({
    gross: per(gross),
    federalIncomeTax: per(federal),
    socialSecurity: per(socialSecurity),
    medicare: per(medicare),
    stateIncomeTax: per(stateTax),
    statePayrollTaxes: payroll.map((p) => ({ label: p.label, amount: per(p.amount) })),
    localTax: per(local),
    k401: per(k401),
    // Entered per paycheck, so it stays exact.
    health: roundCents(input.healthPerPaycheck),
  });

  return {
    annual,
    perPaycheck,
    paychecks,
    k401Capped: k401 < k401Wanted,
    federalTaxableIncome: Math.max(0, federalWages - FEDERAL_STANDARD_DEDUCTION[filing]),
    stateWages,
  };
}

function withTakeHome(a: Omit<PaycheckAmounts, "takeHome">): PaycheckAmounts {
  const deductions =
    a.federalIncomeTax +
    a.socialSecurity +
    a.medicare +
    a.stateIncomeTax +
    a.statePayrollTaxes.reduce((s, p) => s + p.amount, 0) +
    a.localTax +
    a.k401 +
    a.health;
  return { ...a, takeHome: roundCents(a.gross - deductions) };
}
