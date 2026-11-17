import type { Metadata } from "next";
import Link from "next/link";
import { CountryChips } from "@/components/home/CountryChips";
import { HeroExample } from "@/components/home/HeroExample";
import { ToolSearch, TrackToolClicks } from "@/components/home/ToolSearch";
import { ArticleCard } from "@/components/guides/ArticleParts";
import { JsonLd } from "@/components/seo/JsonLd";
import { CountryBadge } from "@/components/ui/CountryBadge";
import { Icon, type IconName } from "@/components/ui/Icon";
import { getArticles, GUIDES_PATH } from "@/lib/articles";
import { countryLinks, searchEntries } from "@/lib/search";
import { absoluteUrl, pageOpenGraph, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import {
  categoryPath,
  getActiveCategories,
  getTool,
  getToolsByCategory,
  HOME_FEATURED,
  type Tool,
  toolPath,
} from "@/lib/tools";
import { UPDATES } from "@/lib/updates";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: pageOpenGraph("/", {
    title: `Free Money Calculators | ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    // A page's own openGraph replaces the root one, so keep the site-wide card.
    defaultImage: true,
  }),
};

const trustPoints = ["100% free", "No sign-up", "Nothing you type is stored"];

const principles: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "lock",
    title: "Private",
    text: "Calculations run in your browser. We never ask for your name, email or account details.",
  },
  {
    icon: "beaker",
    title: "Tested formulas",
    text: "Standard financial formulas, checked by automated tests against known correct results.",
  },
  {
    icon: "book",
    title: "Official sources",
    text: "Tax bands and limits come from government sources, with the date they were checked.",
  },
];

const heroExample = { amount: 20_000, rate: 7, years: 5 };

/** Compact, fully clickable card: title, one line, optional country. */
function CompactToolCard({ tool }: { tool: Tool }) {
  return (
    <Link
      href={toolPath(tool)}
      data-tool-click={tool.slug}
      className="group flex h-full flex-col rounded-xl border border-zinc-200 bg-white px-4 py-3.5 transition-colors hover:border-accent/40 hover:bg-accent-soft/40"
    >
      <span className="flex items-start justify-between gap-2">
        <span className="font-semibold text-zinc-900 group-hover:text-accent-strong">
          {tool.name}
        </span>
        {tool.country && <CountryBadge country={tool.country} />}
      </span>
      <span className="mt-1 text-sm text-zinc-600">{tool.short}</span>
    </Link>
  );
}

export default function Home() {
  const loanTool = getTool("loan-calculator")!;
  return (
    <main className="flex-1">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: absoluteUrl("/"),
            description: SITE_DESCRIPTION,
            potentialAction: {
              "@type": "SearchAction",
              target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/?q={search_term_string}` },
              "query-input": "required name=search_term_string",
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: SITE_NAME,
            url: absoluteUrl("/"),
            logo: absoluteUrl("/icon.png"),
          },
        ]}
      />
      <TrackToolClicks />

      {/* Hero */}
      <section className="relative border-b border-zinc-200 bg-gradient-to-b from-accent-soft to-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -right-24 size-96 rounded-full bg-accent-muted/60 blur-3xl" />
        </div>
        <div className="relative container-page grid items-center gap-10 py-12 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-accent/15 bg-white px-3 py-1 text-xs font-semibold text-accent">
              <Icon name="shield" className="size-4" />
              Free financial calculators
            </p>
            <h1 className="mt-5 min-h-[3lh] text-4xl font-extrabold tracking-tight text-balance text-zinc-900 sm:min-h-0 sm:text-5xl">
              Make money decisions with <span className="text-accent">clear numbers</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-zinc-600">
              Work out loan, car and mortgage payments, take-home pay, savings and debt payoff in
              seconds, then learn exactly how the numbers are calculated.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={toolPath(loanTool)}
                data-tool-click={loanTool.slug}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-accent-strong"
              >
                Open the {loanTool.name}
                <Icon name="arrowRight" className="size-4" />
              </Link>
              <a
                href="#calculators"
                className="inline-flex items-center justify-center rounded-xl border border-zinc-300 bg-white px-5 py-3 font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-zinc-50"
              >
                Browse all calculators
              </a>
            </div>
            <ToolSearch entries={searchEntries()} />
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-600">
              {trustPoints.map((p) => (
                <li key={p} className="flex items-center gap-1.5">
                  <Icon name="check" className="size-4 text-accent" />
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <HeroExample href={toolPath(loanTool)} toolName={loanTool.name} defaults={heroExample} />
        </div>
      </section>

      {/* Calculators by category */}
      <section id="calculators" className="container-page scroll-mt-20 py-14 sm:py-20">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900">Our calculators</h2>
          <p className="mt-3 text-lg text-zinc-600">
            Pick a calculator, enter your numbers and get an instant answer, with a guide that
            explains every step.
          </p>
        </div>

        <CountryChips countries={countryLinks()} />

        {getActiveCategories().map((c) => {
          const all = getToolsByCategory(c.slug);
          const featured = HOME_FEATURED[c.slug]
            .map(getTool)
            .filter((t): t is Tool => t !== undefined)
            .slice(0, 3);
          return (
            <div key={c.slug} className="mt-10">
              <h3 className="flex items-center gap-2.5 text-xl font-semibold tracking-tight text-zinc-900">
                <span className="grid size-9 place-items-center rounded-lg bg-accent text-white">
                  <Icon name={c.slug} className="size-5" />
                </span>
                {c.title}
              </h3>
              <ul className="mt-4 grid gap-3 md:grid-cols-3">
                {featured.map((t) => (
                  <li key={t.slug}>
                    <CompactToolCard tool={t} />
                  </li>
                ))}
              </ul>
              <Link
                href={categoryPath(c.slug)}
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent hover:text-accent-strong"
              >
                View all {all.length} {c.label} calculators
                <Icon name="arrowRight" className="size-4" />
              </Link>
            </div>
          );
        })}
      </section>

      {/* Latest guides and site updates */}
      <section className="border-t border-zinc-200">
        <div className="container-page grid gap-12 py-14 sm:py-16 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
              Latest guides
            </h2>
            <p className="mt-2 text-zinc-600">
              In-depth answers to common money questions, with worked examples and official sources.
            </p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {getArticles()
                .slice(0, 4)
                .map((a) => (
                  <li key={a.slug}>
                    <ArticleCard article={a} />
                  </li>
                ))}
            </ul>
            <Link
              href={GUIDES_PATH}
              className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent hover:text-accent-strong"
            >
              All guides <Icon name="arrowRight" className="size-4" />
            </Link>
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
              Recently updated
            </h2>
            <ul className="mt-6 space-y-5">
              {UPDATES.slice(0, 4).map((u) => (
                <li key={u.date + u.title} className="border-l-2 border-accent/30 pl-4">
                  <p className="text-xs text-zinc-500">
                    <time dateTime={u.date}>{formatDate(u.date)}</time>
                  </p>
                  <p className="mt-0.5 font-semibold text-zinc-900">{u.title}</p>
                  <p className="mt-1 text-sm leading-6 text-zinc-600">{u.summary}</p>
                </li>
              ))}
            </ul>
            <Link
              href="/updates"
              className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent hover:text-accent-strong"
            >
              All site updates <Icon name="arrowRight" className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Why + how we build, merged */}
      <section className="border-t border-zinc-200 bg-zinc-50">
        <div className="container-page py-14 sm:py-16">
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            Why people use {SITE_NAME}
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {principles.map((p) => (
              <li
                key={p.title}
                className="flex gap-4 rounded-2xl border border-zinc-200 bg-white p-5"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                  <Icon name={p.icon} className="size-5" />
                </span>
                <span>
                  <span className="block font-semibold text-zinc-900">{p.title}</span>
                  <span className="mt-1 block text-sm leading-6 text-zinc-600">{p.text}</span>
                </span>
              </li>
            ))}
          </ul>
          <Link
            href="/about"
            className="mt-6 inline-flex items-center gap-1 font-medium text-accent hover:text-accent-strong"
          >
            How we build our calculators <Icon name="arrowRight" className="size-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
