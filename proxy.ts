import { type NextRequest, NextResponse } from "next/server";
import { calculatorQuery } from "@/lib/calculator-sharing";
import { canonicalPath } from "@/lib/normalizePath";
import { SITE_DOMAIN } from "@/lib/site";
import { getTool, getToolInCategory, STATE_PAGE_TOOLS } from "@/lib/tools";

/** A request for a file (/icon.png, /<key>.txt…): its last segment has an extension. */
const FILE = /\.[A-Za-z0-9]+$/;

function isCalculatorPath(pathname: string): boolean {
  const [, category, slug, state, ...rest] = pathname.split("/");
  if (!slug || rest.length) return false;
  if (category === "embed") return !state && Boolean(getTool(slug));
  if (!getToolInCategory(category, slug)) return false;
  return !state || Boolean(STATE_PAGE_TOOLS[slug]?.some((entry) => entry.slug === state));
}

function decodedCalculatorPath(pathname: string): string | null {
  if (!pathname.includes("%")) return null;
  try {
    const segments = pathname
      .split("/")
      .map((segment) => decodeURIComponent(segment).toLowerCase());
    if (segments.some((segment) => segment.includes("/"))) return null;
    const decoded = segments.join("/");
    return isCalculatorPath(decoded) ? decoded : null;
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  // A plain URL: NextURL remembers the trailing slash and would add it back when formatting.
  const url = new URL(request.url);
  const { pathname } = url;
  const normalized = FILE.test(pathname.replace(/\/+$/, "")) ? null : canonicalPath(pathname);
  const target = decodedCalculatorPath(normalized ?? pathname) ?? normalized;
  const www = request.headers.get("host")?.toLowerCase() === `www.${SITE_DOMAIN}`;
  const destination = www ? new URL(`https://${SITE_DOMAIN}`) : new URL(url);
  destination.pathname = target ?? pathname;
  destination.search = url.search;
  if (url.search && isCalculatorPath(destination.pathname)) {
    const { kept, discarded } = calculatorQuery(
      url.searchParams,
      request.headers.get("rsc") === "1",
    );
    if (discarded) {
      // The hosting layer has already received the original URL. Keep it out of the redirect.
      destination.search = kept.toString();
      return NextResponse.redirect(destination, {
        status: 307,
        headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
      });
    }
  }
  return target || www ? NextResponse.redirect(destination, 308) : NextResponse.next();
}

export const config = {
  // Calculator routes also pass through Proxy so legacy queries can be removed before rendering.
  matcher: [
    { source: "/:path*", has: [{ type: "host", value: "www\\.clearmoneycalcs\\.com" }] },
    "/((?!_next/|api/).*[A-Z].*)",
    "/((?!_next/|api/).*/)",
    "/((?!_next/|api/).*%.*)",
    "/:category(loans|debt|mortgage|salary|savings|embed)/:tool/:state?",
  ],
};
