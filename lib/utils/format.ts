export function formatCurrency(
  value: number,
  { currency = "USD", locale = "en-US", decimals = 2 } = {},
): string {
  if (!Number.isFinite(value)) return "–";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatNumber(value: number, { locale = "en-US", decimals = 0 } = {}): string {
  if (!Number.isFinite(value)) return "–";
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/** `value` is a percentage number, e.g. 6.5 → "6.5%". */
export function formatPercent(value: number, { locale = "en-US", decimals = 2 } = {}): string {
  if (!Number.isFinite(value)) return "–";
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: decimals }).format(value)}%`;
}

/** Parse user-typed numbers like "25,000" or " 6.5 ". Returns NaN for empty/invalid input. */
export function parseNumber(raw: string): number {
  const cleaned = raw.replace(/[,\s]/g, "");
  if (cleaned === "" || cleaned === "-" || cleaned === ".") return NaN;
  return Number(cleaned);
}

/** "2026-11-01" → "November 1, 2026". Parsed as UTC so the day never shifts by timezone. */
export function formatDate(isoDate: string, locale = "en-US"): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}
