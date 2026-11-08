// Guides section (/guides): long-form articles in content/guides/articles/<slug>.mdx.
//
// Each file starts with frontmatter:
//   ---
//   title: How Much Car Can I Afford on My Salary?
//   description: One sentence for search results (110-160 characters).
//   date: 2026-11-08
//   updated: 2026-11-08
//   category: loans
//   relatedCalculator: car-loan-calculator            (or a list: [paycheck-calculator, raise-calculator])
//   ---
//
// The frontmatter is read straight from the files here, so the sitemap and scripts/indexnow.mjs
// (plain Node, no MDX) can list articles; remark-frontmatter hides it when the MDX renders.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const ARTICLES_DIR = join(process.cwd(), "content/guides/articles");

export interface Article {
  slug: string;
  title: string;
  description: string;
  /** ISO dates. */
  date: string;
  updated: string;
  /** Category slug from lib/tools.ts. */
  category: string;
  /** Tool slugs; the first is the main call to action. */
  relatedCalculators: string[];
}

/** Parses the simple `key: value` frontmatter used by articles (values may be `[a, b]` lists). */
export function parseFrontmatter(source: string): Record<string, string | string[]> {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source);
  if (!match) throw new Error("Missing frontmatter");
  const out: Record<string, string | string[]> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = /^([A-Za-z]+):\s*(.*)$/.exec(line.trim());
    if (!m) continue;
    const raw = m[2].trim();
    out[m[1]] = raw.startsWith("[")
      ? raw
          .slice(1, -1)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : raw.replace(/^["']|["']$/g, "");
  }
  return out;
}

function toArticle(slug: string, fm: Record<string, string | string[]>): Article {
  const str = (key: string) => {
    const v = fm[key];
    if (typeof v !== "string" || !v)
      throw new Error(`Article "${slug}" needs "${key}" in its frontmatter`);
    return v;
  };
  const related = fm.relatedCalculator;
  const relatedCalculators = Array.isArray(related) ? related : [str("relatedCalculator")];
  return {
    slug,
    title: str("title"),
    description: str("description"),
    date: str("date"),
    updated: str("updated"),
    category: str("category"),
    relatedCalculators,
  };
}

let cache: Article[] | null = null;

/** Every article, most recently updated first. */
export function getArticles(): Article[] {
  if (cache) return cache;
  cache = readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => {
      const slug = f.replace(/\.mdx$/, "");
      return toArticle(slug, parseFrontmatter(readFileSync(join(ARTICLES_DIR, f), "utf8")));
    })
    .sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title));
  return cache;
}

export function getArticle(slug: string): Article | undefined {
  return getArticles().find((a) => a.slug === slug);
}

/** Articles whose related calculators include this tool. */
export function articlesForTool(toolSlug: string): Article[] {
  return getArticles().filter((a) => a.relatedCalculators.includes(toolSlug));
}

export function articlePath(slug: string): string {
  return `/guides/${slug}`;
}

export const GUIDES_PATH = "/guides";
