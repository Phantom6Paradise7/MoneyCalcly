import type { NextConfig } from "next";
import createMDX from "@next/mdx";

// Static App Router pages use inline bootstrap scripts. Same-origin resources remain available
// while this release blocks third-party scripts, pixels, frames and collection requests.
const firstPartyPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Off on purpose: with it on, the first request to an unknown /[category] or /[category]/[tool]
  // streams the fallback shell with HTTP 200 before notFound() runs (a soft 404 for SEO).
  partialPrefetching: false,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // proxy.ts handles trailing slashes together with lowercasing, so /Loans/ reaches /loans in one
  // 308 redirect instead of two.
  skipTrailingSlashRedirect: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          ...(process.env.NODE_ENV === "production"
            ? [{ key: "Content-Security-Policy", value: firstPartyPolicy }]
            : []),
        ],
      },
    ];
  },
  // Footer copyright year, fixed per build so every page stays fully static (no revalidate).
  env: { BUILD_YEAR: String(new Date().getFullYear()) },
  experimental: { agentUpgrade: "security" },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Turbopack needs plugin names as strings. remark-gfm adds tables to the guides.
const withMDX = createMDX({
  options: { remarkPlugins: ["remark-gfm", "remark-frontmatter"] },
});

export default withMDX(nextConfig);
