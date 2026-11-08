import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { guideWords } from "./content.test";
import { categories, getToolsByCategory, toolPath } from "./tools";

describe("category page sections (content/categories)", () => {
  for (const c of categories) {
    describe(c.slug, () => {
      const text = readFileSync(join(process.cwd(), "content/categories", `${c.slug}.mdx`), "utf8");
      const split = text.indexOf("\n];");
      const faqBlock = text.slice(0, split);
      const body = text.slice(split + 3);
      const answers = [...faqBlock.matchAll(/(?:question|answer):\s*"([^"]+)"/g)].map((m) => m[1]);

      it("has 350-500 words including FAQs, and 3-4 FAQs", () => {
        const words = guideWords(body) + guideWords(answers.join(" "));
        expect(words).toBeGreaterThanOrEqual(350);
        expect(words).toBeLessThanOrEqual(500);
        const n = faqBlock.match(/question:/g)?.length ?? 0;
        expect(n).toBeGreaterThanOrEqual(3);
        expect(n).toBeLessThanOrEqual(4);
      });

      it("has the required sections and links every tool in the category", () => {
        expect(body).toContain("## Which calculator should I use?");
        for (const t of getToolsByCategory(c.slug))
          expect(body, t.slug).toContain(`](${toolPath(t)})`);
      });
    });
  }
});
