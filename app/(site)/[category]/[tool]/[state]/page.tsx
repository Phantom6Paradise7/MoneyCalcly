import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AdSlot } from "@/components/ads/AdSlot";
import { EmbedButton } from "@/components/calculators/EmbedButton";
import { StatePaycheckCalculator } from "@/components/calculators/PaycheckCalculator";
import { StateCarLoanCalculator } from "@/components/calculators/StateCarLoanCalculator";
import { FaqList, faqJsonLd } from "@/components/layout/FaqList";
import { PageHero } from "@/components/layout/PageHero";
import { TableOfContents } from "@/components/layout/TableOfContents";
import { ToolCard } from "@/components/layout/ToolCard";
import { breadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { Icon } from "@/components/ui/Icon";
import { carLoanGuides } from "@/content/car-loan";
import { stateGuides, type StateGuide } from "@/content/paycheck";
import { getUsState, type UsState } from "@/lib/data/us-states";
import type { StateSource } from "@/lib/data/us-states/types";
import { absoluteUrl, NOT_FOUND_METADATA, pageOpenGraph, SITE_NAME } from "@/lib/site";
import {
  CAR_LOAN_TOOL,
  carLoanStates,
  categoryPath,
  getCategory,
  getRelatedTools,
  getTool,
  PAYCHECK_TOOL,
  STATE_PAGE_TOOLS,
  statePagePath,
  toolPath,
  type Tool,
} from "@/lib/tools";
import { formatDate } from "@/lib/utils/format";

// State pages of tools with per-state versions: /salary/paycheck-calculator/<state> and
// /loans/car-loan-calculator/<state>. Same layout order as the tool page (CLAUDE.md rule 5), with
// state-specific content from content/paycheck and content/car-loan.

interface StatePageConfig {
  guides: Record<string, () => Promise<StateGuide>>;
  /** <title> without the site name; must stay ≤ 60 characters with it. */
  metaTitle: (stateName: string) => string;
  h1: (stateName: string) => string;
  badge: string;
  disclaimer: string;
  calculator: (stateSlug: string) => ReactNode;
  sources: (state: UsState) => StateSource[];
  checked: (state: UsState) => string;
  sourcesNote: string;
  /** Slugs of the other states to link, in order. */
  otherStates: (stateSlug: string) => readonly string[];
  otherStatesHeading: string;
  embed: boolean;
}

const CONFIG: Record<string, StatePageConfig> = {
  [PAYCHECK_TOOL]: {
    guides: stateGuides,
    metaTitle: (n) => `${n} Paycheck Calculator 2026`,
    h1: (n) => `${n} Paycheck Calculator`,
    badge: "Official 2026 tax tables",
    disclaimer:
      "Results are estimates for educational purposes and are not financial or tax advice.",
    calculator: (slug) => <StatePaycheckCalculator stateSlug={slug} />,
    sources: (s) => s.sources,
    checked: (s) => s.lastChecked,
    sourcesNote: "Federal figures: IRS Rev. Proc. 2025-32, SSA and IRS Topic 751.",
    otherStates: (slug) =>
      STATE_PAGE_TOOLS[PAYCHECK_TOOL].map((s) => s.slug).filter((s) => s !== slug),
    otherStatesHeading: "Paycheck calculators for other states",
    embed: true,
  },
  [CAR_LOAN_TOOL]: {
    guides: carLoanGuides,
    metaTitle: (n) => `${n} Car Loan Calculator with Tax`,
    h1: (n) => `${n} Car Loan Calculator`,
    badge: "Official state tax rules",
    disclaimer:
      "Results are estimates for educational purposes and are not financial or tax advice. Fees and dealer charges aren't included.",
    calculator: (slug) => <StateCarLoanCalculator stateSlug={slug} />,
    sources: (s) => s.vehicleTax.sources,
    checked: (s) => s.vehicleTax.verified,
    sourcesNote: "Payments use the standard fixed-rate loan formula.",
    otherStates: (slug) => carLoanStates.find((s) => s.slug === slug)?.similar ?? [],
    otherStatesHeading: "Car loan calculators for similar states",
    embed: false,
  },
};

export function generateStaticParams() {
  return Object.entries(STATE_PAGE_TOOLS).flatMap(([toolSlug, states]) => {
    const tool = getTool(toolSlug)!;
    return states.map((s) => ({ category: tool.category, tool: toolSlug, state: s.slug }));
  });
}

type Props = PageProps<"/[category]/[tool]/[state]">;

/** The tool, its state-page config and the state, or undefined for any other path. */
async function resolve(params: Props["params"]) {
  const { category, tool: toolSlug, state: stateSlug } = await params;
  const tool = getTool(toolSlug);
  const config = CONFIG[toolSlug];
  const entry = STATE_PAGE_TOOLS[toolSlug]?.find((s) => s.slug === stateSlug);
  if (!tool || !config || !entry || category !== tool.category) return undefined;
  return { tool, config, entry };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await resolve(params);
  if (!found) return NOT_FOUND_METADATA;
  const { tool, config, entry } = found;
  const { description } = await config.guides[entry.slug]();
  const path = statePagePath(tool.slug, entry.slug);
  const title = config.metaTitle(entry.name);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: pageOpenGraph(path, { title, description }),
  };
}

export default async function StatePage({ params }: Props) {
  const found = await resolve(params);
  if (!found) notFound();
  const { tool, config, entry } = found;
  const category = getCategory(tool.category)!;
  const state = getUsState(entry.slug);
  const loadGuide = config.guides[entry.slug];
  if (!state || !loadGuide) {
    throw new Error(`State page "${tool.slug}/${entry.slug}" needs state data and a guide.`);
  }
  const { default: Guide, faqs, intro, description } = await loadGuide();
  const updated = formatDate(entry.updated);
  const path = statePagePath(tool.slug, entry.slug);
  const name = config.h1(entry.name);
  const checked = config.checked(state);

  const crumbs = [
    { name: category.name, href: categoryPath(category.slug) },
    { name: tool.name, href: toolPath(tool) },
    { name: entry.name, href: path },
  ];
  const otherStates = config
    .otherStates(entry.slug)
    .map((slug) => STATE_PAGE_TOOLS[tool.slug].find((s) => s.slug === slug)!)
    .filter(Boolean);
  const related: Tool[] = [tool, ...getRelatedTools(tool)];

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
            {config.badge}
          </li>
          <li className="flex items-center gap-1.5">
            <Icon name="lock" className="size-4 text-accent" />
            Private: runs in your browser
          </li>
        </ul>
      </PageHero>

      <div className="container-page">
        {/* 3. Calculator */}
        <div className="-mt-4 sm:-mt-6">{config.calculator(entry.slug)}</div>
        <p className="mt-4 flex items-start gap-1.5 text-xs leading-5 text-zinc-500">
          <Icon name="info" className="mt-0.5 size-3.5 shrink-0" />
          {config.disclaimer}
        </p>
        {config.embed && (
          <EmbedButton src={absoluteUrl(`/embed/${tool.slug}?state=${entry.slug}`)} title={name} />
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
                Sources
              </p>
              <ul className="mt-2 space-y-2">
                {config.sources(state).map((s) => (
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
                {config.sourcesNote} Last checked{" "}
                <time dateTime={checked}>{formatDate(checked)}</time>.{" "}
                <Link href="/about" className="font-medium text-accent hover:underline">
                  Our process
                </Link>
              </p>
            </div>
          </aside>
        </div>

        {/* 7. Ad slot */}
        <AdSlot position="toolBottom" />

        {/* 8. Related: the main calculator, other states, then related tools */}
        <section aria-labelledby="other-states" className="mt-16">
          <h2 id="other-states" className="text-2xl font-bold tracking-tight text-zinc-900">
            {config.otherStatesHeading}
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {otherStates.map((s) => (
              <li key={s.slug}>
                <Link
                  href={statePagePath(tool.slug, s.slug)}
                  className="block rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-800 hover:border-accent hover:text-accent"
                >
                  {s.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={toolPath(tool)}
                className="block rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm font-medium text-accent-strong hover:border-accent"
              >
                All states: {tool.name}
              </Link>
            </li>
          </ul>
        </section>
        <section aria-labelledby="related" className="mt-12">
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
      </div>
    </main>
  );
}
