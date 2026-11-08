# ClearMoney Calcs — project rules

Free personal-finance calculator site (loans, mortgage, salary, savings, debt).
Goal: fast, trustworthy, SEO-friendly static pages monetized with AdSense.

@AGENTS.md

## Stack

- Next.js (App Router, Turbopack), TypeScript `strict`, Tailwind CSS v4
- MDX via `@next/mdx` for guides, Vitest for tests, ESLint + Prettier
- Deploy target: Vercel. All tool pages are statically generated.

## Commands

- `npm run dev`: local dev server
- `npm run lint`, `npm run test`, `npm run build`: all three must pass before a task is done
- `npm run format`: Prettier

## Folder structure

```
app/
  layout.tsx                 bare root layout (html/body, font, CSS, metadataBase)
  (site)/layout.tsx          Header, Footer, AdSense + GA scripts (route group, no URL segment)
  (site)/page.tsx            home: all categories + tools from the registry
  (site)/[category]/page.tsx        category listing (generateStaticParams from registry)
  (site)/[category]/[tool]/page.tsx tool page template (generateStaticParams from registry)
  (site)/[category]/[tool]/[state]/page.tsx  state pages (STATE_PAGE_TOOLS in lib/tools.ts:
                             paycheck and car loan)
  (site)/about/ contact/ privacy-policy/ terms/   static legal/info pages
  (site)/guides/ [slug]/    articles index and article pages (lib/articles.ts)
  embed/[tool]/page.tsx      iframe widget: calculator only, no chrome/ads/analytics, noindex
  sitemap.ts robots.ts not-found.tsx (root 404 brings its own SiteChrome)
proxy.ts                     308s capital-letter and trailing-slash URLs to lowercase (one hop)
components/
  layout/                    Header, Footer, Breadcrumb
  ui/                        NumberInput, Select, ResultCard, DataTable (generic, no finance logic)
  calculators/               one client component per tool, e.g. LoanCalculator.tsx
  seo/                       JsonLd.tsx
  ads/                       AdSlot.tsx
lib/
  tools.ts                   tool + category registry (single source of truth)
  related.ts                 related calculators per tool (6 links, same country first)
  articles.ts                guides: reads frontmatter from content/guides/articles
  site.ts                    site name, URL, env helpers
  formulas/                  pure calculation functions + *.test.ts next to them
  data/                      country-specific rates/tables (with source URL + date)
  data/us-states/            per-state payroll tax and vehicle tax rules (paycheck, car loan)
  utils/                     formatting (currency, percent), URL param helpers
content/
  guides/                    <tool-slug>.mdx: long-form guide + FAQs per tool
  guides/articles/           <slug>.mdx articles with frontmatter (title, description, date,
                             updated, category, relatedCalculator), registered in index.ts
  categories/                <category>.mdx: category page section + 3-4 faqs
  paycheck/ car-loan/        <state>.mdx: state guides exporting description, intro, 5 faqs
public/                      ads.txt, static assets
```

## Rules

1. **Registry is the single source of truth.** Every tool and category is defined once in
   `lib/tools.ts` (related links in `lib/related.ts`). Navigation, home page, category pages, `generateStaticParams`, sitemap,
   related-tools links and metadata all read from it. Never hard-code a tool list anywhere else.
2. **Formulas are pure.** All math lives in `lib/formulas/*.ts`: no React, no DOM, no
   formatting. Validate input and return safe results for edge cases (0% rate, 0 or negative
   values, NaN). Every formula file has a `*.test.ts` with at least 5 cases against known
   correct values.
3. **Calculators are client components; pages are server components.** A calculator
   component (`"use client"`) owns inputs and state, calls formulas, and syncs inputs to URL
   query params (shareable links) with sensible defaults. Everything else stays server-rendered.
4. **Country-specific data** (tax bands, contribution limits, rates) goes in `lib/data/` with
   a comment giving the official source URL and the date it was checked. Never invent numbers.
   Exception: `lib/data/inflation-latest.json` is refreshed by `scripts/update-inflation.mjs` from
   the BLS, ONS and Statistics Canada APIs (daily GitHub Action, optional `BLS_API_KEY` secret).
5. **Tool page layout order** (`app/[category]/[tool]/page.tsx`):
   1. Breadcrumb
   2. H1 + one-paragraph intro (from registry)
   3. Calculator
   4. Ad slot
   5. Guide (MDX from `content/guides/<slug>.mdx`)
   6. FAQs (visible on page and in FAQPage JSON-LD)
   7. Ad slot
   8. Related tools (from registry)
6. **SEO on every page:** unique `title` + `description`, canonical URL built from
   `NEXT_PUBLIC_SITE_URL`, Open Graph data. Tool pages add JSON-LD: WebApplication, FAQPage,
   BreadcrumbList.
7. **Content quality:** helpful, plain-English guides (~1000 words) with a worked example.
   No made-up statistics, no fake reviews, no guaranteed-outcome claims. Add a short "for
   educational purposes, not financial advice" note on tool pages.
8. **Ads and performance:** ads only through `components/ads/AdSlot.tsx`, which reserves its
   min-height (no layout shift). Third-party scripts load via `next/script` / `@next/third-parties`
   and are skipped when their env var is missing. Keep client JS small; no heavy chart libs
   (simple inline SVG is fine).
9. **Accessibility:** every input has a visible label, results are announced (`aria-live`),
   colour contrast passes WCAG AA, everything works at 375px wide.
10. **Design:** clean, trustworthy, mobile-first. One accent colour, neutral greys,
    `next/font`. Reuse `components/ui` instead of one-off styles.

## Adding a new tool (checklist)

1. Registry entry in `lib/tools.ts` (slug, category, title, description, intro, related slugs).
2. `lib/formulas/<name>.ts` + `<name>.test.ts` (5+ cases).
3. `components/calculators/<Name>Calculator.tsx` with URL params (`useUrlState` + a `<Suspense>`
   whose fallback is the same view with default values), registered in
   `components/calculators/index.ts`.
4. `content/guides/<slug>.mdx` (~1000 words, worked example) exporting `faqs` (6 plain-text
   Q&As or more, used for both the FAQ section and FAQPage JSON-LD), registered in `content/guides/index.ts`.
   The tool page throws at build time if either registration is missing.
5. Related tools: add an entry in `lib/related.ts` and add this tool to other tools' lists there.
6. Country data in `lib/data/` with source + date, if needed.
7. Run lint, test, build.

## Env vars

- `NEXT_PUBLIC_SITE_URL`: canonical origin, e.g. `https://clearmoneycalcs.com`
- `NEXT_PUBLIC_ADSENSE_CLIENT`: `ca-pub-XXXXXXXXXXXXXXXX` (optional). Loads the AdSense script
  (lazyOnload), adds the `google-adsense-account` meta tag and generates `/ads.txt`
  (`app/ads.txt/route.ts`; do not add a `public/ads.txt`).
- `NEXT_PUBLIC_ADSENSE_SLOT_TOOL_TOP`, `NEXT_PUBLIC_ADSENSE_SLOT_TOOL_BOTTOM`: ad unit IDs for the
  two `AdSlot` positions on tool pages (optional; empty = slot renders nothing).
- `NEXT_PUBLIC_GA_ID`: optional override. GA4 (`@next/third-parties`) uses `G-723RPSNM9P` from
  `lib/analytics.ts` automatically in Vercel production builds (`VERCEL_ENV=production`) and is
  off in local dev and previews. Visiting any page with `?no_track=1` turns GA off in that browser
  (localStorage `cmc_no_track`, "Tracking off" badge); `?no_track=0` turns it back on. Send GA events
  only through `trackEvent` in `lib/tracking.ts`, which respects the opt-out.

All `NEXT_PUBLIC_*` values are baked in at build time: redeploy after changing them.
