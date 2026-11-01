import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Off on purpose: with it on, the first request to an unknown /[category] or /[category]/[tool]
  // streams the fallback shell with HTTP 200 before notFound() runs (a soft 404 for SEO).
  partialPrefetching: false,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
