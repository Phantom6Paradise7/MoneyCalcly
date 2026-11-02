import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { pageOpenGraph, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { BRAND_COLOR } from "./manifest";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `Free Money Calculators | ${SITE_NAME}`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: pageOpenGraph("/", { defaultImage: true }),
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: BRAND_COLOR,
};

// Bare document shell shared by the site (app/(site)/layout.tsx adds the header, footer, ads and
// analytics) and the chrome-free /embed widgets.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
