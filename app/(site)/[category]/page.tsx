import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FaqList, faqJsonLd } from "@/components/layout/FaqList";
import { PageHero } from "@/components/layout/PageHero";
import { ToolCard } from "@/components/layout/ToolCard";
import { breadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { categoryGuides } from "@/content/categories";
import { absoluteUrl, pageOpenGraph, NOT_FOUND_METADATA } from "@/lib/site";
import {
  type Category,
  categoryPath,
  getActiveCategories,
  getToolsByCategory,
  toolPath,
} from "@/lib/tools";

// Unknown or empty categories are not in this list and 404 below.
function findActiveCategory(slug: string): Category | undefined {
  return getActiveCategories().find((c) => c.slug === slug);
}

export function generateStaticParams() {
  return getActiveCategories().map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[category]">): Promise<Metadata> {
  const category = findActiveCategory((await params).category);
  if (!category) return NOT_FOUND_METADATA;
  const title = category.title;
  const description = `Free ${category.label} calculators. ${category.description}`;
  return {
    title,
    description,
    alternates: { canonical: categoryPath(category.slug) },
    openGraph: pageOpenGraph(categoryPath(category.slug), { title, description }),
  };
}

export default async function CategoryPage({ params }: PageProps<"/[category]">) {
  const category = findActiveCategory((await params).category);
  if (!category) notFound();

  const categoryTools = getToolsByCategory(category.slug);
  const { default: Guide, faqs } = await categoryGuides[category.slug]();
  const crumbs = [{ name: category.name, href: categoryPath(category.slug) }];

  return (
    <main className="flex-1">
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: category.title,
            url: absoluteUrl(categoryPath(category.slug)),
            hasPart: categoryTools.map((t) => ({
              "@type": "WebApplication",
              name: t.name,
              url: absoluteUrl(toolPath(t)),
            })),
          },
          faqJsonLd(faqs),
        ]}
      />
      <PageHero crumbs={crumbs} title={category.title} description={category.description}>
        <p className="mt-4 text-sm text-zinc-500">
          {categoryTools.length} {categoryTools.length === 1 ? "calculator" : "calculators"} · Free
          · No sign-up
        </p>
      </PageHero>
      <div className="container-page py-12">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categoryTools.map((t) => (
            <li key={t.slug}>
              <ToolCard tool={t} headingLevel="h2" />
            </li>
          ))}
        </ul>

        <div className="mt-14 max-w-3xl">
          <article className="prose-content">
            <Guide />
          </article>
          <FaqList faqs={faqs} />
        </div>
      </div>
    </main>
  );
}
