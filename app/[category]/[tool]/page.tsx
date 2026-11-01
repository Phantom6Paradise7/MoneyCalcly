import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/ads/AdSlot";
import { calculators } from "@/components/calculators";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { ToolCard } from "@/components/layout/ToolCard";
import { breadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { guides } from "@/content/guides";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import {
  categoryPath,
  getCategory,
  getRelatedTools,
  getToolInCategory,
  toolPath,
  tools,
} from "@/lib/tools";

export function generateStaticParams() {
  return tools.map((t) => ({ category: t.category, tool: t.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[category]/[tool]">): Promise<Metadata> {
  const { category, tool: slug } = await params;
  const tool = getToolInCategory(category, slug);
  if (!tool) return {};
  return {
    title: tool.metaTitle,
    description: tool.description,
    alternates: { canonical: toolPath(tool) },
    openGraph: {
      type: "website",
      title: tool.metaTitle,
      description: tool.description,
      url: toolPath(tool),
    },
  };
}

// Layout order follows CLAUDE.md rule 5.
export default async function ToolPage({ params }: PageProps<"/[category]/[tool]">) {
  const { category: categorySlug, tool: slug } = await params;
  const tool = getToolInCategory(categorySlug, slug);
  const category = getCategory(categorySlug);
  if (!tool || !category) notFound();

  const Calculator = calculators[tool.slug];
  const loadGuide = guides[tool.slug];
  // Fail the build loudly rather than ship a half-empty tool page.
  if (!Calculator || !loadGuide) {
    throw new Error(
      `Tool "${tool.slug}" needs a calculator and a guide (see CLAUDE.md checklist).`,
    );
  }
  const { default: Guide, faqs } = await loadGuide();
  const related = getRelatedTools(tool);

  const crumbs = [
    { name: category.name, href: categoryPath(category.slug) },
    { name: tool.name, href: toolPath(tool) },
  ];

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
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
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            publisher: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          },
          breadcrumbJsonLd(crumbs),
        ]}
      />

      {/* 1. Breadcrumb */}
      <Breadcrumb items={crumbs} />

      {/* 2. H1 + intro */}
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
        {tool.name}
      </h1>
      <p className="mt-2 max-w-3xl text-lg text-zinc-600">{tool.intro}</p>

      {/* 3. Calculator */}
      <div className="mt-8">
        <Calculator />
      </div>
      <p className="mt-4 text-xs text-zinc-500">
        Results are estimates for educational purposes and are not financial advice.
      </p>

      {/* 4. Ad slot */}
      <AdSlot />

      <div className="max-w-3xl">
        {/* 5. Guide */}
        <article className="prose-content mt-12">
          <Guide />
        </article>

        {/* 6. FAQs */}
        <section aria-labelledby="faq-heading" className="mt-12">
          <h2 id="faq-heading" className="text-xl font-semibold tracking-tight text-zinc-900">
            Frequently asked questions
          </h2>
          <div className="mt-4 divide-y divide-zinc-200 rounded-xl border border-zinc-200">
            {faqs.map((f) => (
              <details key={f.question} className="group px-4 py-3">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-1 font-medium text-zinc-900 [&::-webkit-details-marker]:hidden">
                  {f.question}
                  <span
                    aria-hidden="true"
                    className="mt-0.5 text-zinc-400 transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2 pb-1 text-zinc-700">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      {/* 7. Ad slot */}
      <AdSlot />

      {/* 8. Related tools */}
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mt-12">
          <h2 id="related-heading" className="text-xl font-semibold tracking-tight text-zinc-900">
            Related calculators
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((t) => (
              <li key={t.slug}>
                <ToolCard tool={t} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
