# ClearMoneyCalcs final release risk assessment

December 6, 2026. This assessment covers the local Next.js release candidate and identifies which production facts still need account-owner evidence.

**Application privacy PASS** for supported links and application-controlled processing. **Hosting privacy UNVERIFIED.** The local pre-Proxy framework check for malformed paths failed to suppress the query. Production remains on hold.

## Local verification

| Test | Result |
| --- | --- |
| Production build and repository-wide lint | **PASS**. Built with the Production target configuration, third-party delivery paused, and the approved public publisher ID. |
| Automated tests | **PASS**. 977 tests across 42 files, including the share URL regressions. |
| Financial regressions | **PASS**. Separate run of 284 tests across 16 formula files. |
| Browser privacy and interaction tests | **PASS**, 20 scenarios. Chrome DevTools intercepted requests before external transport. Six initial legacy document requests carried synthetic input by design. All six sanitized redirects had safe locations, `no-store` and `no-referrer`. There were zero unexpected first-party requests with private input, external requests, private HTTP referrers, or private browser console and error values. |
| Server and application response checks | **PASS** for supported paths. 42 canonical calculator routes and 26 embed routes returned sanitized legacy redirects and then HTTP 200, with no synthetic input in the resulting HTML. Three alias probes, including encoded path segments and mixed case with a trailing slash, removed the query in one hop. The local application server output contained zero synthetic inputs. |
| SEO crawl | **PASS**. All 64 canonical URLs returned HTTP 200 with indexable metadata, unique titles, descriptions and H1s, and matching self-canonicals. The crawl checked 1,708 internal link occurrences with all 64 destinations reachable, zero orphan pages, zero broken ordinary anchors, and 26 valid calculator fragment references. Robots and sitemap returned HTTP 200, sitemap URLs were clean, and embed routes remained `noindex`. Four canonical controls returned matching headings to Googlebot and browser user agents. The structured-data checks found no issues. |
| Publisher and Search Console verification | **PASS** for the published files and DNS presence. The local build served HTTP 200 for `ads.txt` and its entry matched the publisher meta tag. Public homepage, robots, sitemap and `ads.txt` returned HTTP 200. The public sitemap still served 61 URLs, its publisher signals matched, and DNS had one Google verification TXT record. Search Console account ownership was **UNVERIFIED**. |
| Malformed repeated-slash path, before Proxy | **FAIL** on the local Next.js server. The framework's 308 repeated the synthetic query in `Location`. The subsequent application 307 strips it. Vercel’s hosted routing and upstream records remain **UNVERIFIED**. |

The Chrome run covered copied links, five direct fragment fixtures, legacy defaults and re-entry, input edits, Back and Forward, reload, reset, client-side cleanup, guide and homepage presets, browser opt-out before and after navigation, simulated consent grant and denial, and a keyboard and layout check at 320, 390, 768 and 1280 pixels. The production CSP blocked synthetic fetch and beacon, image, script and frame probes.

## Legacy-link compatibility

- New calculator links carry inputs in the `#calc=…` fragment. Browsers omit that fragment from HTTP requests. Copy link preserves supported campaign parameters in the query. Site examples and mortgage guide presets use the same fragment format.
- A recognized calculator, state or embed URL with a legacy input query receives a temporary 307 redirect before rendering. The redirect has a cleaned `Location`, `Cache-Control: private, no-store` and `Referrer-Policy: no-referrer`. Supported campaign parameters and a valid `no_track` preference survive. The fixed `cmc_reenter=1` flag shows a generic, accessible re-entry notice. Clean canonical URLs still serve their normal pages. Ordinary anchors keep working.
- Old links no longer autofill. Users can enter values again and use Copy link to create a replacement. Fragment links still autofill. Edits remain in the current history entry so refresh and Back can restore the draft. The recipient, a service where the link is pasted, or a browser extension can read a complete share link.

## Hosting privacy and production consent

**Hosting privacy remains UNVERIFIED.** The browser sends the initial legacy query to the first receiving infrastructure before Next.js Proxy can sanitize it. The redirect cannot erase that request from provider systems, existing logs, browser records or saved copies. A platform-level host redirect or security layer can process the full URL before the application. No pre-collection query-redaction control has been verified for the actual ingress path. The project owner reports no integrations or project drains. That does not establish coverage for native platform, security or upstream systems. Vercel documents query strings in the drain schema, one hour of Hobby Runtime Logs, and a separate 12-hour Hobby Observability retention window. These figures describe documented surfaces. The retention and access policies of internal upstream records remain unverified. [Log drain schema](https://vercel.com/docs/drains/reference/logs) · [Runtime Logs](https://vercel.com/docs/logs/runtime) · [Observability retention](https://vercel.com/docs/observability/observability-plus)

The local Next.js router normalized a malformed path containing repeated slashes with a 308 before executing Proxy. That 308 retained the synthetic query in its `Location`. A browser following it can submit the query again to the same origin before the cleaned 307. Supported share links never generate a repeated-slash path. If the release requires coverage for malformed legacy links, verify a first-ingress rule that rejects them without reflecting the query, and verify logging before that rule independently. The tested local framework behavior does not establish Vercel's behavior for that path.

**Production consent is UNVERIFIED.** The local candidate pauses GA4 and AdSense in source code, keeps the browser opt-out operational, and enforces a production policy that blocks the tested third-party transports. Browser consent fixtures model grant and denial. Account-level GA4, CMP and AdSense configuration still requires owner evidence. Keep both tags paused during launch and require separate authorization before enabling either.

**Plan eligibility is a separate release condition.** Vercel Hobby is restricted to personal, non-commercial use. Vercel specifically includes advertising such as Google AdSense in its commercial-use examples. For the intended commercial and eventually ad-supported use, select a commercial-eligible Vercel plan or another eligible host before launch. A genuinely personal, non-commercial release can use Hobby if it meets the provider's terms. Pausing ads does not establish eligibility for a commercial release. No plan was changed. [Vercel Fair Use Guidelines](https://vercel.com/docs/limits/fair-use-guidelines#commercial-usage)

## Release decision

Keep the release on hold. Deployment can be appropriate after the owner confirms eligible hosting, verifies the approved configuration, accepts residual initial-request and retention risk, and explicitly authorizes the deployment. If the owner's privacy requirement is zero retention of legacy queries anywhere in the request path, keep the release blocked without verified pre-collection controls. A hosting plan change alone will not resolve that risk. Use the [final deployment checklist](final-deployment-checklist.md) to collect evidence.

## Modified files

| Area | Files |
| --- | --- |
| Legacy query filtering and browser share restoration | `proxy.ts`, `lib/calculator-sharing.ts`, `components/calculators/useUrlState.ts`, `components/calculators/CalculatorShell.tsx` |
| Share instructions and production configuration guidance | `components/calculators/CalculatorActions.tsx`, `app/(site)/privacy-policy/page.tsx`, `.env.example` |
| Fragment presets | `components/guides/UsMortgageTables.tsx`, `components/guides/UkMortgageSizeTable.tsx`, `content/guides/mortgage-calculator.mdx`, `content/guides/mortgage-calculator-uk.mdx`, `mdx-components.tsx` |
| Regression coverage and release documents | `lib/calculator-sharing.test.ts`, `scripts/check-v4-privacy.mjs`, `docs/final-release-risk-assessment.md`, `docs/final-deployment-checklist.md` |
