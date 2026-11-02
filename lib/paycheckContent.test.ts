// Content and data gates for the paycheck state pages (content/paycheck/*.mdx): the same quality
// bar as lib/content.test.ts, the state list in lib/tools.ts matching lib/data/us-states, and
// every worked example recomputed with the paycheck formula.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { stateGuides } from "@/content/paycheck";
import { getUsState, US_STATES } from "./data/us-states";
import { guideWords } from "./content.test";
import { calculatePaycheck, type PaycheckInput } from "./formulas/paycheck";
import { SITE_NAME } from "./site";
import { paycheckStates } from "./tools";

const MIN_STATE_GUIDE_WORDS = 450;

const read = (slug: string) =>
  readFileSync(join(process.cwd(), "content/paycheck", `${slug}.mdx`), "utf8");

/** Text after the last export (the `faqs` array), i.e. the guide body. */
function split(text: string) {
  const end = text.indexOf("\n];");
  return { exports: text.slice(0, end), body: text.slice(end + 3) };
}

const fmt = (n: number) =>
  Number.isInteger(n)
    ? n.toLocaleString("en-US")
    : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

describe("paycheck states", () => {
  it("lib/tools.ts and lib/data/us-states list the same states in the same order", () => {
    expect(paycheckStates.map((s) => s.slug)).toEqual(US_STATES.map((s) => s.slug));
    for (const s of paycheckStates) expect(getUsState(s.slug)?.name).toBe(s.name);
  });

  it("has a guide registered for every state", () => {
    for (const s of paycheckStates) expect(stateGuides[s.slug], s.slug).toBeDefined();
  });

  it("cites at least one official source for every state", () => {
    for (const s of US_STATES) {
      expect(s.sources.length, s.slug).toBeGreaterThan(0);
      for (const src of s.sources) expect(src.url).toMatch(/^https:\/\/[^/]*\.(gov|us)\//);
      expect(s.lastChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  for (const s of paycheckStates) {
    describe(s.slug, () => {
      const text = read(s.slug);
      const { exports, body } = split(text);

      it("has a title ≤ 60 and a description of 110-155 characters", () => {
        expect(`${s.name} Paycheck Calculator 2026 | ${SITE_NAME}`.length).toBeLessThanOrEqual(60);
        const description = /export const description =\s*"([^"]+)"/.exec(exports)?.[1] ?? "";
        expect(description.length, description).toBeGreaterThanOrEqual(110);
        expect(description.length, description).toBeLessThanOrEqual(155);
        expect(exports).toMatch(/export const intro =/);
      });

      it("has a guide with a worked example, exactly 5 FAQs and no H1", () => {
        expect(guideWords(body), "guide words").toBeGreaterThanOrEqual(MIN_STATE_GUIDE_WORDS);
        expect(body).toMatch(/Worked example/);
        expect(exports.match(/question:/g)?.length).toBe(5);
        expect(body).not.toMatch(/^# /m);
      });
    });
  }

  it("uses a unique description and intro for every state", () => {
    for (const key of ["description", "intro"]) {
      const values = paycheckStates.map(
        (s) => new RegExp(`export const ${key} =\\s*"([^"]+)"`).exec(read(s.slug))?.[1],
      );
      expect(new Set(values).size, key).toBe(values.length);
    }
  });
});

describe("paycheck worked examples match the formula", () => {
  // Every example: single filer, paid bi-weekly.
  const examples: [string, Partial<PaycheckInput>][] = [
    ["california", { annualGross: 85_000, k401Percent: 5 }],
    ["texas", { annualGross: 65_000 }],
    ["florida", { annualGross: 75_000 }],
    ["new-york", { annualGross: 90_000, localId: "nyc" }],
    ["pennsylvania", { annualGross: 70_000, k401Percent: 5, localId: "eit", localRate: 1 }],
    ["illinois", { annualGross: 70_000 }],
    ["ohio", { annualGross: 65_000 }],
    ["georgia", { annualGross: 70_000 }],
  ];

  for (const [slug, input] of examples) {
    it(slug, () => {
      const r = calculatePaycheck({
        annualGross: 0,
        frequency: "biweekly",
        filing: "single",
        k401Percent: 0,
        healthPerPaycheck: 0,
        state: getUsState(slug)!,
        ...input,
      })!;
      const text = read(slug);
      const figures = [
        r.annual.federalIncomeTax,
        r.annual.socialSecurity,
        r.annual.medicare,
        r.annual.takeHome,
        r.perPaycheck.takeHome,
      ];
      if (r.annual.stateIncomeTax > 0) {
        figures.push(r.annual.stateIncomeTax, r.perPaycheck.stateIncomeTax);
      }
      if (r.annual.localTax > 0) figures.push(r.annual.localTax);
      for (const f of figures) expect(text, `${slug} should mention ${fmt(f)}`).toContain(fmt(f));
    });
  }

  it("hub guide example", () => {
    const r = calculatePaycheck({
      annualGross: 60_000,
      frequency: "biweekly",
      filing: "single",
      k401Percent: 5,
      healthPerPaycheck: 100,
      state: null,
    })!;
    const text = readFileSync(
      join(process.cwd(), "content/guides/paycheck-calculator.mdx"),
      "utf8",
    );
    for (const f of [
      r.annual.federalIncomeTax,
      r.perPaycheck.federalIncomeTax,
      r.annual.socialSecurity,
      r.annual.medicare,
      r.annual.takeHome,
      r.perPaycheck.takeHome,
    ]) {
      expect(text).toContain(fmt(f));
    }
  });
});
