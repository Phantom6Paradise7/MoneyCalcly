# Google Search Console checklist for a future reviewed release

## Before deployment authorization

1. Close the [GA4 privacy blocker](ga4-privacy.md) and verify the approved production candidate. Check query-bearing shared links and presets, analytics opt-out and consent, and the complete set of automatic and custom network events using synthetic inputs.
2. Run production build, repository-wide lint and all tests. Exercise calculator controls on narrow viewports and with keyboard navigation. Reconcile results, charts, tables and CSV with independent cases.
3. Verify all approved public canonicals render HTTP 200 with self-canonicals, unique metadata, crawlable complementary links and indexable robots directives. Check prefix conventions and redirects, and verify that query variants declare the clean canonical. Check that embeds remain outside the XML sitemap and apply current noindex rules. Keep all U.K., Canadian and state pages functional.
4. Verify new approved guides and calculators are discoverable in HTML from existing pages, and validate sitemap and application or article structured data. Keep proposed and deferred pages out of the sitemap until built and approved.

## After an explicitly authorized release

1. In the Search Console domain property, inspect the live homepage and [sitemap](https://clearmoneycalcs.com/sitemap.xml). Verify the correct property and fetch status. Submit the canonical sitemap if required, and record the deployment date and page set.
2. Use URL Inspection with a live test on the canonical pages below. Verify the rendered title and heading, canonical, status and indexability, then request indexing where appropriate after a meaningful change. Evaluate the canonical and indexing report after recrawl. [Google URL Inspection](https://support.google.com/webmasters/answer/9012289), [Google canonical documentation](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).
3. Compare matched U.S. query-by-page windows and inspect unexpected organic landing-page switches. Keep baseline exports and annotate meaningful content or template changes. Treat Search Console indexing and performance as measured outcomes.

## Priority canonical URLs to inspect

- [Mortgage payoff](https://clearmoneycalcs.com/mortgage/mortgage-payoff-calculator)
- [Single-card payoff](https://clearmoneycalcs.com/debt/credit-card-payoff-calculator)
- [Debt snowball and avalanche](https://clearmoneycalcs.com/debt/debt-snowball-calculator)
- [Mortgage payoff guide](https://clearmoneycalcs.com/guides/how-to-pay-off-mortgage-early)
- [Credit card minimum vs. fixed payments](https://clearmoneycalcs.com/guides/credit-card-minimum-vs-fixed-payments), once the local guide is published in an approved release

If approved and built, inspect the clean `/loans/loan-payoff-calculator` and `/mortgage/mortgage-recast-calculator` canonicals. The auto workflow on the general calculator is a section and shares its canonical.
