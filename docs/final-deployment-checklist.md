# ClearMoneyCalcs final deployment checklist

Prepared December 6, 2026. Keep the release on hold until the owner confirms plan eligibility, accepts the documented legacy-link risks, and explicitly authorizes the exact revision and deployment target. See the [final release risk assessment](final-release-risk-assessment.md).

## Before authorization

- [ ] Verify the hosting plan under **Vercel → team Settings → Billing → Plan**. Hobby is for personal, non-commercial use. For the intended commercial and advertising-supported site, record a commercial-eligible plan or host. A paid plan does not establish query redaction or upstream retention. Keep ads paused on the initial release. [Vercel Fair Use Guidelines](https://vercel.com/docs/limits/fair-use-guidelines#commercial-usage)
- [ ] Review **Vercel → project → Settings → Environment Variables**, including team-shared variables linked to the Production target. Record variable names and expected states with values redacted as needed.

  | Production setting                                                          | Expected                                                                                       |
  | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
  | `NEXT_PUBLIC_SITE_URL`                                                      | `https://clearmoneycalcs.com`                                                                  |
  | `GA4_VERIFIED_STREAM_ID`, `NEXT_PUBLIC_GA_ID`                               | Unset                                                                                          |
  | `NEXT_PUBLIC_ADSENSE_CLIENT`                                                | Retain the approved publisher ID for the verification meta tag and `/ads.txt`                  |
  | `NEXT_PUBLIC_ADSENSE_SLOT_TOOL_TOP`, `NEXT_PUBLIC_ADSENSE_SLOT_TOOL_BOTTOM` | Unset or blank                                                                                 |
  | Build and runtime                                                           | Standard Next.js production build. Preserve production CSP and `Referrer-Policy: no-referrer`. |

- [ ] Review project and team integrations, Vercel Web Analytics, Speed Insights, routing and the production branch. Expect no added tracking, error forwarding, or telemetry injectors. Check the Git integration and the inflation workflow for any path that can trigger an earlier deployment. Record the exact approved source revision and build configuration.
- [ ] Confirm the exact source revision has passed the production build, repository lint, automated tests, financial regression tests, synthetic Chrome privacy checks, and a complete 64-URL crawl. Retain the local test evidence.
- [ ] Review **Vercel → project → Logs** and **Observability**, team **Settings → Drains**, integration-managed destinations, and the actual DNS/CDN/WAF/proxy path. Confirm the owner-reported absence of external integrations and drains. Record which request classes can be inspected, any redaction applied before persistence, retention and access limits. Keep unknown upstream coverage explicitly marked **UNVERIFIED**. Follow the [manual Vercel verification](vercel-manual-verification.md) for evidence fields, using only synthetic requests against an authorized candidate.
- [ ] Check **GA4 → Admin → Consent settings** and the matching stream, any Tag Manager or CMP publication, and **AdSense → Ads** and **Privacy & messaging**. Capture dated evidence of the account settings. The deployment candidate must produce zero analytics, advertising, or tracking-related consent requests with either consent choice. Preserve the existing browser opt-out behavior. Leave delivery paused until a separate approval and production consent validation.
- [ ] Check **Search Console → Domain property `clearmoneycalcs.com` → Settings → Ownership verification**. Confirm verified ownership and retain the matching DNS TXT record. Preserve the publisher ID in `ads.txt` and the verification meta tag. Public records and files establish technical presence. Account ownership requires account evidence.
- [ ] Record owner acceptance that an initial legacy query can reach Vercel and upstream infrastructure, that current records may be retained for an unverified period, and that legacy links require manual re-entry. If the owner requires proof that no old query can be retained, keep the release on hold while any initial ingress or retention remains unverified.
- [ ] Obtain explicit authorization to push or deploy. Keep this separate from approval of the code or acceptance of residual privacy risk.

## After explicit deployment authorization

- [ ] On the approved candidate, run `npm run build`, `npm run lint`, `npm test`, and `npm exec -- vitest run lib/formulas`. Start the production build locally and run `node scripts/check-v4-privacy.mjs http://localhost:3036`. Record the exit codes, test counts, and browser evidence.
- [ ] With synthetic data, check copied and preset links, direct and client-side legacy links, the re-entry notice, redirect `Location`, no-store, and zero private HTTP referrers or telemetry. Include the www alias and a repeated-slash URL. A framework or platform redirect can run before the application, exposing its query to an additional same-origin request. Record the hosted response chain and any raw query exposure.
- [ ] Crawl all 64 canonical routes with redirects disabled. Expect one self-canonical, one title, one description, and one H1 per route, plus HTTP 200 and crawlable internal links. Verify `robots.txt`, `sitemap.xml`, and `ads.txt` return HTTP 200. Verify sitemap entries omit query strings and fragments. Check representative Googlebot fetches and confirm widget routes carry `noindex`.
- [ ] If an approved hosted candidate injects tracking or returns raw originals in redirects or response diagnostics, hold promotion. Any rollback must retain these privacy controls because earlier releases may still accept query inputs or deliver tags.
- [ ] Once production serves the approved build, resubmit the canonical sitemap in Search Console if needed and use URL Inspection on representative canonical calculator pages. Keep share and re-entry variants out of submissions.
