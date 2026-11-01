// Calendar months ("2030-06") for target dates and payoff dates. Pure: callers supply "today",
// because reading the clock during prerender would make pages dynamic.

export interface YearMonth {
  year: number;
  /** 1-12 */
  month: number;
}

export const YEAR_MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export function parseYearMonth(value: string): YearMonth | null {
  if (!YEAR_MONTH_PATTERN.test(value)) return null;
  const [year, month] = value.split("-").map(Number);
  return { year, month };
}

export function addMonths({ year, month }: YearMonth, n: number): YearMonth {
  const total = year * 12 + (month - 1) + n;
  return { year: Math.floor(total / 12), month: (total % 12) + 1 };
}

/** "2030-06" */
export function toYearMonthValue({ year, month }: YearMonth): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

/** "June 2030" */
export function formatYearMonth({ year, month }: YearMonth, locale = "en-US"): string {
  return new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

/** "3 years 10 months", "1 year", "5 months" */
export function formatDuration(months: number): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const parts = [
    y > 0 && `${y} ${y === 1 ? "year" : "years"}`,
    m > 0 && `${m} ${m === 1 ? "month" : "months"}`,
  ].filter(Boolean);
  return parts.length ? parts.join(" ") : "0 months";
}
