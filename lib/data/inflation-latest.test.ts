import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getTool, toolPath } from "@/lib/tools";
import { inflationTodayAnswer, INFLATION_LAST_CHECKED, LATEST_INFLATION } from "./inflation-latest";

const OFFICIAL = /^https:\/\/(www\.bls\.gov|www\.ons\.gov\.uk|www150\.statcan\.gc\.ca)\//;

describe("latest inflation data", () => {
  it("has one official figure each for the US, UK and Canada", () => {
    expect(LATEST_INFLATION.map((i) => i.country)).toEqual(["US", "UK", "CA"]);
    for (const i of LATEST_INFLATION) {
      expect(i.url).toMatch(OFFICIAL);
      expect(i.rate).toBeGreaterThan(-10);
      expect(i.rate).toBeLessThan(30);
      expect(i.period).toMatch(/^[A-Z][a-z]+ \d{4}$/);
      expect(i.released).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(i.released <= INFLATION_LAST_CHECKED).toBe(true);
    }
  });

  it("states every rate and month in the plain-text answer", () => {
    const answer = inflationTodayAnswer();
    for (const i of LATEST_INFLATION) expect(answer).toContain(`${i.rate}%`);
    expect(answer).toContain(LATEST_INFLATION[0].period);
  });

  it("is used by the inflation calculator page", () => {
    const tool = getTool("inflation-calculator")!;
    expect(toolPath(tool)).toBe("/savings/inflation-calculator");
    expect(tool.metaTitle).toContain("Inflation Rate Today");
    const guide = readFileSync(
      join(process.cwd(), "content/guides/inflation-calculator.mdx"),
      "utf8",
    );
    expect(guide).toContain("## What is the inflation rate today?");
    expect(guide).toContain('question: "What is the inflation rate today?"');
  });
});
