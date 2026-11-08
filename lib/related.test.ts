import { describe, expect, it } from "vitest";
import { RELATED, RELATED_COUNT } from "./related";
import { getRelatedTools, getTool, getToolsByCategory, tools } from "./tools";

describe("related calculators (lib/related.ts)", () => {
  it("covers every tool and only existing tools", () => {
    expect(Object.keys(RELATED).sort()).toEqual(tools.map((t) => t.slug).sort());
  });

  for (const tool of tools) {
    describe(tool.slug, () => {
      const { sameCategory, otherCategories } = RELATED[tool.slug];
      const all = [...sameCategory, ...otherCategories];

      it(`links ${RELATED_COUNT} different tools, never itself`, () => {
        expect(all).toHaveLength(RELATED_COUNT);
        expect(new Set(all).size).toBe(RELATED_COUNT);
        expect(all).not.toContain(tool.slug);
        for (const slug of all) expect(getTool(slug), slug).toBeDefined();
      });

      it("puts same-category tools first: 3, or every eligible one if fewer", () => {
        for (const s of sameCategory) expect(getTool(s)!.category, s).toBe(tool.category);
        for (const s of otherCategories) expect(getTool(s)!.category, s).not.toBe(tool.category);
        // Eligible: same category, not another country's tool.
        const eligible = getToolsByCategory(tool.category).filter(
          (t) =>
            t.slug !== tool.slug &&
            (!t.country || t.country === tool.country || t.country === "US"),
        );
        expect(sameCategory.length).toBe(Math.min(3, eligible.length));
      });

      it("never links to another country's tools; same country first", () => {
        const countries = all.map((s) => getTool(s)!.country);
        for (const c of countries) {
          if (!tool.country || tool.country === "US") expect(c === "UK" || c === "CA").toBe(false);
          else expect(c === undefined || c === tool.country || c === "US").toBe(true);
        }
        if (tool.country) {
          for (const group of [sameCategory, otherCategories]) {
            const flags = group.map((s) => getTool(s)!.country === tool.country);
            // Once a non-matching tool appears, no same-country tool follows it.
            expect(
              flags.indexOf(false) === -1 || !flags.slice(flags.indexOf(false)).includes(true),
            ).toBe(true);
          }
        }
      });
    });
  }

  it("getRelatedTools returns them in order", () => {
    const r = getRelatedTools({ slug: "car-loan-calculator" }).map((t) => t.slug);
    expect(r.slice(3)).toEqual([
      "paycheck-calculator",
      "savings-goal-calculator",
      "credit-card-payoff-calculator",
    ]);
  });
});
