# ClearMoneyCalcs hosting cost comparison

Official terms and USD list prices checked December 6, 2026. The scenarios below are illustrations. Search Console impressions measure search visibility and cannot establish Worker invocations, traffic peaks, or CPU use.

## Commercial use

**Cloudflare Workers Free is eligible in principle for this ad-supported calculator design.** The public Self-Serve Subscription Agreement and Developer Platform terms contain no general personal-use-only rule or display advertising ban for Workers Free. Free Services do expressly restrict processing or collecting personal or business credit card information. The calculators accept numeric assumptions such as balance, APR, and payment, and compute in the browser. They have no card-number, CVV, expiration, or payment collection fields. Keep actual payment-card details out of inputs, free-text labels, logs, and legacy links. If the owner cannot confirm the site's use stays within this restriction, verify the proposed use with Cloudflare before relying on Free. Cloudflare's `workers.dev` guidance is for personal or hobby workloads. Use the existing custom domain for a commercial production candidate. [Self-Serve Subscription Agreement](https://www.cloudflare.com/terms/) · [Developer Platform terms](https://www.cloudflare.com/service-specific-terms-developer-platform/) · [Workers routing guidance](https://developers.cloudflare.com/workers/configuration/routing/)

**Vercel Pro covers commercial use.** Vercel Hobby expressly limits use to personal, non-commercial projects and lists advertising such as AdSense as commercial. The Cloudflare Workers plan and the Cloudflare DNS/CDN zone plan are separate products. The Workers Paid subscription does not buy the Business zone features required for partial DNS setup. [Vercel Fair Use Guidelines](https://vercel.com/docs/limits/fair-use-guidelines#commercial-usage) · [Cloudflare partial DNS setup](https://developers.cloudflare.com/dns/zone-setups/partial-setup/)

## Runtime and build limits

| Item | Cloudflare Workers Free | Cloudflare Workers Paid | Vercel Pro |
| --- | --- | --- | --- |
| Base price | $0 | $5/month minimum per account | $20/month base platform fee with one deploying seat and $20 of monthly usage credit. Additional paid seats and overages can raise the total. |
| Request allowance | 100,000 Worker requests/day, account-wide, reset at 00:00 UTC | 10 million/month included, then $0.30 per additional million | 10 million Edge Requests/month and 1 TB Fast Data Transfer/month included. Function invocations, active CPU and memory are separately metered under Fluid compute, with eligible charges drawing on credit. |
| Runtime CPU | 10 ms CPU per HTTP invocation | 30 million CPU-ms/month included, then $0.02 per additional million. Per-invocation default 30 seconds, configurable up to 5 minutes of CPU. | Active CPU billed by region. Node.js function wall-clock duration is a separate metric, commonly 300 s by default and configurable up to 800 s on Pro with Fluid compute. |
| Memory and bundle | 128 MB runtime memory, 64 MiB uncompressed Worker bundle, 1 s startup | Same | Up to 4 GB function memory and 250 MB compressed Node function bundle. |
| Assets and bandwidth | 20,000 static files/version, 25 MiB/file. Direct asset delivery without a Worker invocation is free. | 100,000 static files/version, 25 MiB/file. Same direct delivery rules. Workers pricing lists no additional egress or throughput charge. | Pro infrastructure and transfer allowances apply. |
| Hosted builds | 3,000 minutes/month, one concurrent build, 20 min timeout, 2 vCPU, 8 GB RAM, 20 GB disk | 6,000 minutes/month, then $0.005/min, six concurrent builds, 20 min timeout, 4 vCPU, 8 GB RAM, 20 GB disk | Native Next.js build, 45 min per build under published limits. |
| Operational tradeoff | Hard daily and per-request limits. A low-traffic site can still fail on a single heavy rendering path. | CPU and request headroom with the same adapter, startup, memory and bundle limits. | Lowest migration effort and retention of the current DNS arrangement if desired. The legacy query still reaches ingress. |

[Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [Workers Builds limits](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/) · [Vercel Pro](https://vercel.com/docs/plans/pro-plan) · [Vercel Functions limits](https://vercel.com/docs/functions/limitations) · [Vercel platform limits](https://vercel.com/docs/limits)

Count HTML, framework navigation, redirects, bots, and any static paths routed through the Worker in the workload forecast. Direct asset delivery can avoid Worker invocations. Cloudflare documents different charging when Workers Caching serves a request in front of the Worker. The Free quota is daily, so a monthly average cannot establish capacity. [Workers pricing notes](https://developers.cloudflare.com/workers/platform/pricing/)

## Example monthly spend

| Illustrative workload | Workers Free | Workers Paid compute and requests | Vercel Pro |
| --- | --- | --- | --- |
| 500,000 Worker invocations, 20,000 on busiest day, average 6 ms CPU | $0 if every required path stays within the 10 ms CPU limit and the shared account quota | $5. The workload uses 3 million CPU-ms, within the included allocation. | $20 base if all billable usage fits the included allocations and credit. |
| 12 million Worker invocations, average 8 ms CPU | Exceeds Free's daily allowance for this monthly volume | $6.92. $5 base, $0.60 for 2 million extra requests, and $1.32 for 66 million extra CPU-ms. | $20 base plus applicable overages. A bill estimate needs Edge requests, bytes transferred, region, CPU, memory and invocation data. |

Cloudflare Observability has used ingestion and storage billing since December 1, 2026. Free includes 0.5 GB/day and seven days of retention for the included datasets. Paid includes 50 GB of ingestion and 10 GB-month of storage per billing cycle, then $0.25/GB ingested and $0.10/GB-month stored. Log Explorer datasets and export destinations have independent rules. Keep request-level logging disabled for this project. R2 or Images may have separate billing if the validated design needs them. These estimates exclude taxes, domain registration, and optional services. [Cloudflare Observability pricing](https://developers.cloudflare.com/observability/pricing/) · [R2 pricing](https://developers.cloudflare.com/r2/pricing/) · [Cloudflare Images pricing](https://developers.cloudflare.com/images/pricing/)
