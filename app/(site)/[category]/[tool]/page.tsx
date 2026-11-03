import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/ads/AdSlot";
import { calculators } from "@/components/calculators";
import { EmbedButton } from "@/components/calculators/EmbedButton";
import { FaqList, faqJsonLd } from "@/components/layout/FaqList";
import { toolExtras } from "@/components/tool-extras";
import { PageHero } from "@/components/layout/PageHero";
import { TableOfContents } from "@/components/layout/TableOfContents";
import { ToolCard } from "@/components/layout/ToolCard";
import { breadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { Icon } from "@/components/ui/Icon";
import { guides } from "@/content/guides";
import { absoluteUrl, pageOpenGraph, SITE_NAME, NOT_FOUND_METADATA } from "@/lib/site";
import {
  categoryPath,
  getCategory,
  getRelatedTools,
  getToolInCategory,
  STATE_PAGE_TOOLS,
  statePagePath,
  toolPath,
  tools,
} from "@/lib/tools";
import { formatDate } from "@/lib/utils/format";

export function generateStaticParams() {
  return tools.map((t) => ({ category: t.category, tool: t.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[category]/[tool]">): Promise<Metadata> {
  const { category, tool: slug } = await params;
  const tool = getToolInCategory(category, slug);
  if (!tool) return NOT_FOUND_METADATA;
  return {
    title: tool.metaTitle,
    description: tool.description,
    alternates: { canonical: toolPath(tool) },
    openGraph: pageOpenGraph(toolPath(tool), {
      title: tool.metaTitle,
      description: tool.description,
    }),
  };
}

// Layout order follows CLAUDE.md rule 5.
export default async function ToolPage({ params }: PageProps<"/[category]/[tool]">) {
  const { category: categorySlug, tool: slug } = await params;
  const tool = getToolInCategory(categorySlug, slug);
  const category = getCategory(categorySlug);
  if (!tool || !category) notFound();

  const Calculator = calculators[tool.slug];
  const Extra = toolExtras[tool.slug];
  const loadGuide = guides[tool.slug];
  // Fail the build loudly rather than ship a half-empty tool page.
  if (!Calculator || !loadGuide) {
    throw new Error(
      `Tool "${tool.slug}" needs a calculator and a guide (see CLAUDE.md checklist).`,
    );
  }
  const { default: Guide, faqs } = await loadGuide();
  const related = getRelatedTools(tool);
  const statePages = STATE_PAGE_TOOLS[tool.slug] ?? [];
  const updated = formatDate(tool.updated);

  const crumbs = [
    { name: category.name, href: categoryPath(category.slug) },
    { name: tool.name, href: toolPath(tool) },
  ];

  return (
    <main className="flex-1">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: tool.name,
            url: absoluteUrl(toolPath(tool)),
            description: tool.description,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            browserRequirements: "Requires JavaScript",
            isAccessibleForFree: true,
            dateModified: tool.updated,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            publisher: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
          },
          faqJsonLd(faqs),
          breadcrumbJsonLd(crumbs),
        ]}
      />

      {/* 1. Breadcrumb + 2. H1 and intro */}
      <PageHero crumbs={crumbs} title={tool.name} description={tool.intro}>
        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-600">
          <li className="flex items-center gap-1.5">
            <Icon name="calendar" className="size-4 text-accent" />
            Updated <time dateTime={tool.updated}>{updated}</time>
          </li>
          <li className="flex items-center gap-1.5">
            <Icon name="beaker" className="size-4 text-accent" />
            Formula tested
          </li>
          <li className="flex items-center gap-1.5">
            <Icon name="lock" className="size-4 text-accent" />
            Private: runs in your browser
          </li>
        </ul>
        {Extra && <Extra />}
      </PageHero>

      <div className="container-page">
        {/* 3. Calculator */}
        <div className="-mt-4 sm:-mt-6">
          <Calculator />
        </div>
        <p className="mt-4 flex items-start gap-1.5 text-xs leading-5 text-zinc-500">
          <Icon name="info" className="mt-0.5 size-3.5 shrink-0" />
          Results are estimates for educational purposes and are not financial advice.
        </p>
        <EmbedButton src={absoluteUrl(`/embed/${tool.slug}`)} title={tool.name} />

        {statePages.length > 0 && (
          <section aria-labelledby="by-state" className="mt-10">
            <h2 id="by-state" className="text-xl font-bold tracking-tight text-zinc-900">
              Calculate by state
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Pre-filled with each state&rsquo;s own tax rules, with a guide to how they work.
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {statePages.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={statePagePath(tool.slug, s.slug)}
                    className="block rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-800 hover:border-accent hover:text-accent"
                  >
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 4. Ad slot */}
        <AdSlot position="toolTop" />

        <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div id="guide" className="min-w-0">
            {/* 5. Guide */}
            <article className="prose-content max-w-3xl">
              <Guide />
            </article>

            {/* 6. FAQs */}
            <FaqList faqs={faqs} />
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="hidden lg:block">
              <TableOfContents containerId="guide" />
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 text-sm leading-6">
              <p className="flex items-center gap-2 font-semibold text-zinc-900">
                <Icon name="beaker" className="size-4 text-accent" />
                How we calculate
              </p>
              <p className="mt-2 text-zinc-600">{tool.methodology}</p>
              <p className="mt-3 text-xs text-zinc-500">
                Last reviewed <time dateTime={tool.updated}>{updated}</time>.{" "}
                <Link href="/about" className="font-medium text-accent hover:underline">
                  Our process
                </Link>
              </p>
            </div>
          </aside>
        </div>

        {/* 7. Ad slot */}
        <AdSlot position="toolBottom" />

        {/* 8. Related tools */}
        {related.length > 0 && (
          <section aria-labelledby="related" className="mt-16">
            <h2 id="related" className="text-2xl font-bold tracking-tight text-zinc-900">
              Related calculators
            </h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((t) => (
                <li key={t.slug}>
                  <ToolCard tool={t} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
