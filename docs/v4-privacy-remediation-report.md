# ClearMoneyCalcs V4 privacy remediation

December 6, 2026. Local production-mode candidate. No deployment, GitHub push, or publisher account change.

## Root cause

V3 kept AdSense independent of the analytics opt-out. On a legacy share link, the advertising script could read the full location and put it in its own request's `url` parameter. The browser's cross-origin referrer policy did not affect that explicit parameter. The same request occurred on an opted-out link. The [V3 validation](ga4-release-validation.md) records the intercepted evidence.

The source review covered the site layout, both Google integrations, the tool ad slots, consent commands, publisher verification, calculator URL state, proxy, and app logging. There is no separate mounted GTM container or app error-reporting SDK in the reviewed source. Next.js obtains the Inter font at build time and serves it locally. No calculator input participates in that build-time request. The Vercel dashboard, production consent account and logging destinations were outside local access.

## Source changes

- The site layout mounts the tracking preference control and leaves GA4 and AdSense loaders inactive. Ad units cannot initialize through environment variables in this release. Existing publisher identification remains available in HTML and through `ads.txt`.
- Production-style responses enforce a first-party Content Security Policy for scripts, connections, images, frames and related resources. Static Next.js bootstrap scripts still use inline execution. Responses use `Referrer-Policy: no-referrer`. These controls apply to V4 documents after loading or refreshing them. A tab still running older HTML is outside that boundary.
- Calculators read and validate legacy values against their own schemas. After restoration, the visible URL keeps supported campaign parameters and ordinary section anchors. Client edits update the current browser history entry. Back, forward and refresh can restore that entry. The browser may retain history state as part of session restore.
- Copy Link puts values in an explicit fragment instead of a request query. The revised home loan example also uses a fragment. The app consumes the share fragment and removes it from the address. Fragments are visible to recipients and to code running in that document. Copying a link remains an intentional disclosure of the chosen values.
- The privacy and reporting copy describes the local state and limits. No calculator formula, canonical route or content expansion was introduced.

## Validation boundary

The first request for an old financial query link still reaches the host with its query. Canonical redirects may carry it in a follow-up request before app processing. Clearing the visible address cannot change either event or remove historical provider records. See the [hosting checklist](hosting-privacy-checklist.md) and [account checklist](manual-account-settings-checklist.md).

The browser acceptance check is [scripts/check-v4-privacy.mjs](../scripts/check-v4-privacy.mjs). See [network evidence](adsense-privacy-validation.md) and [release decisions](production-readiness-v4.md).
