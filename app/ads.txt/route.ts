import { ADSENSE_CLIENT, adsTxt } from "@/lib/ads";

// /ads.txt is generated from NEXT_PUBLIC_ADSENSE_CLIENT at build time, so it can never drift
// from the publisher ID the site actually uses. Redeploy after changing the env var.
export function GET() {
  return new Response(adsTxt(ADSENSE_CLIENT), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
