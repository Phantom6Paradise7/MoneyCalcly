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
  /** Vehicle sales tax for the car loan state pages. */
  vehicleTax: VehicleTaxRules;
  /** Assumptions the calculator makes for this state, shown under the results. */
  notes: string[];
  sources: StateSource[];
  lastChecked: string;
}

/** How a state taxes a vehicle bought from a dealer (car loan state pages). */
export interface VehicleTaxRules {
  /** "tavt" = Georgia's Title Ad Valorem Tax, which replaces sales tax on vehicles. */
  system: "sales-tax" | "tavt";
  /** State rate, percent. */
  stateRate: number;
  local:
    | { kind: "none" }
    /** A local rate the buyer enters, added on the same taxable amount. */
    | { kind: "rate"; label: string; defaultRate: number; maxRate: number; hint: string }
    /** Florida: county surtax on only the first $5,000 of the taxable price. */
    | { kind: "first5000"; label: string; defaultRate: number; maxRate: number; hint: string }
    /** Fixed local add-ons by place (Pennsylvania). */
    | { kind: "options"; label: string; options: { id: string; label: string; rate: number }[] };
  /** Whether a trade-in reduces the taxable price. */
  tradeIn: "deducted" | "not-deducted" | "new-vehicles-only";
  /**
   * How a rebate is treated: "taxable" (tax on the price before the rebate) or "reduces" (the
   * rebate lowers the taxable price). null = not verified, so the calculator doesn't offer it.
   */
  rebates: "taxable" | "reduces" | null;
  /** Shown under the rebate input, or in the notes when the input is hidden. */
  rebateNote?: string;
  /** Plain-English summaries shown under the results. */
  notes: string[];
  sources: StateSource[];
  /** ISO date the rules were checked against the sources. */
  verified: string;
  /** Rules that couldn't be verified from an official source. */
  todo: string[];
}
