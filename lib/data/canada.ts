// Canadian figures (CLAUDE.md rule 4: official source + date checked).

/**
 * RRSP dollar limits.
 * Source: Canada Revenue Agency, "MP, DB, RRSP, DPSP, ALDA, TFSA limits, YMPE and the YAMPE"
 * https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html
 * Last checked: 2026-11-01.
 */
export const RRSP = {
  /** Contribution room is 18% of the previous year's earned income, up to the dollar limit. */
  earnedIncomeRate: 0.18,
  dollarLimits: { 2024: 31_560, 2025: 32_490, 2026: 33_810, 2027: 35_390 } as Record<
    number,
    number
  >,
  currentYear: 2026,
  source:
    "https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html",
  lastChecked: "2026-11-01",
} as const;

/** New RRSP room earned this year: 18% of last year's earned income, capped at the dollar limit. */
export function rrspNewRoom(
  previousYearEarnedIncome: number,
  year: number = RRSP.currentYear,
): number {
  const cap = RRSP.dollarLimits[year] ?? RRSP.dollarLimits[RRSP.currentYear];
  return Math.min(Math.max(0, previousYearEarnedIncome) * RRSP.earnedIncomeRate, cap);
}

export type ProvinceCode =
  "AB" | "BC" | "MB" | "NB" | "NL" | "NS" | "NT" | "NU" | "ON" | "PE" | "QC" | "SK" | "YT";

export interface ProvinceTax {
  name: string;
  /** Federal GST (5%) or the harmonized HST that replaces GST + PST. */
  gstOrHst: number;
  gstOrHstLabel: "GST" | "HST";
  /** Provincial sales tax charged on top of GST (PST, RST or QST); 0 where there is none. */
  provincial: number;
  provincialLabel?: "PST" | "RST" | "QST";
  /** Set when the provincial rate is from memory and still needs checking at the source. */
  todo?: string;
}

/**
 * Sales tax on vehicles bought from a dealer.
 * GST/HST: CRA, "GST/HST calculator (and rates)", rates effective April 1, 2025
 * https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate/calculator.html
 * Manitoba RST 7%: CRA "Charge and collect the tax – Which rate to charge" (checked 2026-11-01).
 * Saskatchewan PST 6%: https://www.saskatchewan.ca/business/taxes-licensing-and-reporting/provincial-taxes-policies-and-bulletins/provincial-sales-tax
 * Last checked: 2026-11-01.
 */
export const PROVINCES: Record<ProvinceCode, ProvinceTax> = {
  AB: { name: "Alberta", gstOrHst: 5, gstOrHstLabel: "GST", provincial: 0 },
  BC: {
    name: "British Columbia",
    gstOrHst: 5,
    gstOrHstLabel: "GST",
    provincial: 7,
    provincialLabel: "PST",
    // TODO(verify): BC PST 7% and the passenger-vehicle tiers below could not be fetched from
    // gov.bc.ca on 2026-11-01. Check https://www2.gov.bc.ca (PST on vehicles).
    todo: "BC PST rate and vehicle price tiers",
  },
  MB: {
    name: "Manitoba",
    gstOrHst: 5,
    gstOrHstLabel: "GST",
    provincial: 7,
    provincialLabel: "RST",
  },
  NB: { name: "New Brunswick", gstOrHst: 15, gstOrHstLabel: "HST", provincial: 0 },
  NL: { name: "Newfoundland and Labrador", gstOrHst: 15, gstOrHstLabel: "HST", provincial: 0 },
  NS: { name: "Nova Scotia", gstOrHst: 14, gstOrHstLabel: "HST", provincial: 0 },
  NT: { name: "Northwest Territories", gstOrHst: 5, gstOrHstLabel: "GST", provincial: 0 },
  NU: { name: "Nunavut", gstOrHst: 5, gstOrHstLabel: "GST", provincial: 0 },
  ON: { name: "Ontario", gstOrHst: 13, gstOrHstLabel: "HST", provincial: 0 },
  PE: { name: "Prince Edward Island", gstOrHst: 15, gstOrHstLabel: "HST", provincial: 0 },
  QC: {
    name: "Quebec",
    gstOrHst: 5,
    gstOrHstLabel: "GST",
    provincial: 9.975,
    provincialLabel: "QST",
    // TODO(verify): QST 9.975% could not be fetched from revenuquebec.ca on 2026-11-01.
    todo: "Quebec QST rate",
  },
  SK: {
    name: "Saskatchewan",
    gstOrHst: 5,
    gstOrHstLabel: "GST",
    provincial: 6,
    provincialLabel: "PST",
  },
  YT: { name: "Yukon", gstOrHst: 5, gstOrHstLabel: "GST", provincial: 0 },
};

/**
 * BC PST on passenger vehicles rises with the purchase price (before any trade-in).
 * TODO(verify): tiers from memory, not fetched; see PROVINCES.BC.todo.
 */
export const BC_VEHICLE_PST_TIERS: { from: number; rate: number }[] = [
  { from: 0, rate: 7 },
  { from: 55_000, rate: 8 },
  { from: 56_000, rate: 9 },
  { from: 57_000, rate: 10 },
  { from: 125_000, rate: 15 },
  { from: 150_000, rate: 20 },
];

/** Provincial rate for a vehicle in this province at this purchase price. */
export function provincialVehicleRate(province: ProvinceCode, price: number): number {
  if (province !== "BC") return PROVINCES[province].provincial;
  let rate = BC_VEHICLE_PST_TIERS[0].rate;
  for (const tier of BC_VEHICLE_PST_TIERS) if (price >= tier.from) rate = tier.rate;
  return rate;
}
