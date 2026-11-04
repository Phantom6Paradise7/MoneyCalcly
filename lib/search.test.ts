import { describe, expect, it } from "vitest";
import { searchTools } from "@/components/home/ToolSearch";
import { countryLinks, searchEntries } from "./search";
import { getTool, HOME_FEATURED, POPULAR_TOOLS, tools } from "./tools";

const entries = searchEntries();
const names = (q: string) => searchTools(entries, q).map((r) => r.name);

describe("home search", () => {
  it("finds tools by name, ranking name matches first", () => {
    expect(names("mortgage")[0]).toBe("Mortgage Calculator");
    expect(names("mortgage")).toContain("UK Mortgage Calculator");
  });

  it("finds tools by keyword", () => {
    expect(names("take home")).toContain("Paycheck Calculator");
    expect(names("stamp duty")).toEqual([
      "UK Mortgage Calculator",
      "First-Time Buyer Mortgage Calculator (UK)",
    ]);
    expect(names("first time buyer")[0]).toBe("First-Time Buyer Mortgage Calculator (UK)");
    expect(names("pmi")).toContain("Mortgage Calculator");
  });

  it("finds paycheck state pages", () => {
    expect(names("california")).toContain("California Paycheck Calculator");
    expect(names("texas paycheck")).toEqual(["Texas Paycheck Calculator"]);
  });

  it("requires every word to match, and handles case and spacing", () => {
    expect(names("  CAR   canada ")).toEqual(["Car Loan Calculator (Canada)"]);
    expect(names("mortgage zebra")).toEqual([]);
    expect(names("")).toEqual([]);
  });

  it("returns at most 8 results", () => {
    expect(searchTools(entries, "calculator").length).toBe(8);
  });
});

describe("home page lists", () => {
  it("features up to 3 existing tools from each category", () => {
    for (const [category, slugs] of Object.entries(HOME_FEATURED)) {
      expect(slugs.length).toBeLessThanOrEqual(3);
      for (const slug of slugs) expect(getTool(slug)?.category, slug).toBe(category);
    }
  });

  it("lists 6 existing popular tools for the footer", () => {
    expect(POPULAR_TOOLS).toHaveLength(6);
    for (const slug of POPULAR_TOOLS) expect(getTool(slug), slug).toBeDefined();
  });

  it("gives every tool a unique one-line blurb and keywords", () => {
    for (const t of tools) {
      expect(t.short.length, t.short).toBeLessThanOrEqual(50);
      expect(t.keywords.length, t.slug).toBeGreaterThan(0);
    }
    expect(new Set(tools.map((t) => t.short)).size).toBe(tools.length);
  });

  it("groups country tools; the US list includes the paycheck state pages", () => {
    const byCountry = Object.fromEntries(countryLinks().map((c) => [c.country, c.links]));
    expect(byCountry.UK.map((l) => l.slug).sort()).toEqual([
      "first-time-buyer-mortgage-calculator-uk",
      "mortgage-calculator-uk",
      "mortgage-overpayment-calculator-uk",
      "remortgage-calculator-uk",
      "take-home-pay-calculator-uk",
    ]);
    expect(byCountry.CA.map((l) => l.slug).sort()).toEqual([
      "car-loan-calculator-canada",
      "rrsp-calculator",
    ]);
    expect(byCountry.US.some((l) => l.href === "/salary/paycheck-calculator/texas")).toBe(true);
  });
});

describe("category labels", () => {
  it("reads naturally in 'View all N <label> calculators'", async () => {
    const { categories } = await import("./tools");
    expect(Object.fromEntries(categories.map((c) => [c.slug, c.label]))).toEqual({
      loans: "loan",
      mortgage: "mortgage",
      salary: "salary",
      savings: "savings",
      debt: "debt",
    });
  });
});
