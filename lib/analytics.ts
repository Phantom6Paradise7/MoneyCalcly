// Google Analytics 4 configuration.

/** The site's GA4 measurement ID is public by design. */
export const DEFAULT_GA_ID = "G-723RPSNM9P";

/**
 * Load GA only after the exact stream has passed the privacy checks in docs/ga4-privacy.md.
 * The default measurement ID remains production-only.
 */
export function resolveGaId(env: {
  NEXT_PUBLIC_GA_ID?: string;
  VERCEL_ENV?: string;
  GA4_VERIFIED_STREAM_ID?: string;
}): string | undefined {
  const explicit = env.NEXT_PUBLIC_GA_ID?.trim();
  const id = explicit || (env.VERCEL_ENV === "production" ? DEFAULT_GA_ID : undefined);
  return id && /^G-[A-Z0-9]+$/.test(id) && id === env.GA4_VERIFIED_STREAM_ID?.trim()
    ? id
    : undefined;
}

export const GA_ID = resolveGaId({
  NEXT_PUBLIC_GA_ID: process.env.NEXT_PUBLIC_GA_ID,
  VERCEL_ENV: process.env.VERCEL_ENV,
  GA4_VERIFIED_STREAM_ID: process.env.GA4_VERIFIED_STREAM_ID,
});
