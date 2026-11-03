// Latest official annual CPI inflation (CLAUDE.md rule 4: official source + date checked).
// Shown on the inflation calculator page ("Latest inflation rate" box, the "What is the
// inflation rate today?" section and its FAQ).
//
// The values live in inflation-latest.json, which scripts/update-inflation.mjs refreshes from the
// official data APIs (a daily GitHub Action commits it when a new month is published):
//   US: BLS public API (v1 without a key, v2 with BLS_API_KEY), series CUUR0000SA0 (CPI-U all items, not seasonally adjusted); the
//       12-month change is computed from the published index, as BLS does.
//       https://api.bls.gov/publicAPI/v2/timeseries/data/CUUR0000SA0
//   UK: ONS time series D7G7 (CPI annual rate, all items), dataset MM23.
//       https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/d7g7/mm23
//   Canada: Statistics Canada WDS, vector v41690973 (CPI all-items, table 18-10-0004-01); the
//       year-over-year change is computed from the published index, as Statistics Canada does.
//       https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1810000401
//
// September 2026 figures were also checked by hand against each release on 2026-11-03:
//   BLS "rose 3.7 percent for the 12 months ending September"; ONS "CPI rose by 3.5% in the 12
//   months to September 2026"; Statistics Canada "rose 3.1% year over year in September".

import type { Country } from "@/lib/tools";
import data from "./inflation-latest.json";

export interface LatestInflation {
  country: Country;
  /** Annual (12-month) CPI inflation, percent. */
  rate: number;
  /** The month the rate refers to, e.g. "September 2026". */
  period: string;
  /** ISO date the figure was published. */
  released: string;
  /** ISO date the stored figure last changed. */
  updated: string;
  agency: string;
  measure: string;
  url: string;
}

const AGENCIES: Record<Country, { agency: string; measure: string }> = {
  US: { agency: "U.S. Bureau of Labor Statistics", measure: "CPI-U, all items" },
  UK: { agency: "Office for National Statistics", measure: "CPI" },
  CA: { agency: "Statistics Canada", measure: "CPI, all items" },
};

/** "2026-09" → "September 2026". */
export function monthLabel(period: string): string {
  const [year, month] = period.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export const LATEST_INFLATION: LatestInflation[] = (["US", "UK", "CA"] as const).map((country) => ({
  country,
  ...AGENCIES[country],
  ...data[country],
  period: monthLabel(data[country].period),
}));

/** Most recent date any figure changed. */
export const INFLATION_LAST_UPDATED = LATEST_INFLATION.map((i) => i.updated)
  .sort()
  .at(-1)!;

export function latestInflation(country: Country): LatestInflation {
  return LATEST_INFLATION.find((i) => i.country === country)!;
}

/** One-sentence answer used in the guide section and the FAQ (plain text). */
export function inflationTodayAnswer(): string {
  const [us, uk, ca] = (["US", "UK", "CA"] as const).map(latestInflation);
  return (
    `The latest official figures show annual inflation of ${us.rate}% in the US ` +
    `(${us.measure}, 12 months to ${us.period}), ${uk.rate}% in the UK ` +
    `(${uk.measure}, 12 months to ${uk.period}) and ${ca.rate}% in Canada ` +
    `(${ca.measure}, 12 months to ${ca.period}). Each figure is updated monthly by the national statistics agency.`
  );
}
