import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { categoryPath, getCategory, getToolInCategory, toolPath, tools } from "@/lib/tools";

// Placeholder template: the full layout (calculator, guide, FAQs, JSON-LD) is built in Prompt 4.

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
  };
}

export default async function ToolPage({ params }: PageProps<"/[category]/[tool]">) {
  const { category: categorySlug, tool: slug } = await params;
  const tool = getToolInCategory(categorySlug, slug);
  const category = getCategory(categorySlug);
  if (!tool || !category) notFound();

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <Breadcrumb
        items={[
          { name: category.name, href: categoryPath(category.slug) },
          { name: tool.name, href: toolPath(tool) },
        ]}
      />
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900">{tool.name}</h1>
      <p className="mt-2 max-w-3xl text-lg text-zinc-600">{tool.intro}</p>
    </main>
  );
}
