# Manual settings for any future release

Keep both GA4 and AdSense disabled for the V4 candidate. Use the following checks only with the appropriate property or project owner. Nothing in this document authorizes account changes or deployment.

## For the first release with both integrations off

1. In Vercel, compare production environment settings and integrations with the candidate. Leave `GA4_VERIFIED_STREAM_ID` unset. Confirm the application does not mount analytics or ad delivery even if publisher verification variables are present.
2. Audit runtime logs, Vercel Drains and any upstream CDN or external logging sink on an isolated authorized hostname. Test a synthetic legacy query URL and a fragment link as described in the [hosting checklist](hosting-privacy-checklist.md).
3. Confirm Search Console domain ownership and retain publisher verification. Compare the candidate's robots and sitemap. Document explicit release authorization after all open checks are satisfied.

## Before considering GA4

1. Follow the [GA4 runbook](ga4-privacy.md) for the exact web stream. Disable automatic history page views and form and search events, and verify complete URL-query redaction support.
2. Audit tag destinations and duplicates. Verify consent permission and clock order with an account owner. Test consent acceptance, denial and withdrawal, and opt-out across navigation and reload.
3. Require intercepted browser evidence for automatic and custom events and exact page-view counts. Continue withholding the verified stream ID until all checks pass. V4 has disconnected the GA4 loader and its production CSP blocks it, so any later approved activation requires a corresponding source and release-policy review.

## Before considering AdSense

1. Review Auto ads, the publisher's site settings, and consent messages. Page exclusions cannot match arbitrary query parameters or fragments, so a query-only exclusion does not isolate private data.
2. Verify that advertising code cannot access private calculator documents or state, including previously loaded scripts and legacy deep links. Test the exact proposed deployment and consent behavior with synthetic inputs. Treat publisher identity verification separately from loading ads. [AdSense page exclusions](https://support.google.com/adsense/answer/9262311), [AdSense CMP documentation](https://support.google.com/adsense/answer/7670013).
3. Restore a reviewed script and resource policy only after passing the network test for that configuration and receiving explicit activation authorization. The legacy V3 ad leak failed even on a link with the analytics opt-out flag.
