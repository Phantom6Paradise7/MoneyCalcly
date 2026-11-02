import type { Metadata } from "next";
import { NotFoundContent } from "@/components/layout/NotFoundContent";
import { SiteChrome } from "@/components/layout/SiteChrome";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

// URLs outside the (site) group (e.g. unknown /embed widgets) render in the bare root layout,
// so this one brings the header and footer itself.
export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundContent />
    </SiteChrome>
  );
}
