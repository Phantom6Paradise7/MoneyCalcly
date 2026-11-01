import type { Metadata } from "next";
import Link from "next/link";
import { ToolCard } from "@/components/layout/ToolCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import { categoryPath, getActiveCategories, getToolsByCategory } from "@/lib/tools";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: absoluteUrl("/"),
          description: SITE_DESCRIPTION,
        }}
      />
      <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
        Free money calculators you can trust
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-zinc-600">
        Work out loan payments, mortgage costs, take-home pay and savings growth in seconds. No
        sign-up, and nothing you type leaves your browser.
      </p>

      {getActiveCategories().map((c) => (
        <section key={c.slug} aria-labelledby={`cat-${c.slug}`} className="mt-12">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id={`cat-${c.slug}`} className="text-xl font-semibold tracking-tight">
              {c.title}
            </h2>
            <Link
              href={categoryPath(c.slug)}
              className="text-sm font-medium whitespace-nowrap text-accent hover:text-accent-strong"
            >
              View all<span className="sr-only"> {c.title.toLowerCase()}</span> →
            </Link>
          </div>
          <p className="mt-1 text-sm text-zinc-600">{c.description}</p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {getToolsByCategory(c.slug).map((t) => (
              <li key={t.slug}>
                <ToolCard tool={t} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
