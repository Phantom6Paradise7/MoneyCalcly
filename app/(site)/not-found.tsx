import type { Metadata } from "next";
import { NotFoundContent } from "@/components/layout/NotFoundContent";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

// Unknown categories and tools: rendered inside the site layout, which has the header and footer.
export default function NotFound() {
  return <NotFoundContent />;
}
