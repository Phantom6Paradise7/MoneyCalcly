import type { Metadata } from "next";
import { Suspense } from "react";
import { Analytics } from "@/components/analytics/Analytics";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { ADSENSE_CLIENT } from "@/lib/ads";

// Site chrome and the persisted tracking choice. Third-party execution is paused in V4.
export const metadata: Metadata = {
  // Publisher verification is independent of advertising delivery.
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
      <Suspense fallback={null}>
        <Analytics />
      </Suspense>
    </>
  );
}
