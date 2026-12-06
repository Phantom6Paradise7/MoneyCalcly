# V4 production readiness

**Deployment is on hold.** The safest candidate has both integrations off. It passes the local calculator and network checks, with hosting and production account checks still open.

| Configuration                     | Readiness                     | Evidence                                                                                                                                                                                                                                            |
| --------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A. GA4 enabled, AdSense enabled   | **FAIL**                      | Earlier testing verified automatic GA4 page-view URL/referrer exposure and duplicates, and independently verified AdSense reading raw legacy query values. Neither integration has an approved isolation or consent configuration for reactivation. |
| B. GA4 disabled, AdSense enabled  | **FAIL**                      | V3 intercepted ad requests with raw financial share queries in the payload, including with `no_track=1`. V4 pauses ad delivery and does not certify an enabled configuration.                                                                       |
| C. GA4 disabled, AdSense disabled | **UNVERIFIED for production** | Local browser network and calculator tests passed. First-party legacy request queries still reached the host. Production runtime logs, upstream forwarding, drains, retention and actual account consent behavior were not inspected.               |

## Local results

- Production build, repository lint and 974 automated tests passed. The suite includes the previous loan payoff financial regressions and checks that an out-of-range local edit still reaches calculator validation.
- Intercepted Chrome scenarios covered six legacy route types, encoded values, edit and share, history, refresh, consent simulation, opt-out and egress probes. Zero external requests and zero private HTTP referrers were observed. The six legitimate legacy initial requests still carried their query values.
- The sitemap kept 64 canonical URLs, all responding HTTP 200. Robots, canonical URLs, internal links, discoverability and audited structured data passed.
- The crawl's hash-anchor checker flagged the home example's new `#calc=` link, which is a calculator state fragment handled by JavaScript. The browser followed the link and verified the restored value. No missing ordinary HTML anchors were found.
- Local HTML retained the publisher meta tag and `ads.txt` authorization without mounting a Google script. The canonical 308 also supplied the `no-referrer` header. A public DNS lookup still returned one Google verification TXT record.

The [hosting checklist](hosting-privacy-checklist.md) and [manual account checklist](manual-account-settings-checklist.md) document the evidence required before authorization. Stay with configuration C while reviewing those checks. No GitHub push or Vercel deployment was made.
