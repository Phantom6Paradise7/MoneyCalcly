/**
 * Canonical form of a URL path: lowercase, no trailing slash (except "/"). Percent-escapes like
 * %C3%A9 are left as they are, since their case doesn't change the URL's meaning.
 * Returns null when the path is already canonical.
 */
export function canonicalPath(pathname: string): string | null {
  const lower = pathname.replace(/%[0-9A-Fa-f]{2}|[^%]+/g, (part) =>
    part.startsWith("%") ? part : part.toLowerCase(),
  );
  const trimmed = lower.length > 1 ? lower.replace(/\/+$/, "") || "/" : lower;
  return trimmed === pathname ? null : trimmed;
}
