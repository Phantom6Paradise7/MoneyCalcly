# Content and SEO audit

The app uses the Next.js App Router. The tool registry in `lib/tools.ts` feeds the calculator pages, metadata, navigation, related tools, and sitemap. Tool, state, and category long-form copy lives in MDX. The article registry and article template supply canonical URLs, Article and BreadcrumbList markup, the site owner byline, and related calculator links. The changes preserve the calculator-first layout and existing international routes.

| Cluster             | Existing intent and overlap                                                                                                                                                             | Decision                                                                                                                                                                   |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Credit card debt    | Existing payoff calculator answers fixed budget, target and repayment schedule. Debt snowball covers multiple balances.                                                                 | Keep payoff amounts in one calculator. Give the distinct minimum-versus-fixed statement decision one guide. Link the two and the multi-debt tool.                          |
| Mortgage            | Mortgage calculator estimates the scheduled payment. Payoff calculator simulates earlier repayment. Early payoff article explains how.                                                  | Keep $100, $200, and $500 inside the payoff tool. Add the 30-to-15-year example to the existing guide. Discuss annual budget and payment timing inside the payoff content. |
| Salary and paycheck | Salary and hourly conversion tools calculate gross pay. The U.S. paycheck hub estimates withholding and state pages cover local rules. An existing guide explains $25/hour after taxes. | Add examples on the matching existing routes. Do not create repeating wage or state pages. Keep 2027 withholding terms on hold.                                            |
| Federal income tax  | Existing 2027 brackets article and 2026 paycheck calculator serve different questions.                                                                                                  | Add the federal-only tax estimator to the 2027 article. Keep payroll separate and date-labeled. Avoid a second standard-deduction article.                                 |

## Proposed guide decisions

1. **Paying off $5,000 and $10,000 of credit card debt** went into one reusable payoff table, with 12- and 24-month targets and clear assumptions.
2. **Minimum payment versus fixed payment** became a standalone guide about interpreting the statement and choosing an amount. The existing calculator provides the interactive comparison.
3. **Saving money with $200 extra** shares a mortgage comparison table with $100 and $500.
4. **Paying off a 30-year mortgage in 15 years** is a worked subsection on the original early-payoff guide.
5. **Biweekly versus monthly mortgage payments** is explained on the payoff calculator. The monthly model neither reproduces actual half-payment posting nor promises identical interest.
6. **$25 an hour in Texas** has a direct answer on the existing $25/hour guide with a state-tool link.
7. **2027 standard deduction by filing status** stays on the existing 2027 brackets page and appears in the opening.

Use the [40-query map](keyword-url-mapping.csv) and compare it with the Search Console Performance report when page-and-query data is available. Check whether gross and net pay routes appear for the same broad queries and whether the mortgage payment page appears for early payoff searches. The content overlap review alone cannot confirm keyword cannibalization.
