import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/layout/ContentPage";
import { pageOpenGraph, SITE_NAME } from "@/lib/site";
import { UPDATES } from "@/lib/updates";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Site Updates",
  description: `What's new on ${SITE_NAME}: new calculators, updated tax figures and new guides, with the date each change went live.`,
  alternates: { canonical: "/updates" },
  openGraph: pageOpenGraph("/updates", { defaultImage: true }),
};

export default function UpdatesPage() {
  return (
    <ContentPage
      title="Site Updates"
      path="/updates"
      description="New calculators, updated figures and new guides, newest first."
      showUpdated
    >
      <p>
        We keep this log so you can see when a calculator, its data or a guide changed. Tax rules,
        limits and rates are checked against official sources, and each calculator page shows the
        date it was last reviewed. Spotted something out of date?{" "}
        <Link href="/contact">Let us know</Link>.
      </p>
      {UPDATES.map((u) => (
        <section key={u.date + u.title}>
          <h2>{u.title}</h2>
          <p>
            <time dateTime={u.date}>{formatDate(u.date)}</time>. {u.summary}
          </p>
          {u.links && (
            <ul>
              {u.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </ContentPage>
  );
}
