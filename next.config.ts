import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Off on purpose: with it on, the first request to an unknown /[category] or /[category]/[tool]
  // streams the fallback shell with HTTP 200 before notFound() runs (a soft 404 for SEO).
  partialPrefetching: false,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // proxy.ts handles trailing slashes together with lowercasing, so /Loans/ reaches /loans in one
  // 308 redirect instead of two.
  skipTrailingSlashRedirect: true,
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
