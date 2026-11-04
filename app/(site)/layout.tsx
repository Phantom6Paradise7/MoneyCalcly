import type { Metadata } from "next";
import Script from "next/script";
import { Analytics } from "@/components/analytics/Analytics";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { ADSENSE_CLIENT } from "@/lib/ads";
import { GA_ID } from "@/lib/analytics";

// Site chrome, ads and analytics. Lives in a route group so /embed widgets (which run inside
// other people's pages) get none of it.
export const metadata: Metadata = {
  // Lets AdSense verify site ownership during review. The ad script itself loads with
  // lazyOnload (see below) so it never competes with the page for first paint.
  other: {
    ...(ADSENSE_CLIENT && { "google-adsense-account": ADSENSE_CLIENT }),
    // Pinterest site ownership verification (public by design).
    "p:domain_verify": "2f1dd075ee0192853d29bbf97d468488",
  },
};

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteChrome>{children}</SiteChrome>
      {ADSENSE_CLIENT && (
        <Script
          id="adsense"
          async
          strategy="lazyOnload"
          crossOrigin="anonymous"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
        />
      )}
      {/* Renders even without GA_ID so ?no_track and the "Tracking off" badge work everywhere. */}
      <Analytics gaId={GA_ID} />
    </>
  );
}
