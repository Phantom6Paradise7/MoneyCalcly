export const SITE_NAME = "ClearMoneyCalcs";

export const SITE_DOMAIN = "clearmoneycalcs.com";

export const SITE_DESCRIPTION =
  "Free, simple calculators for loans, mortgages, salary, savings and debt. No sign-up, no data stored.";

// Make sure this inbox exists (or forwards to you) before launch.
export const CONTACT_EMAIL = `hello@${SITE_DOMAIN}`;

// Falls back to the production domain so a missing env var can never put localhost into
// canonical URLs, the sitemap or OG images. Local dev sets localhost in .env.local.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || `https://${SITE_DOMAIN}`).replace(
  /\/+$/,
  "",
);

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
