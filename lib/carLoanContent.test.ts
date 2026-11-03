// Content and data gates for the car loan state pages (content/car-loan/*.mdx).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { carLoanGuides } from "@/content/car-loan";
import { guideWords } from "./content.test";
import { getUsState } from "./data/us-states";
import { calculateStateCarLoan, type StateCarLoanInput } from "./formulas/carLoan";
import { SITE_NAME } from "./site";
import { carLoanStates } from "./tools";

const read = (slug: string) =>
  readFileSync(join(process.cwd(), "content/car-loan", `${slug}.mdx`), "utf8");
const split = (text: string) => {
  const end = text.indexOf("\n];");
  return { exports: text.slice(0, end), body: text.slice(end + 3) };
};
const fmt = (n: number) =>
  Number.isInteger(n)
    ? n.toLocaleString("en-US")
    : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const OFFICIAL =
  /^https:\/\/([a-z0-9-]+\.)*(gov|ca\.gov|ny\.gov|pa\.gov|ohio\.gov|illinois\.gov|georgia\.gov|texas\.gov|floridarevenue\.com)\//;

describe("car loan state data", () => {
  it("every state has verified vehicle tax rules with official sources", () => {
    for (const s of carLoanStates) {
      const rules = getUsState(s.slug)?.vehicleTax;
      expect(rules, s.slug).toBeDefined();
      expect(rules!.stateRate).toBeGreaterThan(0);
      expect(rules!.verified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(rules!.sources.length).toBeGreaterThan(0);
      for (const src of rules!.sources) expect(src.url, src.url).toMatch(OFFICIAL);
    }
  });

  it("links 3 similar states that exist, never itself", () => {
    const slugs = carLoanStates.map((s) => s.slug as string);
    for (const s of carLoanStates) {
      expect(s.similar).toHaveLength(3);
      for (const other of s.similar) {
        expect(slugs).toContain(other);
        expect(other).not.toBe(s.slug);
      }
    }
  });

  it("has a guide registered for every state", () => {
    for (const s of carLoanStates) expect(carLoanGuides[s.slug], s.slug).toBeDefined();
  });
});

describe("car loan state guides", () => {
  for (const s of carLoanStates) {
    describe(s.slug, () => {
      const { exports, body } = split(read(s.slug));

      it("has a title ≤ 60 and a description of 110-155 characters", () => {
        expect(`${s.name} Car Loan Calculator with Tax | ${SITE_NAME}`.length).toBeLessThanOrEqual(
          60,
        );
        const description = /export const description =\s*"([^"]+)"/.exec(exports)?.[1] ?? "";
        expect(description.length, description).toBeGreaterThanOrEqual(110);
        expect(description.length, description).toBeLessThanOrEqual(155);
      });

      it("has a worked example, exactly 5 FAQs, no H1 and a link to the main calculator", () => {
        expect(guideWords(body)).toBeGreaterThanOrEqual(400);
        expect(body).toMatch(/Worked example/);
        expect(exports.match(/question:/g)?.length).toBe(5);
        expect(body).not.toMatch(/^# /m);
        expect(body).toContain("](/loans/car-loan-calculator)");
      });
    });
  }

  it("uses a unique description and intro for every state", () => {
    for (const key of ["description", "intro"]) {
      const values = carLoanStates.map(
        (s) => new RegExp(`export const ${key} =\\s*"([^"]+)"`).exec(read(s.slug))?.[1],
      );
      expect(new Set(values).size, key).toBe(values.length);
    }
  });
});

describe("car loan worked examples match the formula", () => {
  // $35,000 car, $5,000 down, $10,000 trade-in, 7% for 60 months.
  const examples: [string, Partial<StateCarLoanInput>][] = [
    ["california", { localRate: 3, rebate: 1_000 }],
    ["texas", { rebate: 1_000 }],
    ["florida", { localRate: 1 }],
    ["new-york", { localRate: 4.875, rebate: 1_000 }],
    ["pennsylvania", { localRate: 2 }],
    ["illinois", { localRate: 2, rebate: 1_000 }],
    ["ohio", { localRate: 2.25 }],
    ["georgia", { rebate: 1_000 }],
  ];
  for (const [slug, patch] of examples) {
    it(slug, () => {
      const r = calculateStateCarLoan(
        {
          price: 35_000,
          downPayment: 5_000,
          tradeIn: 10_000,
          rebate: 0,
          localRate: 0,
          isNew: true,
          annualRate: 7,
          months: 60,
          ...patch,
        },
        getUsState(slug)!.vehicleTax,
      )!;
      const text = read(slug);
      for (const n of [r.totalTax, r.amountFinanced, r.monthlyPayment, r.totalInterest]) {
        expect(text, `${slug} should mention ${fmt(n)}`).toContain(fmt(n));
      }
    });
  }
});
