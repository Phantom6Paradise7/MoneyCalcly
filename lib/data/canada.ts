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

/**
 * How a dealer trade-in affects the provincial part of the tax:
 * - "deducted": tax is charged on the price minus the trade-in.
 * - "assumed": we deduct the trade-in, but the rule isn't verified at an official source, so
 *   the calculator adds "Trade-in tax rules vary; confirm with your dealer."
 * - "sk-conditional": Saskatchewan deducts it only if the trade-in was registered for 90+ days
 *   and PST was paid on it; the calculator asks with a checkbox.
 * GST/HST is charged on the price minus the trade-in for a dealer trade-in.
 */
export type TradeInRule = "deducted" | "assumed" | "sk-conditional";

export interface ProvinceTax {
  name: string;
  /** Federal GST (5%) or the harmonized HST that replaces GST + PST. */
  gstOrHst: number;
  gstOrHstLabel: "GST" | "HST";
  /** Provincial sales tax charged on top of GST (PST, RST or QST); 0 where there is none. */
  provincial: number;
  provincialLabel?: "PST" | "RST" | "QST";
  tradeIn: TradeInRule;
  /** Where and when the provincial figures were verified. */
  verified?: string;
}

/**
 * Sales tax on vehicles bought from a dealer, charged on the price before GST (so QST is not
 * charged on GST).
 * GST/HST: CRA, "GST/HST calculator (and rates)", rates effective April 1, 2025
 * https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate/calculator.html
 * Manitoba RST 7%: CRA "Charge and collect the tax – Which rate to charge" (checked 2026-11-01).
 * Saskatchewan PST 6%: https://www.saskatchewan.ca/business/taxes-licensing-and-reporting/provincial-taxes-policies-and-bulletins/provincial-sales-tax
 * BC PST on vehicles: ICBC, "PST on vehicles", https://www.icbc.com (verified November 2026).
 * Quebec QST 9.975% on the pre-GST price: Revenu Québec (verified November 2026).
 * Last checked: 2026-11-01.
 */
export const PROVINCES: Record<ProvinceCode, ProvinceTax> = {
  AB: { name: "Alberta", gstOrHst: 5, gstOrHstLabel: "GST", provincial: 0, tradeIn: "deducted" },
  BC: {
    name: "British Columbia",
    gstOrHst: 5,
    gstOrHstLabel: "GST",
    provincial: 7,
    provincialLabel: "PST",
    tradeIn: "deducted",
    verified: "ICBC, PST on vehicles, November 2026",
  },
  MB: {
    name: "Manitoba",
    gstOrHst: 5,
    gstOrHstLabel: "GST",
    provincial: 7,
    provincialLabel: "RST",
    // RST rate checked via CRA; the trade-in deduction is assumed, not verified.
    tradeIn: "assumed",
  },
  NB: {
    name: "New Brunswick",
    gstOrHst: 15,
    gstOrHstLabel: "HST",
    provincial: 0,
    tradeIn: "deducted",
  },
  NL: {
    name: "Newfoundland and Labrador",
    gstOrHst: 15,
    gstOrHstLabel: "HST",
    provincial: 0,
    tradeIn: "deducted",
  },
  NS: {
    name: "Nova Scotia",
    gstOrHst: 14,
    gstOrHstLabel: "HST",
    provincial: 0,
    tradeIn: "deducted",
  },
  NT: {
    name: "Northwest Territories",
    gstOrHst: 5,
    gstOrHstLabel: "GST",
    provincial: 0,
    tradeIn: "deducted",
  },
  NU: { name: "Nunavut", gstOrHst: 5, gstOrHstLabel: "GST", provincial: 0, tradeIn: "deducted" },
  ON: { name: "Ontario", gstOrHst: 13, gstOrHstLabel: "HST", provincial: 0, tradeIn: "deducted" },
  PE: {
    name: "Prince Edward Island",
    gstOrHst: 15,
    gstOrHstLabel: "HST",
    provincial: 0,
    tradeIn: "deducted",
  },
  QC: {
    name: "Quebec",
    gstOrHst: 5,
    gstOrHstLabel: "GST",
    provincial: 9.975,
    provincialLabel: "QST",
    // QST rate verified; the trade-in deduction is assumed, not verified.
    tradeIn: "assumed",
    verified: "Revenu Québec, QST 9.975% on the pre-GST price, November 2026",
  },
  SK: {
    name: "Saskatchewan",
    gstOrHst: 5,
    gstOrHstLabel: "GST",
    provincial: 6,
    provincialLabel: "PST",
    tradeIn: "sk-conditional",
  },
  YT: { name: "Yukon", gstOrHst: 5, gstOrHstLabel: "GST", provincial: 0, tradeIn: "deducted" },
};

/**
 * BC PST on passenger vehicles bought from a dealer. The tier is set by the full purchase price
 * BEFORE any trade-in; that rate is then applied to the price minus the trade-in.
 * Source: ICBC, "PST on vehicles" (verified November 2026).
 * Not modelled: zero-emission vehicles use a $75,000 threshold for the higher (surtax) rates,
 * and private sales are taxed differently, starting at 12%.
 */
export const BC_VEHICLE_PST_TIERS: { from: number; rate: number }[] = [
  { from: 0, rate: 7 },
  { from: 55_000, rate: 8 },
  { from: 56_000, rate: 9 },
  { from: 57_000, rate: 10 },
  { from: 125_000, rate: 15 },
  { from: 150_000, rate: 20 },
];

/** Provincial rate for a dealer purchase. BC's tier comes from the full price, before trade-in. */
export function provincialVehicleRate(province: ProvinceCode, fullPrice: number): number {
  if (province !== "BC") return PROVINCES[province].provincial;
  let rate = BC_VEHICLE_PST_TIERS[0].rate;
  for (const tier of BC_VEHICLE_PST_TIERS) if (fullPrice >= tier.from) rate = tier.rate;
  return rate;
}
