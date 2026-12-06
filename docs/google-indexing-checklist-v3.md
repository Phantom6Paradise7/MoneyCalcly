# Google Search Console checklist for V3

## Before any release

1. Require a passing [production readiness report](production-readiness-report.md) and explicit authorization. Keep GA4 verification unset unless the exact stream passes the [privacy acceptance checks](ga4-privacy.md). Verify the actual advertising and consent configuration using synthetic data.
2. Verify HTTP 200, HTML links, self-canonicals, unique titles and descriptions, and indexing directives on all approved pages. Expect **64 local canonical URLs** from the previous 62 plus the loan payoff calculator and the credit-card debt strategy guide. Exclude query variants, embeds and deferred tools.
3. Leave DNS ownership and existing consent behavior in place. Confirm the DNS-domain property is still verified in Search Console. Public TXT presence does not establish account access.

## After authorization and deployment

1. Inspect the domain property, [robots.txt](https://clearmoneycalcs.com/robots.txt) and the [sitemap](https://clearmoneycalcs.com/sitemap.xml). Submit the sitemap if needed and record the release date and URLs.
2. Inspect the two new routes live. Verify status, rendered content, canonical and indexing directives before requesting indexing. Then inspect the existing priority pages as needed. [Google URL Inspection](https://support.google.com/webmasters/answer/9012289), [Google canonical guidelines](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).
3. Check coverage and Google-selected canonicals after recrawl. Investigate unexpected query variants, canonical mismatches and soft 404s. Follow the [28-day measurement plan](28-day-organic-growth-plan.md).

## Priority canonical URLs

- [Loan payoff calculator](https://clearmoneycalcs.com/loans/loan-payoff-calculator). Auto payoff is a section.
- [Credit card repayment strategy guide](https://clearmoneycalcs.com/guides/how-to-pay-off-credit-card-debt).
- [Mortgage payoff](https://clearmoneycalcs.com/mortgage/mortgage-payoff-calculator) and [mortgage calculator](https://clearmoneycalcs.com/mortgage/mortgage-calculator).
- [Loan calculator](https://clearmoneycalcs.com/loans/loan-calculator) and [car loan calculator](https://clearmoneycalcs.com/loans/car-loan-calculator).
- [Single-card payoff](https://clearmoneycalcs.com/debt/credit-card-payoff-calculator) and [debt snowball](https://clearmoneycalcs.com/debt/debt-snowball-calculator).
