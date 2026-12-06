# U.S. organic search action plan

## Review now

1. Inspect the [keyword evidence](free-usa-keyword-research.csv), [top 30](top-30-keyword-opportunities.md), and [competitor audit](competitor-serp-analysis.md). Treat uncorroborated figures as estimates. Focus first on page fit and consumer value. The four priority matches for existing editorial and calculator coverage are mortgage payoff, single-card payoff phrasing, payoff calculation explanation, and multi-card usage on the existing debt tool.
2. Review clean U.S. Search Console query-by-page data, with matching device and date filters, for home loan versus mortgage payoff, early payoff versus origination, and payoff calculator versus general debt strategy. Track which URL actually earns impressions before changing canonical assignments. Check ranking pages manually in a permitted U.S. browser session and record SERP features separately.
3. Approve the content owners and at most one initial calculator build. Current recommendation is one general existing-loan payoff calculator with an auto workflow on the same URL. Recast has distinctive intent and can follow the first release. Defer offer comparison and a dedicated auto route until stronger evidence and a differentiated experience exist.

## After research approval

| Work                            | Content and linking                                                                                                                                                                                                                                                                                                                              |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Mortgage and credit-card payoff | Use natural headings such as “What’s your current balance?” and “Monthly payment and interest saved.” Add one original worked case per goal. Keep existing paths and link from the mortgage early-payoff and credit-card minimum guides.                                                                                                         |
| Credit-card strategy guide      | If approved, write a practical payoff budget and explain different strategies. Link to the single-card calculator, multi-debt workflow and minimum-payment guide. Preserve a distinct focus for each page.                                                                                                                                       |
| Early loan payoff               | Use the proposed title and H1 “Loan Payoff Calculator” with “Estimate how much sooner you could pay off an existing loan with an extra monthly or one-time principal payment.” Link from the loan, personal-loan and auto purchase pages. Add an auto section on dated lender quotes and daily interest.                                         |
| Mortgage recast                 | Draft “Mortgage Recast Calculator” with a natural description covering lower required P&I, fees and keeping the current payment. Link from the mortgage payoff recast explanation.                                                                                                                                                               |
| Shared template                 | Use semantic H2 sections for inputs, methodology and examples. Reserve H3s for genuinely subordinate cases. Keep real author information, dates, citations and limitations. Use existing registry-driven canonicals, breadcrumbs and valid application or article data. Use FAQ markup only for visible eligible content, with no review claims. |

## Before a production release

- Resolve the enabled GA4 privacy failure. Keep the verification variable unset until the exact stream passes the intercept and consent checks. Do not add raw financial fields to analytics when implementing calculators. Follow the [privacy runbook](ga4-privacy.md).
- Read the installed Next.js guidance and reuse the typed calculator registry and schedule primitives. Run independent fixture checks and regression tests, then the production build, repository-wide lint, test suite and browser tests. Audit rendered HTML, accessibility, mobile responsiveness, internal links, metadata, robots and sitemap. Preserve all previous U.S., state, U.K. and Canadian routes.
- Reconfirm the expected sitemap count from the approved scope. Add only approved complete canonical pages and contextual links. Obtain separate deployment authorization. Follow the [indexing checklist](google-indexing-checklist-v2.md) after release.

## Measurement after release

Compare matched 28-day U.S. Search Console windows for impressions, clicks, CTR, page coverage and query overlap. Segment by device and account for processing delays, seasonality and SERP changes. Check tested calculator interactions only after the analytics privacy gate passes. Use the outputs to decide whether to expand recast, split an auto experience, or keep investing in the existing owners.
