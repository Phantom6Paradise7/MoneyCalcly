// Pay conversions, overtime and raises. Money in dollars, rates as plain numbers (1.5 = time and a
// half), percentages as percent (5 means 5%). Invalid input returns null.

export interface WorkSchedule {
  hoursPerWeek: number;
  /** Weeks you are paid for each year (52 for most salaried jobs). */
  weeksPerYear: number;
  /** Working days per week; used to turn days into hours. */
  daysPerWeek: number;
  /** Paid days off (vacation and holidays) within those weeks: paid, but not worked. */
  paidDaysOff: number;
}

export interface PayBreakdown {
  hourly: number;
  daily: number;
  weekly: number;
  biweekly: number;
  monthly: number;
  yearly: number;
  paidHoursPerYear: number;
  /** Paid hours minus paid days off. */
  workedHoursPerYear: number;
  /** Yearly pay ÷ hours actually worked: what each working hour really earns. */
  effectiveHourly: number;
  /** Pay received for paid days off. */
  paidTimeOffValue: number;
}

export function isValidSchedule(s: WorkSchedule): boolean {
  const { hoursPerWeek, weeksPerYear, daysPerWeek, paidDaysOff } = s;
  if (![hoursPerWeek, weeksPerYear, daysPerWeek, paidDaysOff].every(Number.isFinite)) return false;
  if (hoursPerWeek <= 0 || hoursPerWeek > 168) return false;
  if (weeksPerYear <= 0 || weeksPerYear > 52) return false;
  if (daysPerWeek < 1 || daysPerWeek > 7) return false;
  // Days off must leave some working time.
  return paidDaysOff >= 0 && paidDaysOff < weeksPerYear * daysPerWeek;
}

/** Every pay period from an hourly rate. Weekly pay assumes a full working week. */
export function payBreakdown(hourly: number, schedule: WorkSchedule): PayBreakdown | null {
  if (!Number.isFinite(hourly) || hourly < 0 || !isValidSchedule(schedule)) return null;
  const { hoursPerWeek, weeksPerYear, daysPerWeek, paidDaysOff } = schedule;
  const hoursPerDay = hoursPerWeek / daysPerWeek;
  const paidHoursPerYear = hoursPerWeek * weeksPerYear;
  const workedHoursPerYear = paidHoursPerYear - paidDaysOff * hoursPerDay;
  const yearly = hourly * paidHoursPerYear;
  return {
    hourly,
    daily: hourly * hoursPerDay,
    weekly: hourly * hoursPerWeek,
    biweekly: hourly * hoursPerWeek * 2,
    monthly: yearly / 12,
    yearly,
    paidHoursPerYear,
    workedHoursPerYear,
    effectiveHourly: yearly / workedHoursPerYear,
    paidTimeOffValue: paidDaysOff * hoursPerDay * hourly,
  };
}

export function salaryToHourly(salary: number, schedule: WorkSchedule): PayBreakdown | null {
  if (!Number.isFinite(salary) || salary < 0 || !isValidSchedule(schedule)) return null;
  return payBreakdown(salary / (schedule.hoursPerWeek * schedule.weeksPerYear), schedule);
}

export const hourlyToSalary = payBreakdown;

export interface OvertimeResult {
  regularPay: number;
  overtimeRate: number;
  overtimePay: number;
  totalPay: number;
  totalHours: number;
  /** Total pay ÷ total hours. */
  averageHourly: number;
}

export function calculateOvertime(
  hourly: number,
  regularHours: number,
  overtimeHours: number,
  multiplier: number,
): OvertimeResult | null {
  const values = [hourly, regularHours, overtimeHours, multiplier];
  if (!values.every((n) => Number.isFinite(n) && n >= 0) || multiplier < 1) return null;
  const regularPay = hourly * regularHours;
  const overtimeRate = hourly * multiplier;
  const overtimePay = overtimeRate * overtimeHours;
  const totalPay = regularPay + overtimePay;
  const totalHours = regularHours + overtimeHours;
  return {
    regularPay,
    overtimeRate,
    overtimePay,
    totalPay,
    totalHours,
    averageHourly: totalHours > 0 ? totalPay / totalHours : 0,
  };
}

export type RaiseMode = "percent" | "amount";

export interface RaiseResult {
  newSalary: number;
  /** Yearly increase in dollars. */
  increase: number;
  increasePercent: number;
  perMonth: number;
  /** Per bi-weekly paycheck (26 a year). */
  perPaycheck: number;
}

export function calculateRaise(
  currentSalary: number,
  value: number,
  mode: RaiseMode,
): RaiseResult | null {
  if (!Number.isFinite(currentSalary) || !Number.isFinite(value) || currentSalary <= 0) return null;
  const increase = mode === "percent" ? (currentSalary * value) / 100 : value;
  const newSalary = currentSalary + increase;
  if (newSalary < 0) return null;
  return {
    newSalary,
    increase,
    increasePercent: (increase / currentSalary) * 100,
    perMonth: increase / 12,
    perPaycheck: increase / 26,
  };
}
