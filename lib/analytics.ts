// Google Analytics 4 configuration.

/** The site's GA4 measurement ID. Public by design: it appears in every page's HTML. */
export const DEFAULT_GA_ID = "G-723RPSNM9P";

/**
 * Which GA4 ID to load, if any. NEXT_PUBLIC_GA_ID always wins (set it to override or test).
 * Otherwise the default ID loads only in Vercel production builds, so local dev, `next start`
 * and preview deploys don't add your own visits to the reports.
 */
export function resolveGaId(env: {
  NEXT_PUBLIC_GA_ID?: string;
  VERCEL_ENV?: string;
}): string | undefined {
  const explicit = env.NEXT_PUBLIC_GA_ID?.trim();
  if (explicit) return explicit;
  return env.VERCEL_ENV === "production" ? DEFAULT_GA_ID : undefined;
}

export const GA_ID = resolveGaId({
  NEXT_PUBLIC_GA_ID: process.env.NEXT_PUBLIC_GA_ID,
  VERCEL_ENV: process.env.VERCEL_ENV,
});
