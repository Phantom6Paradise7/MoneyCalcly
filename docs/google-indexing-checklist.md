# Google indexing checklist

## Before any push or deployment

- Clear the GA4 release blocker using the account settings and browser acceptance checks in the [GA4 privacy runbook](ga4-privacy.md).
- Require the production build, lint, suite, and representative browser checks to pass. Use synthetic values and intercept analytics audit requests.
- Validate the sitemap includes the new minimum-payment guide and normal canonical URLs. Keep query variations and embeds out of the sitemap. Check that the new page returns 200 with its own canonical and has crawlable links from the credit card calculator and guide index.

## After an authorized release

1. In the domain property, submit the canonical [sitemap](https://clearmoneycalcs.com/sitemap.xml) if it needs resubmission. Confirm Google can read it.
2. Use URL Inspection on the URLs below. Verify HTTPS 200, declared canonical, rendered headings and substantive body, and allowed indexing. Request indexing for the new guide and changed priority URLs that need recrawling.
3. After recrawl, compare Google-selected canonicals and export the Discovered and Crawled examples. Keep expected redirect and alternate URL entries excluded.
4. Compare matched U.S. reporting periods by device, query, and page. Assess the two pay-conversion directions, gross versus net pages, and scheduled versus accelerated mortgage intent separately. Google controls indexing and ranking. [Google URL Inspection](https://support.google.com/webmasters/answer/9012289?hl=en)

## Priority URLs

- [Credit card payoff calculator](https://clearmoneycalcs.com/debt/credit-card-payoff-calculator)
- [Credit card minimum versus fixed guide](https://clearmoneycalcs.com/guides/credit-card-minimum-vs-fixed-payments)
- [Mortgage payoff calculator](https://clearmoneycalcs.com/mortgage/mortgage-payoff-calculator)
- [Early mortgage payoff guide](https://clearmoneycalcs.com/guides/how-to-pay-off-mortgage-early)
- [U.S. paycheck calculator](https://clearmoneycalcs.com/salary/paycheck-calculator)
- [Texas paycheck calculator](https://clearmoneycalcs.com/salary/paycheck-calculator/texas)
- [Florida paycheck calculator](https://clearmoneycalcs.com/salary/paycheck-calculator/florida)
- [Salary to hourly](https://clearmoneycalcs.com/salary/salary-to-hourly-calculator)
- [Hourly to salary](https://clearmoneycalcs.com/salary/hourly-to-salary-calculator)
- [2027 federal tax brackets and calculator](https://clearmoneycalcs.com/guides/2027-tax-brackets)
