// Latest official annual CPI inflation (CLAUDE.md rule 4: official source + date checked).
// Shown on the inflation calculator page ("Latest inflation rate" box, the "What is the
// inflation rate today?" section and its FAQ). Update after each monthly release:
//   US: BLS CPI-U all items, 12-month change, not seasonally adjusted. Released mid-month.
//   UK: ONS CPI, 12-month rate. Released mid-month.
//   Canada: Statistics Canada CPI all-items, year over year. Released mid-month.
//
// Checked 2026-11-03:
//   US 3.7%: "The all items index rose 3.7 percent for the 12 months ending September"
//     (BLS CPI news release, September 2026, released 14 October 2026). Also matches the BLS API
//     index for series CUUR0000SA0: 336.940 (Sep 2026) / 324.800 (Sep 2025) − 1 = 3.7%.
//   UK 3.5%: "The Consumer Prices Index (CPI) rose by 3.5% in the 12 months to September 2026"
//     (ONS bulletin, released 21 October 2026).
//   Canada 3.1%: "The Consumer Price Index (CPI) rose 3.1% year over year in September"
//     (Statistics Canada, The Daily, released 19 October 2026).

import type { Country } from "@/lib/tools";

export interface LatestInflation {
  country: Country;
  /** Annual (12-month) CPI inflation, percent. */
  rate: number;
  /** The month the rate refers to, e.g. "September 2026". */
  period: string;
  /** ISO date the figure was published. */
  released: string;
  agency: string;
  measure: string;
  url: string;
}

export const INFLATION_LAST_CHECKED = "2026-11-03";

export const LATEST_INFLATION: LatestInflation[] = [
  {
    country: "US",
    rate: 3.7,
    period: "September 2026",
    released: "2026-10-14",
    agency: "U.S. Bureau of Labor Statistics",
    measure: "CPI-U, all items",
    url: "https://www.bls.gov/news.release/cpi.nr0.htm",
  },
  {
    country: "UK",
    rate: 3.5,
    period: "September 2026",
    released: "2026-10-21",
    agency: "Office for National Statistics",
    measure: "CPI",
    url: "https://www.ons.gov.uk/economy/inflationandpriceindices/bulletins/consumerpriceinflation/latest",
  },
  {
    country: "CA",
    rate: 3.1,
    period: "September 2026",
    released: "2026-10-19",
    agency: "Statistics Canada",
    measure: "CPI, all items",
    url: "https://www150.statcan.gc.ca/daily-quotidien/261019/dq261019a-eng.htm",
  },
];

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
