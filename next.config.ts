import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Off on purpose: with it on, the first request to an unknown /[category] or /[category]/[tool]
  // streams the fallback shell with HTTP 200 before notFound() runs (a soft 404 for SEO).
  partialPrefetching: false,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // Footer copyright year, fixed per build so every page stays fully static (no revalidate).
  env: { BUILD_YEAR: String(new Date().getFullYear()) },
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
  options: { remarkPlugins: ["remark-gfm"] },
});

export default withMDX(nextConfig);
