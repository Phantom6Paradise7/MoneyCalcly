import { describe, expect, it } from "vitest";
import { SITE_NAME } from "./site";
import {
  categories,
  getActiveCategories,
  getToolInCategory,
  toolPath,
  tools,
  getRelatedTools,
} from "./tools";

// Guards the registry against typos as it grows.
describe("tool registry", () => {
  it("has unique tool slugs", () => {
    const slugs = tools.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("uses URL-safe slugs", () => {
    for (const t of tools) expect(t.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("puts every tool in a known category", () => {
    const known = new Set(categories.map((c) => c.slug));
    for (const t of tools) expect(known.has(t.category)).toBe(true);
  });

  it("only relates to existing tools, never itself", () => {
    const slugs = new Set(tools.map((t) => t.slug));
    for (const t of tools) {
      for (const r of getRelatedTools(t).map((x) => x.slug)) {
        expect(slugs.has(r), `${t.slug} → ${r}`).toBe(true);
        expect(r).not.toBe(t.slug);
      }
    }
  });

  it("keeps every full page title at 60 characters or less", () => {
    for (const t of tools) {
      const title = t.absoluteMetaTitle ? t.metaTitle : `${t.metaTitle} | ${SITE_NAME}`;
      expect(title.length, title).toBeLessThanOrEqual(60);
    }
  });

  it("has valid ISO updated dates and non-empty copy", () => {
    for (const t of tools) {
      expect(Number.isNaN(Date.parse(t.updated))).toBe(false);
      expect(t.description.length).toBeGreaterThan(50);
      expect(t.intro.length).toBeGreaterThan(50);
    }
  });

  it("resolves tools only within their own category", () => {
    expect(getToolInCategory("loans", "loan-calculator")?.name).toBe("Loan Calculator");
    expect(getToolInCategory("savings", "loan-calculator")).toBeUndefined();
    expect(toolPath({ category: "loans", slug: "loan-calculator" })).toBe("/loans/loan-calculator");
  });

  it("lists only categories that have tools", () => {
    for (const c of getActiveCategories()) {
      expect(tools.some((t) => t.category === c.slug)).toBe(true);
    }
  });
});
