import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/ads/AdSlot";
import { EmbedButton } from "@/components/calculators/EmbedButton";
import { StatePaycheckCalculator } from "@/components/calculators/PaycheckCalculator";
import { FaqList, faqJsonLd } from "@/components/layout/FaqList";
import { PageHero } from "@/components/layout/PageHero";
import { TableOfContents } from "@/components/layout/TableOfContents";
import { ToolCard } from "@/components/layout/ToolCard";
import { breadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { Icon } from "@/components/ui/Icon";
import { stateGuides } from "@/content/paycheck";
import { getUsState } from "@/lib/data/us-states";
import { absoluteUrl, pageOpenGraph, SITE_NAME, NOT_FOUND_METADATA } from "@/lib/site";
import {
  categoryPath,
  getCategory,
  getPaycheckState,
  getRelatedTools,
  getTool,
  PAYCHECK_TOOL,
  paycheckStatePath,
  paycheckStates,
  toolPath,
} from "@/lib/tools";
import { formatDate } from "@/lib/utils/format";

// State pages of the paycheck calculator: /salary/paycheck-calculator/<state>. Same layout order
// as the tool page (CLAUDE.md rule 5), with state-specific content from content/paycheck.

export function generateStaticParams() {
  return paycheckStates.map((s) => ({ category: "salary", tool: PAYCHECK_TOOL, state: s.slug }));
}

type Props = PageProps<"/[category]/[tool]/[state]">;

/** The hub tool and state, or undefined for any other path. */
async function resolve(params: Props["params"]) {
  const { category, tool: toolSlug, state: stateSlug } = await params;
  const tool = getTool(PAYCHECK_TOOL);
  const entry = getPaycheckState(stateSlug);
  if (!tool || !entry || category !== tool.category || toolSlug !== tool.slug) return undefined;
  return { tool, entry };
}

const metaTitle = (name: string) => `${name} Paycheck Calculator 2026`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await resolve(params);
  if (!found) return NOT_FOUND_METADATA;
  const { entry } = found;
  const { description } = await stateGuides[entry.slug]();
  const path = paycheckStatePath(entry.slug);
  return {
    title: metaTitle(entry.name),
    description,
    alternates: { canonical: path },
    openGraph: pageOpenGraph(path, { title: metaTitle(entry.name), description }),
  };
}

export default async function StatePaycheckPage({ params }: Props) {
  const found = await resolve(params);
  if (!found) notFound();
  const { tool, entry } = found;
  const category = getCategory(tool.category)!;
  const state = getUsState(entry.slug);
  const loadGuide = stateGuides[entry.slug];
  if (!state || !loadGuide) {
    throw new Error(`Paycheck state "${entry.slug}" needs tax data and a guide.`);
  }
  const { default: Guide, faqs, intro, description } = await loadGuide();
  const updated = formatDate(entry.updated);
  const path = paycheckStatePath(entry.slug);
  const name = `${entry.name} Paycheck Calculator`;

  const crumbs = [
    { name: category.name, href: categoryPath(category.slug) },
    { name: tool.name, href: toolPath(tool) },
    { name: entry.name, href: path },
  ];
  const otherStates = paycheckStates.filter((s) => s.slug !== entry.slug);

  return (
    <main className="flex-1">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name,
            url: absoluteUrl(path),
            description,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            browserRequirements: "Requires JavaScript",
            isAccessibleForFree: true,
            dateModified: entry.updated,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            publisher: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
          },
          faqJsonLd(faqs),
          breadcrumbJsonLd(crumbs),
        ]}
      />

      {/* 1. Breadcrumb + 2. H1 and intro */}
      <PageHero crumbs={crumbs} title={name} description={intro}>
        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-600">
          <li className="flex items-center gap-1.5">
            <Icon name="calendar" className="size-4 text-accent" />
            Updated <time dateTime={entry.updated}>{updated}</time>
          </li>
          <li className="flex items-center gap-1.5">
            <Icon name="beaker" className="size-4 text-accent" />
            Official 2026 tax tables
          </li>
          <li className="flex items-center gap-1.5">
            <Icon name="lock" className="size-4 text-accent" />
            Private: runs in your browser
          </li>
        </ul>
      </PageHero>

      <div className="container-page">
        {/* 3. Calculator */}
        <div className="-mt-4 sm:-mt-6">
          <StatePaycheckCalculator stateSlug={entry.slug} />
        </div>
        <p className="mt-4 flex items-start gap-1.5 text-xs leading-5 text-zinc-500">
          <Icon name="info" className="mt-0.5 size-3.5 shrink-0" />
          Results are estimates for educational purposes and are not financial or tax advice.
        </p>
        <EmbedButton src={absoluteUrl(`/embed/${tool.slug}?state=${entry.slug}`)} title={name} />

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
                Sources
              </p>
              <ul className="mt-2 space-y-2">
                {state.sources.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent hover:underline"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-zinc-500">
                Federal figures: IRS Rev. Proc. 2025-32, SSA and IRS Topic 751. Last checked{" "}
                <time dateTime={state.lastChecked}>{formatDate(state.lastChecked)}</time>.{" "}
                <Link href="/about" className="font-medium text-accent hover:underline">
                  Our process
                </Link>
              </p>
            </div>
          </aside>
        </div>

        {/* 7. Ad slot */}
        <AdSlot position="toolBottom" />

        {/* 8. Related: other states, then related tools */}
        <section aria-labelledby="other-states" className="mt-16">
          <h2 id="other-states" className="text-2xl font-bold tracking-tight text-zinc-900">
            Paycheck calculators for other states
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {otherStates.map((s) => (
              <li key={s.slug}>
                <Link
                  href={paycheckStatePath(s.slug)}
                  className="block rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-800 hover:border-accent hover:text-accent"
                >
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="related" className="mt-12">
          <h2 id="related" className="text-2xl font-bold tracking-tight text-zinc-900">
            Related calculators
          </h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[tool, ...getRelatedTools(tool)].map((t) => (
              <li key={t.slug}>
                <ToolCard tool={t} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
