export const SITE_NAME = "ClearMoney Calcs";

export const SITE_DOMAIN = "clearmoneycalcs.com";

export const SITE_DESCRIPTION =
  "Free calculators for loans, mortgages, salary, savings and debt, with worked examples and explanations of how your results are calculated.";

/** Who runs the site, shown on the About page (AdSense reviewers look for this). */
export const SITE_OWNER = { name: "Sourav", role: "a web developer", location: "Bangladesh" };

// Make sure this inbox exists (or forwards to you) before launch.
export const CONTACT_EMAIL = `hello@${SITE_DOMAIN}`;

/**
 * Canonical origin, no trailing slash. The single source for canonical URLs, metadataBase,
 * Open Graph, JSON-LD, sitemap and robots. An unset or empty env var falls back to production.
 */
const envSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
// `||` rather than `??` so an empty value (NEXT_PUBLIC_SITE_URL=) also falls back.
export const SITE_URL = envSiteUrl || `https://${SITE_DOMAIN}`;

// A production deploy must never advertise localhost: fail the build instead of shipping it.
if (process.env.VERCEL_ENV === "production" && /localhost|127\.0\.0\.1/.test(SITE_URL)) {
  throw new Error(
    `NEXT_PUBLIC_SITE_URL is "${SITE_URL}" in a production build. Set it to https://${SITE_DOMAIN} in Vercel.`,
  );
}

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}: free money calculators`,
};

/**
 * Open Graph for a page: always sets og:url, site name and locale. A page's own `openGraph`
 * replaces its parent's, so pages without their own opengraph-image file pass defaultImage
 * to keep the site-wide card.
 */
export function pageOpenGraph(
  path: string,
  {
    title,
    description,
    defaultImage = false,
  }: { title?: string; description?: string; defaultImage?: boolean } = {},
) {
  return {
    type: "website" as const,
    siteName: SITE_NAME,
    locale: "en_US",
    url: path,
    ...(title && { title }),
    ...(description && { description }),
    ...(defaultImage && { images: [DEFAULT_OG_IMAGE] }),
  };
}

/**
 * Info pages and the ISO date their content last changed. The single source for the
 * "Last updated" line on the page and the sitemap lastmod: edit the date when the text changes.
 */
export const STATIC_PAGES = {
  "/about": "2026-11-17",
  "/contact": "2026-11-17",
  "/privacy-policy": "2026-12-05",
  "/terms": "2026-11-01",
  "/updates": "2026-11-17",
} as const;

export type StaticPagePath = keyof typeof STATIC_PAGES;

/**
 * IndexNow key (indexnow.org). Served as public/<key>.txt, i.e. https://clearmoneycalcs.com/<key>.txt;
 * scripts/indexnow.mjs submits changed URLs with it. Changing it means renaming that file too.
 * public/8aefacc67d5b4da6bf1cf5bbaccb9215.txt is a second key generated in Bing Webmaster Tools;
 * it is only served so Bing can verify it. The script keeps using INDEXNOW_KEY.
 */
export const INDEXNOW_KEY = "f556dfd9f32637bd6b408f0284cf0e8b";

/** Metadata for a URL that 404s via notFound(), so the tab shows a real title. */
export const NOT_FOUND_METADATA = { title: "Page not found", robots: { index: false } } as const;
