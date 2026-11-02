import type { Metadata } from "next";
import Link from "next/link";
import { ToolCard } from "@/components/layout/ToolCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { Icon, type IconName } from "@/components/ui/Icon";
import { calculateMonthlyPayment, totalInterest } from "@/lib/formulas/loan";
import { absoluteUrl, pageOpenGraph, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import {
  categoryPath,
  getActiveCategories,
  getToolsByCategory,
  toolPath,
  tools,
} from "@/lib/tools";
import { formatCurrency } from "@/lib/utils/format";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: pageOpenGraph("/", {
    title: `Free Money Calculators | ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
  }),
};

const trustPoints = ["100% free", "No sign-up", "Nothing you type is stored"];

const features: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "lock",
    title: "Private by design",
    text: "Calculations run in your browser. We never ask for your name, email or account details.",
  },
  {
    icon: "beaker",
    title: "Tested formulas",
    text: "Every calculator uses standard financial formulas and is checked against known correct results.",
  },
  {
    icon: "book",
    title: "Explained in plain English",
    text: "Each tool comes with a guide showing how the numbers are worked out, with a step-by-step example.",
  },
];

const process = [
  {
    title: "Standard formulas",
    text: "We use the same published formulas lenders and textbooks use, such as the amortization formula for fixed-rate loans.",
  },
  {
    title: "Automated tests",
    text: "Calculation code is tested against reference values before any change goes live.",
  },
  {
    title: "Official sources",
    text: "Country-specific figures like tax bands come from government sources, with the date they were checked.",
  },
  {
    title: "Honest limits",
    text: "Each guide says what the calculator does not include, so you know when to check with a professional.",
  },
];

// Real numbers from the loan formula, shown as a preview in the hero.
const example = { amount: 20_000, rate: 7, years: 5 };
const examplePayment = calculateMonthlyPayment(example.amount, example.rate, example.years * 12);
const exampleInterest = totalInterest(example.amount, example.rate, example.years * 12);

export default function Home() {
  const featured = tools[0];
  return (
    <main className="flex-1">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: absoluteUrl("/"),
          description: SITE_DESCRIPTION,
        }}
      />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-zinc-200 bg-gradient-to-b from-accent-soft to-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-accent-muted/60 blur-3xl"
        />
        <div className="relative container-page grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-accent/15 bg-white px-3 py-1 text-xs font-semibold text-accent">
              <Icon name="shield" className="size-4" />
              Free financial calculators
            </p>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-balance text-zinc-900 sm:text-5xl">
              Make money decisions with <span className="text-accent">clear numbers</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-pretty text-zinc-600">
              Work out loan, car and mortgage payments, total interest and payoff schedules in
              seconds, then learn exactly how the numbers are calculated.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {featured && (
                <Link
                  href={toolPath(featured)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-accent-strong"
                >
                  Open the {featured.name}
                  <Icon name="arrowRight" className="size-4" />
                </Link>
              )}
              <a
                href="#calculators"
                className="inline-flex items-center justify-center rounded-xl border border-zinc-300 bg-white px-5 py-3 font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-zinc-50"
              >
                Browse all calculators
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-600">
              {trustPoints.map((p) => (
                <li key={p} className="flex items-center gap-1.5">
                  <Icon name="check" className="size-4 text-accent" />
                  {p}
                </li>
              ))}
            </ul>
          </div>

          {featured && (
            <Link
              href={toolPath(featured)}
              className="group mx-auto block w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl shadow-accent/5 transition-shadow hover:shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-zinc-900">Example calculation</p>
                <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">
                  {featured.name}
                </span>
              </div>
              <dl className="mt-5 grid grid-cols-3 gap-3 text-sm">
                {[
                  ["Amount", formatCurrency(example.amount, { decimals: 0 })],
                  ["Rate", `${example.rate}% APR`],
                  ["Term", `${example.years} years`],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-zinc-50 p-3">
                    <dt className="text-xs text-zinc-500">{label}</dt>
                    <dd className="mt-0.5 font-semibold text-zinc-900">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 rounded-2xl bg-accent p-5 text-white">
                <p className="text-sm text-accent-soft">Monthly payment</p>
                <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums">
                  {formatCurrency(examplePayment)}
                </p>
                <p className="mt-2 text-sm text-accent-soft">
                  Total interest {formatCurrency(exampleInterest, { decimals: 0 })} over 60 payments
                </p>
              </div>
              <p className="mt-4 flex items-center gap-1 text-sm font-medium text-accent">
                Try it with your own numbers
                <Icon
                  name="arrowRight"
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                />
              </p>
            </Link>
          )}
        </div>
      </section>

      {/* Calculators by category */}
      <section id="calculators" className="container-page scroll-mt-20 py-16 sm:py-20">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900">Our calculators</h2>
          <p className="mt-3 text-lg text-zinc-600">
            Pick a calculator, enter your numbers and get an instant answer, with a guide that
            explains every step.
          </p>
        </div>
        {getActiveCategories().map((c) => (
          <div key={c.slug} className="mt-12">
            <div className="flex items-end justify-between gap-4 border-b border-zinc-200 pb-3">
              <h3 className="flex items-center gap-2.5 text-xl font-semibold tracking-tight text-zinc-900">
                <span className="grid size-9 place-items-center rounded-lg bg-accent text-white">
                  <Icon name={c.slug} className="size-5" />
                </span>
                {c.title}
              </h3>
              <Link
                href={categoryPath(c.slug)}
                className="text-sm font-medium whitespace-nowrap text-accent hover:text-accent-strong"
              >
                View all<span className="sr-only"> {c.title.toLowerCase()}</span> →
              </Link>
            </div>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {getToolsByCategory(c.slug).map((t) => (
                <li key={t.slug}>
                  <ToolCard tool={t} headingLevel="h3" />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* Why */}
      <section className="border-y border-zinc-200 bg-zinc-50">
        <div className="container-page py-16 sm:py-20">
          <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-zinc-900">
            Why people use {SITE_NAME}
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="rounded-2xl border border-zinc-200 bg-white p-6">
                <span className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent">
                  <Icon name={f.icon} className="size-6" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-zinc-900">{f.title}</h3>
                <p className="mt-2 leading-7 text-zinc-600">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How we build */}
      <section className="container-page py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900">
              How we build our calculators
            </h2>
            <p className="mt-4 text-lg leading-8 text-zinc-600">
              A calculator is only useful if you can trust the number it gives you. This is the
              process every tool goes through.
            </p>
            <Link
              href="/about"
              className="mt-6 inline-flex items-center gap-1 font-medium text-accent hover:text-accent-strong"
            >
              More about us <Icon name="arrowRight" className="size-4" />
            </Link>
          </div>
          <ol className="grid gap-5 sm:grid-cols-2">
            {process.map((step, i) => (
              <li key={step.title} className="rounded-2xl border border-zinc-200 p-6">
                <span className="text-sm font-bold text-accent">0{i + 1}</span>
                <h3 className="mt-2 font-semibold text-zinc-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-600">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
