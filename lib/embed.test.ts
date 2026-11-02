import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { embedSnippet, EMBED_DEFAULT_HEIGHT } from "@/components/calculators/embedSnippet";

describe("embed widgets", () => {
  const snippet = embedSnippet(
    "https://clearmoneycalcs.com/embed/loan-calculator",
    "Loan Calculator",
  );

  it("is an iframe to the widget with a title and a starting height", () => {
    expect(snippet).toContain('<iframe src="https://clearmoneycalcs.com/embed/loan-calculator"');
    expect(snippet).toContain('title="Loan Calculator"');
    expect(snippet).toContain(`height="${EMBED_DEFAULT_HEIGHT}"`);
  });

  it("only resizes from messages sent by its own iframe", () => {
    expect(snippet).toContain("e.source===f.contentWindow");
    expect(snippet).toContain("document.currentScript.previousElementSibling");
  });

  it("escapes quotes in the title", () => {
    expect(embedSnippet("https://x.test/embed/a", 'A "b" c')).toContain(
      'title="A &quot;b&quot; c"',
    );
  });

  it("keeps /embed pages out of the sitemap", () => {
    expect(sitemap().some((e) => e.url.includes("/embed/"))).toBe(false);
  });
});
