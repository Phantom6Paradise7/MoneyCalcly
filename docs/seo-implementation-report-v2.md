# Research-phase implementation report

**December 6, 2026. Research and the first local implementation pass are complete. Deployment remains on hold.**

## Source audit

- The Next.js App Router uses `lib/tools.ts` for category, tool and state routes; `components/calculators/index.ts` selects tools; calculator and article MDX registries provide content. The dynamic tool route derives its H1, description, canonical, Open Graph, structured data and internal links from those sources. State pages and the article registry feed `app/sitemap.ts`. `app/robots.ts` publishes the canonical sitemap.
- The loan and auto components handle baseline payments and amortization. `lib/formulas/loan.ts` provides periodic payment and schedule functions. Existing mortgage extra payments use the reusable overpayment logic in `lib/formulas/ukMortgageTools.ts`; `lib/formulas/mortgagePayoff.ts` solves a target payoff term. `lib/formulas/debt.ts` handles fixed-payment card payoff, the illustrative minimum, multiple-debt plan, and personal and student loans.
- The mortgage payoff route already includes both payoff modes, a chart, and downloadable schedule in the working tree. The multi-debt route already models balances, individual APRs, minimums and a shared extra budget. Recast appears in explanatory content but is outside the existing payoff model. A U.S. two-offer comparison route and an existing non-mortgage loan payoff route were absent from the local registry. The U.K. remortgage tool has separate rules and search intent.
- The live robots and sitemap endpoints returned HTTP 200. The XML contained 61 URLs, including all eight existing canonical targets in the revised mapping. Six representative payoff, financing and mortgage pages returned HTTP 200 with self-canonicals and H1 elements. The earlier local production audit documented 62 canonical URLs, including the new minimum-payment guide. Live and local evidence describe different versions of the site.

## Validation status

All 11 deliverables were present. The documentation check covered duplicate research keywords, CSV fields, internal documentation links, all 30 shortlist entries, and retention of the 40 original mapping rows.

| Check                          | Result                                                                                                                                                                                                                                                                                                                           |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public keyword research        | 254 candidates, 13 provisional estimate fits, two material KD conflicts and no independent numeric corroboration.                                                                                                                                                                                                                |
| Direct U.S. Google ranks       | Unverified. Google returned an unusual-traffic page. Competitor content was sampled through accessible search discovery and public landing pages.                                                                                                                                                                                |
| Financial acceptance examples  | Independent fixed-rate monthly reference calculations completed for future fixtures. No calculator code changed during research.                                                                                                                                                                                                 |
| Build, lint, browser and tests | Prior GA4 audit recorded a passing production build, lint and 928 tests. The prior enabled-analytics browser run failed privacy. No fresh app build or release-validation claim was made for documentation-only work.                                                                                                            |
| Local SEO and mobile           | Prior local crawl recorded HTTP 200 on 62 canonicals. Research retrieved live robots and sitemap. A new responsive, accessibility and production-candidate crawl remains part of implementation acceptance.                                                                                                                      |
| GA4 privacy                    | Still blocked for enabled analytics. The prior default-off candidate registered zero tag or collector requests, and the prior enabled run attempted 11 page views for seven intended views, with four automatic views carrying synthetic inputs. Account-level validation remains pending. [GA4 privacy runbook](ga4-privacy.md) |

## Scope for approval

The research phase changed documentation and keyword maps. The [calculator opportunity plan](calculator-opportunities.md) proposes one existing-loan route with an auto scenario, reuse of the multi-debt route, a distinct recast tool for later review and deferral of the mortgage offer tool. The [action plan](seo-action-plan.md) and [indexing checklist](google-indexing-checklist-v2.md) govern release review.

## First implementation pass

- Added one local canonical at `/loans/loan-payoff-calculator`, with an `#auto-loan-payoff` guide section on the same URL. The tool compares a fixed-rate loan's remaining schedule with extra principal and models an optional fee separately. The default auto example independently reconciles to 48 versus 37 installments and $707.67 in interest savings on a cent-rounded monthly model.
- Added contextual links from the loans category and the loan, auto purchase, personal loan and mortgage payoff guides. Updated single-card spreadsheet guidance and added a multi-card payment allocation example to the existing debt snowball page.
- The new calculator uses browser state and local CSV downloads. Its financial values stay out of the URL and app-defined analytics. Existing calculator share links retain their current behavior. The GA4 gate remains off by default and still requires stream-level verification before analytics can be enabled in production.
- The available Ahrefs Keywords Explorer endpoint requires paid plan access and API units for project keywords. The free-research evidence and uncertainty labels remain in place. Recast, mortgage offer comparison and a separate auto payoff URL remain outside this first release.
