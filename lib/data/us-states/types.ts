import type { FilingStatus } from "../us-federal-tax";

/** One row of a withholding schedule: tax = base + (taxable − over) × rate, for taxable > over. */
export interface ScheduleRow {
  over: number;
  rate: number;
  base: number;
}

/**
 * A state's annualized income tax withholding method. Annual taxable wages = state wages −
 * `deduction`; the tax comes from `schedule`, minus any `credit`. A flat tax is a one-row schedule.
 */
export interface StateIncomeTax {
  schedule: Record<FilingStatus, ScheduleRow[]>;
  deduction: Record<FilingStatus, number>;
  /** Fixed annual credit subtracted from the computed tax (California's exemption allowance). */
  credit?: Record<FilingStatus, number>;
  /** No tax is withheld when annual state wages are at or below this (California). */
  lowIncomeExemption?: Record<FilingStatus, number>;
  /**
   * At or above `threshold` of taxable wages, the whole amount is taxed at one flat rate from
   * `rates` (New York's Method III for top incomes). `rates` are ordered by `from`.
   */
  topIncome?: Record<FilingStatus, { threshold: number; rates: { from: number; rate: number }[] }>;
  /** Whether pre-tax 401(k) deferrals reduce state wages. */
  excludes401k: boolean;
  /** Whether pre-tax (Section 125) health premiums reduce state wages. */
  excludesHealth: boolean;
}

/** An employee payroll tax such as disability or family leave insurance. */
export interface StatePayrollTax {
  label: string;
  rate: number;
  /** Most an employee pays in a year, if capped. */
  annualCap?: number;
  /** Wages the rate applies to: all gross pay, or gross pay minus pre-tax health premiums. */
  base: "gross" | "grossLessHealth";
}

/** An optional local income tax the user can switch on. */
export type LocalTax =
  | {
      id: string;
      label: string;
      kind: "schedule";
      /** Same schedule for every filing status. */
      schedule: ScheduleRow[];
      deduction: Record<FilingStatus, number>;
    }
  /** A percentage of the state income tax (Yonkers resident surcharge). */
  | { id: string; label: string; kind: "surcharge"; rate: number }
  /** A flat rate on state wages the user enters (Pennsylvania's local earned income tax). */
  | { id: string; label: string; kind: "userRate"; maxRate: number };

export interface StateSource {
  label: string;
  url: string;
}

export interface UsState {
  slug: string;
  name: string;
  abbr: string;
  /** null = no state income tax on wages. */
  incomeTax: StateIncomeTax | null;
  payrollTaxes: StatePayrollTax[];
  localTaxes: LocalTax[];
  /** Assumptions the calculator makes for this state, shown under the results. */
  notes: string[];
  sources: StateSource[];
  lastChecked: string;
}
