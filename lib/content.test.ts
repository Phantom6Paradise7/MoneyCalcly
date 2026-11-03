// Content quality gate for every tool (AdSense readiness). Runs with the unit tests so a new
// tool can't ship with a missing guide, short copy or too few related links.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_NAME } from "./site";
import { getTool, tools } from "./tools";

const MIN_GUIDE_WORDS = 800;

function readGuide(slug: string) {
  const text = readFileSync(join(process.cwd(), "content/guides", `${slug}.mdx`), "utf8");
  const split = text.indexOf("\n];");
  const faqBlock = text.slice(0, split);
  const body = text.slice(split + 3);
  return { faqBlock, body };
}

/** Words a reader sees in the guide body: markdown and JSX syntax removed. */
export function guideWords(body: string): number {
  const plain = body
    .replace(/<\/?[A-Za-z][^>]*>/g, " ") // JSX tags like <Callout ...>
    .replace(/[#*_|`>-]+/g, " ") // markdown syntax and table pipes
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"); // links → their text
  return plain.split(/\s+/).filter((w) => /[A-Za-z0-9£$]/.test(w)).length;
}

describe("tool content", () => {
  for (const tool of tools) {
    describe(tool.slug, () => {
      const { faqBlock, body } = readGuide(tool.slug);

      it("has a title ≤ 60 and a description ≤ 155 characters", () => {
        expect(`${tool.metaTitle} | ${SITE_NAME}`.length).toBeLessThanOrEqual(60);
        expect(tool.description.length, tool.description).toBeLessThanOrEqual(155);
        expect(tool.description.length).toBeGreaterThanOrEqual(110);
      });

      it("links to at least 3 existing related tools", () => {
        expect(tool.related.length).toBeGreaterThanOrEqual(3);
        for (const slug of tool.related) expect(getTool(slug), slug).toBeDefined();
      });

      it("has a guide of 800+ words with a worked example and at least 6 FAQs", () => {
        expect(guideWords(body), "guide words").toBeGreaterThanOrEqual(MIN_GUIDE_WORDS);
        expect(body).toMatch(/Worked example/);
        expect(faqBlock.match(/question:/g)?.length).toBeGreaterThanOrEqual(6);
        // Guides use h2/h3 only: the page template owns the single H1.
        expect(body).not.toMatch(/^# /m);
      });
    });
  }

  it("uses a unique title, description and intro for every tool", () => {
    for (const key of ["metaTitle", "description", "intro"] as const) {
      const values = tools.map((t) => t[key]);
      expect(new Set(values).size, key).toBe(values.length);
    }
  });
});
