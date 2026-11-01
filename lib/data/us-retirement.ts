// US retirement plan limits (CLAUDE.md rule 4: official source + date checked).
//
// Source: IRS, "401(k) limit increases to $24,500 for 2026, IRA limit increases to $7,500"
// https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500
// Last checked: 2026-11-01. Update every November when the IRS announces next year's limits.

export const US_401K = {
  year: 2026,
  /** Employee elective deferral limit, 402(g). */
  electiveDeferralLimit: 24_500,
  /** Extra catch-up contribution allowed from age 50. */
  catchUp50: 8_000,
  /** Higher catch-up for ages 60 to 63 (SECURE 2.0), replaces the age-50 catch-up. */
  catchUp60to63: 11_250,
  source:
    "https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500",
  lastChecked: "2026-11-01",
} as const;

/** Most an employee can defer this year at a given age (end-of-year age). */
export function employeeDeferralLimit(age: number): number {
  const { electiveDeferralLimit, catchUp50, catchUp60to63 } = US_401K;
  if (age >= 60 && age <= 63) return electiveDeferralLimit + catchUp60to63;
  if (age >= 50) return electiveDeferralLimit + catchUp50;
  return electiveDeferralLimit;
}
