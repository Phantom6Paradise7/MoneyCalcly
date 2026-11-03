import type { ScheduleRow, UsState } from "./types";

// New York 2026 (CLAUDE.md rule 4). Income tax: NYS-50-T-NYS (1/26) Method II exact calculation,
// annual tax rate schedules, Table A deduction allowance with 0 exemptions, and Method III for top
// incomes. New York City: NYS-50-T-NYC (1/26). Yonkers: NYS-50-T-Y (1/26), resident tax = 16.75% of
// the New York State amount. PFL: paidfamilyleave.ny.gov/2026 and the DFS 2026 rate decision.
// Disability (DBL): Workers' Compensation Board, employer disability benefits page.
// Last checked: 2026-11-02.

const SHARED_LOW_ROWS: ScheduleRow[] = [
  { over: 0, rate: 0.039, base: 0 },
  { over: 8_500, rate: 0.044, base: 332 },
  { over: 11_700, rate: 0.0515, base: 472 },
  { over: 13_900, rate: 0.054, base: 586 },
  { over: 80_650, rate: 0.059, base: 4_190 },
];

const SINGLE: ScheduleRow[] = [
  ...SHARED_LOW_ROWS,
  { over: 96_800, rate: 0.0703, base: 5_143 },
  { over: 107_650, rate: 0.0753, base: 5_906 },
  { over: 157_650, rate: 0.064, base: 9_673 },
  { over: 215_400, rate: 0.1144, base: 13_369 },
  { over: 265_400, rate: 0.0735, base: 19_091 },
];

const MARRIED: ScheduleRow[] = [
  ...SHARED_LOW_ROWS,
  { over: 96_800, rate: 0.0657, base: 5_143 },
  { over: 107_650, rate: 0.0707, base: 5_855 },
  { over: 157_650, rate: 0.0801, base: 9_388 },
  { over: 211_550, rate: 0.064, base: 13_708 },
  { over: 323_200, rate: 0.1349, base: 20_854 },
  { over: 373_200, rate: 0.0735, base: 27_600 },
  { over: 1_077_550, rate: 0.0765, base: 79_369 },
];

const TOP_RATES = [
  { from: 0, rate: 0.1045 },
  { from: 5_000_000, rate: 0.111 },
  { from: 25_000_000, rate: 0.117 },
];

export const newYork: UsState = {
  slug: "new-york",
  name: "New York",
  abbr: "NY",
  incomeTax: {
    // New York withholding has single and married tables; head of household uses single.
    schedule: { single: SINGLE, married: MARRIED, head: SINGLE },
    deduction: { single: 7_400, married: 7_950, head: 7_400 },
    topIncome: {
      single: { threshold: 1_077_550, rates: TOP_RATES },
      married: { threshold: 2_155_350, rates: TOP_RATES },
      head: { threshold: 1_077_550, rates: TOP_RATES },
    },
    excludes401k: true,
    excludesHealth: true,
  },
  payrollTaxes: [
    // 0.5% of wages, no more than 60 cents a week: 52 × $0.60 = $31.20 a year.
    { label: "NY disability (SDI)", rate: 0.005, annualCap: 31.2, base: "gross" },
    { label: "NY Paid Family Leave", rate: 0.00432, annualCap: 411.91, base: "gross" },
  ],
  localTaxes: [
    {
      id: "nyc",
      label: "New York City resident",
      kind: "schedule",
      schedule: [
        { over: 0, rate: 0.0205, base: 0 },
        { over: 8_000, rate: 0.028, base: 164 },
        { over: 8_700, rate: 0.0325, base: 184 },
        { over: 15_000, rate: 0.0395, base: 388 },
        { over: 25_000, rate: 0.0415, base: 783 },
        { over: 60_000, rate: 0.0425, base: 2_236 },
      ],
      deduction: { single: 5_000, married: 5_500, head: 5_000 },
    },
    { id: "yonkers", label: "Yonkers resident", kind: "surcharge", rate: 0.1675 },
  ],
  vehicleTax: {
    // NY Publication 838 (A Guide to Sales Tax for Automobile Dealers): trade-in credit may be
    // deducted if the dealer intends to resell it; manufacturer rebates reimbursed to the dealer
    // are not deducted. Publication 718: combined rates 7% to 8 7/8% (New York City: 4% state +
    // 4.5% city + 0.375% MCTD).
    system: "sales-tax",
    stateRate: 4,
    local: {
      kind: "rate",
      label: "Local sales tax",
      defaultRate: 4.875,
      maxRate: 4.875,
      hint: "City/county (and MCTD) rate. New York City: 4.875% (8.875% in total)",
    },
    tradeIn: "deducted",
    rebates: "taxable",
    notes: [
      "New York taxes the price minus your trade-in, at 4% plus your local rate.",
      "Manufacturer rebates are taxed; a rebate the dealer funds itself is deducted.",
      "DMV registration, title and plate fees are extra and not included.",
    ],
    sources: [
      {
        label: "NY Publication 838: A Guide to Sales Tax for Automobile Dealers (PDF)",
        url: "https://www.tax.ny.gov/pdf/publications/sales/pub838.pdf",
      },
      {
        label: "NY Publication 718: Sales and Use Tax Rates by Jurisdiction (PDF)",
        url: "https://www.tax.ny.gov/pdf/publications/sales/pub718.pdf",
      },
    ],
    // Verified Nov 2026.
    verified: "2026-11-03",
    todo: ["DMV registration, title and plate fee amounts"],
  },
  notes: [
    "New York income tax uses the 2026 NYS-50-T exact calculation method with 0 dependent exemptions; head of household uses the single table, as New York withholding does.",
    "Disability insurance is 0.5% of wages up to $0.60 a week. Paid Family Leave is 0.432% of gross wages up to $411.91 a year. Some employers pay the disability share themselves.",
  ],
  sources: [
    {
      label: "NYS-50-T-NYS (1/26): New York State withholding tables (PDF)",
      url: "https://www.tax.ny.gov/pdf/publications/withholding/nys50_t_nys.pdf",
    },
    {
      label: "NYS-50-T-NYC (1/26): New York City withholding tables (PDF)",
      url: "https://www.tax.ny.gov/pdf/publications/withholding/nys50_t_nyc.pdf",
    },
    {
      label: "NYS-50-T-Y (1/26): Yonkers withholding tables (PDF)",
      url: "https://www.tax.ny.gov/pdf/publications/withholding/nys50_t_y.pdf",
    },
    { label: "NY Paid Family Leave: 2026 updates", url: "https://paidfamilyleave.ny.gov/2026" },
    {
      label: "NY DFS: 2026 Paid Family Leave rate decision",
      url: "https://www.dfs.ny.gov/apps-and-licensing/health-insurers/pfl-rate-decision-2026-page",
    },
    {
      label: "NY Workers' Compensation Board: disability benefits for employers",
      url: "https://www.wcb.ny.gov/content/main/DisabilityBenefits/employer-disability-benefits.jsp",
    },
  ],
  lastChecked: "2026-11-02",
};
