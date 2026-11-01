import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { ToolCard } from "@/components/layout/ToolCard";
import { breadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { absoluteUrl } from "@/lib/site";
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
  if (!category) return {};
  const title = category.title;
  return {
    title,
    description: `Free ${category.name.toLowerCase()} calculators. ${category.description}`,
    alternates: { canonical: categoryPath(category.slug) },
    openGraph: { title, url: categoryPath(category.slug) },
  };
}

export default async function CategoryPage({ params }: PageProps<"/[category]">) {
  const category = findActiveCategory((await params).category);
  if (!category) notFound();

  const categoryTools = getToolsByCategory(category.slug);
  const crumbs = [{ name: category.name, href: categoryPath(category.slug) }];

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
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
        ]}
      />
      <Breadcrumb items={crumbs} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900">{category.title}</h1>
      <p className="mt-2 max-w-2xl text-lg text-zinc-600">{category.description}</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categoryTools.map((t) => (
          <li key={t.slug}>
            <ToolCard tool={t} headingLevel="h2" />
          </li>
        ))}
      </ul>
    </main>
  );
}
