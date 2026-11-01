export const SITE_NAME = "MoneyCalcly";

export const SITE_DESCRIPTION =
  "Free, simple calculators for loans, mortgages, salary, savings and debt. No sign-up, no data stored.";

// TODO: replace with a real inbox on your domain before launch.
export const CONTACT_EMAIL = "hello@moneycalcly.com";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
  /\/+$/,
  "",
);

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
