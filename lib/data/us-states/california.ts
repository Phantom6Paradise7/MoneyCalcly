import type { UsState } from "./types";

// California 2026 (CLAUDE.md rule 4). Income tax: EDD/FTB "California Withholding Schedules for
// 2026, Method B - Exact Calculation Method", annual payroll period tables 1, 3, 4, 5, 6 and 7.
// SDI: EDD, "Rates and Withholding" (2026 SDI withholding rate 1.3%, no taxable wage limit).
// Last checked: 2026-11-02.

/** Exemption allowance credit per allowance, annual payroll period (Table 4). */
const ALLOWANCE = 168.3;

export const california: UsState = {
  slug: "california",
  name: "California",
  abbr: "CA",
  incomeTax: {
    schedule: {
      single: [
        { over: 0, rate: 0.011, base: 0 },
        { over: 11_079, rate: 0.022, base: 121.87 },
        { over: 26_264, rate: 0.044, base: 455.94 },
        { over: 41_452, rate: 0.066, base: 1_124.21 },
        { over: 57_542, rate: 0.088, base: 2_186.15 },
        { over: 72_724, rate: 0.1023, base: 3_522.17 },
        { over: 371_479, rate: 0.1133, base: 34_084.81 },
        { over: 445_771, rate: 0.1243, base: 42_502.09 },
        { over: 742_953, rate: 0.1353, base: 79_441.81 },
        { over: 1_000_000, rate: 0.1463, base: 114_220.27 },
      ],
      married: [
        { over: 0, rate: 0.011, base: 0 },
        { over: 22_158, rate: 0.022, base: 243.74 },
        { over: 52_528, rate: 0.044, base: 911.88 },
        { over: 82_904, rate: 0.066, base: 2_248.42 },
        { over: 115_084, rate: 0.088, base: 4_372.3 },
        { over: 145_448, rate: 0.1023, base: 7_044.33 },
        { over: 742_958, rate: 0.1133, base: 68_169.6 },
        { over: 891_542, rate: 0.1243, base: 85_004.17 },
        { over: 1_000_000, rate: 0.1353, base: 98_485.5 },
        { over: 1_485_906, rate: 0.1463, base: 164_228.58 },
      ],
      head: [
        { over: 0, rate: 0.011, base: 0 },
        { over: 22_173, rate: 0.022, base: 243.9 },
        { over: 52_530, rate: 0.044, base: 911.75 },
        { over: 67_716, rate: 0.066, base: 1_579.93 },
        { over: 83_805, rate: 0.088, base: 2_641.8 },
        { over: 98_990, rate: 0.1023, base: 3_978.08 },
        { over: 505_208, rate: 0.1133, base: 45_534.18 },
        { over: 606_251, rate: 0.1243, base: 56_982.35 },
        { over: 1_000_000, rate: 0.1353, base: 105_925.35 },
        { over: 1_010_417, rate: 0.1463, base: 107_334.77 },
      ],
    },
    // Table 3: single $5,706; married with 2+ allowances and head of household $11,412.
    deduction: { single: 5_706, married: 11_412, head: 11_412 },
    // Assumes 1 allowance (single, head of household) or 2 (married) on Form DE 4.
    credit: { single: ALLOWANCE, married: 2 * ALLOWANCE, head: ALLOWANCE },
    // Table 1: single $18,896; married with 2+ allowances and head of household $37,791.
    lowIncomeExemption: { single: 18_896, married: 37_791, head: 37_791 },
    excludes401k: true,
    excludesHealth: true,
  },
  payrollTaxes: [{ label: "CA SDI", rate: 0.013, base: "grossLessHealth" }],
  localTaxes: [],
  vehicleTax: {
    // CDTFA rate table (effective October 1, 2026): combined rates 7.25% to 11.75%; Los Angeles
    // 10.25%. CDTFA motor vehicle dealer guide: trade-ins can't be deducted; manufacturer rebates
    // assigned to the dealer are part of the taxable selling price.
    system: "sales-tax",
    stateRate: 7.25,
    local: {
      kind: "rate",
      label: "District tax",
      defaultRate: 3,
      maxRate: 4.5,
      hint: "Added by many cities and counties. Los Angeles: 3% (10.25% in total)",
    },
    tradeIn: "not-deducted",
    rebates: "taxable",
    notes: [
      "California taxes the full selling price: a trade-in doesn't reduce the sales tax.",
      "Manufacturer rebates are taxed: tax is worked out on the price before the rebate.",
      "Registration, title and other DMV fees are extra and not included.",
    ],
    sources: [
      {
        label: "CDTFA: Tax Guide for Motor Vehicle Dealers, industry topics",
        url: "https://cdtfa.ca.gov/industry/motor-vehicle-dealers/industry-topics.htm",
      },
      {
        label: "CDTFA: California city and county sales and use tax rates",
        url: "https://cdtfa.ca.gov/taxes-and-fees/rates.aspx",
      },
    ],
    // Verified Nov 2026.
    verified: "2026-11-03",
    todo: ["DMV registration, title and vehicle license fee amounts"],
  },
  notes: [
    "California income tax uses the EDD 2026 Method B withholding schedules with 1 allowance (2 if married) on Form DE 4.",
    "State Disability Insurance (SDI) is 1.3% of wages, with no yearly cap since 2024.",
  ],
  sources: [
    {
      label: "EDD: 2026 Withholding Schedules, Method B (PDF)",
      url: "https://edd.ca.gov/siteassets/files/pdf_pub_ctr/26methb.pdf",
    },
    {
      label: "EDD: Rates and Withholding (SDI rate)",
      url: "https://edd.ca.gov/en/payroll_taxes/rates_and_withholding/",
    },
  ],
  lastChecked: "2026-11-02",
};
