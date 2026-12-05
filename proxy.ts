import { type NextRequest, NextResponse } from "next/server";
import { canonicalPath } from "@/lib/normalizePath";
import { SITE_DOMAIN } from "@/lib/site";

/** A request for a file (/icon.png, /<key>.txt…): its last segment has an extension. */
const FILE = /\.[A-Za-z0-9]+$/;

// Canonical page URLs are lowercase with no trailing slash. Anything else (/Loans/Loan-Calculator,
// /loans/, /Loans/) gets one permanent 308 redirect to the canonical form, query string kept.
// next.config.ts sets skipTrailingSlashRedirect so both fixes happen in this single hop.
// The www alias redirects to the apex in the same hop, including for files.
export function proxy(request: NextRequest) {
  // A plain URL: NextURL remembers the trailing slash and would add it back when formatting.
  const url = new URL(request.url);
  const { pathname } = url;
  const target = FILE.test(pathname.replace(/\/+$/, "")) ? null : canonicalPath(pathname);
  if (request.headers.get("host")?.toLowerCase() === `www.${SITE_DOMAIN}`) {
    const canonical = new URL(`https://${SITE_DOMAIN}`);
    canonical.pathname = target ?? pathname;
    canonical.search = url.search;
    return NextResponse.redirect(canonical, 308);
  }
  if (!target) return NextResponse.next();
  url.pathname = target;
  return NextResponse.redirect(url, 308);
}

export const config = {
  // Only paths that need a redirect run the proxy, so normal requests are served straight from the
  // static cache: paths with a capital letter, or ending in a slash (outside /_next and /api).
  // Matcher sources are path patterns, where a backslash-escaped dot doesn't survive, so the
  // file-extension check lives in the function instead.
  matcher: [
    { source: "/:path*", has: [{ type: "host", value: "www\\.clearmoneycalcs\\.com" }] },
    "/((?!_next/|api/).*[A-Z].*)",
    "/((?!_next/|api/).*/)",
  ],
};
