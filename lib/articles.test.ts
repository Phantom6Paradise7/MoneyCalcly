import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { articleContent } from "@/content/guides/articles";
import { articlesForTool, ARTICLES_DIR, getArticles, parseFrontmatter } from "./articles";
import { guideWords } from "./content.test";
import { getUsState } from "./data/us-states";
import { planDebtPayoff } from "./formulas/debt";
import {
  amortizationSchedule,
  calculateMonthlyPayment,
  totalInterest,
  yearlySummary,
} from "./formulas/loan";
import { extraToPayOffIn } from "./formulas/mortgagePayoff";
import { overpayment } from "./formulas/ukMortgageTools";
import { calculatePaycheck } from "./formulas/paycheck";
import { SITE_NAME } from "./site";
import { getCategory, getTool } from "./tools";

const read = (slug: string) => readFileSync(join(ARTICLES_DIR, `${slug}.mdx`), "utf8");
const body = (slug: string) => read(slug).replace(/^---[\s\S]*?\n---/, "");
const fmt = (n: number) =>
  Number.isInteger(n)
    ? n.toLocaleString("en-US")
    : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

describe("parseFrontmatter", () => {
  it("reads strings, quoted strings and lists", () => {
    const fm = parseFrontmatter(
      `---\ntitle: "A: B"\ndate: 2026-11-08\nrelatedCalculator: [a, b]\n---\nBody`,
    );
    expect(fm).toEqual({ title: "A: B", date: "2026-11-08", relatedCalculator: ["a", "b"] });
  });
});

describe("guides (content/guides/articles)", () => {
  const articles = getArticles();

  it("registers every article file for rendering", () => {
    expect(Object.keys(articleContent).sort()).toEqual(articles.map((a) => a.slug).sort());
  });

  for (const a of articles) {
    describe(a.slug, () => {
      it("has valid frontmatter", () => {
        expect(a.slug).toMatch(/^[a-z0-9-]+$/);
        expect(`${a.title} | ${SITE_NAME}`.length).toBeLessThanOrEqual(70);
        expect(a.description.length).toBeGreaterThanOrEqual(110);
        expect(a.description.length).toBeLessThanOrEqual(160);
        expect(a.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(a.updated >= a.date).toBe(true);
        expect(getCategory(a.category), a.category).toBeDefined();
        expect(a.relatedCalculators.length).toBeGreaterThan(0);
        for (const t of a.relatedCalculators) expect(getTool(t), t).toBeDefined();
      });

      it("is 1,200-1,800 words with a worked example, cites official sources and links its calculator", () => {
        const text = body(a.slug);
        const words = guideWords(text);
        expect(words).toBeGreaterThanOrEqual(1_200);
        expect(words).toBeLessThanOrEqual(1_800);
        expect(text).toMatch(/Worked example/);
        expect(text).not.toMatch(/^# /m);
        expect(text).toMatch(/https:\/\/www\.(irs|consumerfinance|federalreserve)\.gov\//);
        const main = getTool(a.relatedCalculators[0])!;
        expect(text).toContain(`](/${main.category}/${main.slug})`);
      });
    });
  }

  it("appears on its calculators' pages", () => {
    expect(articlesForTool("car-loan-calculator").map((a) => a.slug)).toContain(
      "how-much-car-can-i-afford",
    );
    expect(articlesForTool("paycheck-calculator").map((a) => a.slug)).toContain(
      "25-dollars-an-hour-after-taxes",
    );
  });
});

describe("guide figures match the calculators", () => {
  it("how-much-car-can-i-afford", () => {
    const text = read("how-much-car-can-i-afford");
    expect(text).toContain(fmt(calculateMonthlyPayment(20_800, 7, 48)));
    expect(text).toContain(fmt(totalInterest(20_800, 7, 48)));
    expect(text).toContain(fmt(calculateMonthlyPayment(20_800, 7, 72)));
    expect(text).toContain(fmt(totalInterest(20_800, 7, 72)));
    expect(text).toContain(fmt(calculateMonthlyPayment(25_000, 7, 60)));
    expect(text).toContain(fmt(totalInterest(25_000, 7, 60)));
    // Each table row: the loan fits the payment budget, and $100 more doesn't.
    const rows: [number, number, number, number][] = [
      [40_000, 333, 13_900, 16_800],
      [50_000, 417, 17_400, 21_000],
      [60_000, 500, 20_800, 25_200],
      [75_000, 625, 26_100, 31_500],
      [100_000, 833, 34_700, 42_000],
    ];
    for (const [salary, budget, l48, l60] of rows) {
      expect(budget).toBe(Math.round(salary / 12 / 10));
      for (const [loan, months] of [
        [l48, 48],
        [l60, 60],
      ]) {
        expect(calculateMonthlyPayment(loan, 7, months)).toBeLessThanOrEqual(budget);
        expect(calculateMonthlyPayment(loan + 100, 7, months)).toBeGreaterThan(budget);
      }
    }
  });

  it("debt-snowball-vs-avalanche", () => {
    const text = read("debt-snowball-vs-avalanche");
    const debts = [
      { name: "Credit card", balance: 4_500, apr: 24.99, minPayment: 135 },
      { name: "Store card", balance: 1_200, apr: 21.99, minPayment: 40 },
      { name: "Car loan", balance: 8_000, apr: 6.9, minPayment: 250 },
      { name: "Personal loan", balance: 3_500, apr: 12.5, minPayment: 120 },
    ];
    for (const extra of [0, 200, 500]) {
      for (const s of ["snowball", "avalanche"] as const) {
        const p = planDebtPayoff(debts, extra, s)!;
        if (p.status !== "ok") throw new Error(p.status);
        expect(text).toContain(fmt(p.totalInterest));
        expect(text).toContain(`${p.months} months`);
      }
    }
  });

  it("25-dollars-an-hour-after-taxes", () => {
    const text = read("25-dollars-an-hour-after-taxes");
    const pay = (state: string | null, filing: "single" | "married" | "head", k401 = 0) =>
      calculatePaycheck({
        annualGross: 52_000,
        frequency: "biweekly",
        filing,
        k401Percent: k401,
        healthPerPaycheck: 0,
        state: state ? getUsState(state)! : null,
      })!;
    const tx = pay("texas", "single");
    for (const n of [tx.annual.federalIncomeTax, tx.annual.socialSecurity, tx.annual.medicare]) {
      expect(text).toContain(fmt(n));
    }
    expect(text).toContain(fmt(tx.annual.takeHome));
    expect(text).toContain(fmt(tx.perPaycheck.takeHome));
    for (const s of ["california", "new-york", "pennsylvania", "illinois", "ohio", "georgia"]) {
      const r = pay(s, "single");
      const stateTaxes =
        r.annual.stateIncomeTax + r.annual.statePayrollTaxes.reduce((t, x) => t + x.amount, 0);
      expect(text, s).toContain(fmt(Math.round(stateTaxes * 100) / 100));
      expect(text, s).toContain(fmt(r.annual.takeHome));
      expect(text, s).toContain(fmt(r.perPaycheck.takeHome));
    }
    expect(text).toContain(fmt(pay("texas", "married").annual.takeHome));
    expect(text).toContain(fmt(pay("texas", "head").annual.takeHome));
    const k = pay("texas", "single", 5);
    expect(text).toContain(fmt(k.annual.federalIncomeTax));
    expect(text).toContain(fmt(k.annual.takeHome));
  });

  it("how-much-interest-will-i-pay-on-a-mortgage", () => {
    const text = read("how-much-interest-will-i-pay-on-a-mortgage");
    const s = amortizationSchedule(300_000, 6.5, 360);
    const y = yearlySummary(s);
    expect(text).toContain(fmt(s[0].interest));
    expect(text).toContain(fmt(s[0].principal));
    expect(text).toContain(fmt(s[0].balance));
    expect(text).toContain(`month ${s.find((r) => r.principal > r.interest)!.month}`);
    for (const i of [0, 9, 19, 29]) {
      for (const n of [y[i].interest, y[i].principal]) expect(text).toContain(fmt(n));
    }
    const first10 = y.slice(0, 10);
    expect(text).toContain(fmt(Math.round(first10.reduce((t, r) => t + r.interest, 0))));
    expect(text).toContain(fmt(Math.round(first10.reduce((t, r) => t + r.principal, 0))));
    for (const r of [5.5, 6, 6.5, 7, 7.5]) {
      expect(text).toContain(fmt(calculateMonthlyPayment(300_000, r, 360)));
      expect(text).toContain(fmt(totalInterest(300_000, r, 360)));
    }
    for (const t of [240, 180]) {
      expect(text).toContain(fmt(calculateMonthlyPayment(300_000, 6.5, t)));
      expect(text).toContain(fmt(totalInterest(300_000, 6.5, t)));
    }
    const extra = overpayment({
      balance: 300_000,
      annualRate: 6.5,
      remainingYears: 30,
      monthlyOverpayment: 200,
      lumpSum: 0,
    })!;
    expect(text).toContain(fmt(Math.round(extra.interestSaved)));
    expect(text).toContain(`${extra.monthsSaved} months`);
  });

  it("how-to-pay-off-mortgage-early", () => {
    const text = read("how-to-pay-off-mortgage-early");
    const base = {
      balance: 300_000,
      annualRate: 6.5,
      remainingYears: 30,
      monthlyOverpayment: 0,
      lumpSum: 0,
    };
    const payment = calculateMonthlyPayment(300_000, 6.5, 360);
    expect(text).toContain(fmt(payment));
    expect(text).toContain(fmt(totalInterest(300_000, 6.5, 360)));
    const cases: [number, number][] = [
      [100, 0],
      [200, 0],
      [500, 0],
      [0, 10_000],
      [2_000 - payment, 0],
      [Math.round((payment / 12) * 100) / 100, 0],
    ];
    for (const [m, l] of cases) {
      const r = overpayment({ ...base, monthlyOverpayment: m, lumpSum: l })!;
      expect(text, `${m}/${l}`).toContain(fmt(r.interestSaved));
      expect(text, `${m}/${l}`).toContain(`${r.monthsSaved} months`);
    }
    expect(text).toContain(fmt(Math.round((payment / 12) * 100) / 100));
    const t20 = extraToPayOffIn(300_000, 6.5, 30, 20)!;
    expect(text).toContain(`$${t20.extraMonthly}`);
    expect(text).toContain(
      fmt(overpayment({ ...base, monthlyOverpayment: t20.extraMonthly })!.interestSaved),
    );
    expect(text).toContain(`$${extraToPayOffIn(300_000, 6.5, 30, 15)!.extraMonthly}`);
    expect(text).toContain(fmt(totalInterest(300_000, 6.5, 180)));
  });
});
