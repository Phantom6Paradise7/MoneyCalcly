import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { calculators } from "@/components/calculators";
import { EmbedProvider } from "@/components/calculators/EmbedContext";
import { absoluteUrl, SITE_NAME, NOT_FOUND_METADATA } from "@/lib/site";
import { getTool, toolPath, tools } from "@/lib/tools";

// Chrome-free calculator for other sites to iframe: no header, footer, ads or analytics (those
// live in app/(site)/layout.tsx), and kept out of search results.
export function generateStaticParams() {
  return tools.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/embed/[tool]">): Promise<Metadata> {
  const tool = getTool((await params).tool);
  if (!tool) return NOT_FOUND_METADATA;
  return {
    title: { absolute: `${tool.name} widget | ${SITE_NAME}` },
    description: tool.description,
    robots: { index: false, follow: true },
  };
}

export default async function EmbedPage({ params }: PageProps<"/embed/[tool]">) {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  const Calculator = calculators[tool.slug];
  if (!Calculator) throw new Error(`Tool "${tool.slug}" has no calculator.`);

  return (
    <main className="flex-1 bg-white">
      <EmbedProvider toolPath={toolPath(tool)}>
        <Calculator />
        <p className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
          <span>Estimates for educational purposes, not financial advice.</span>
          <a
            href={absoluteUrl(toolPath(tool))}
            target="_blank"
            rel="noopener"
            className="font-medium text-accent hover:underline"
          >
            Powered by {SITE_NAME}
          </a>
        </p>
      </EmbedProvider>
    </main>
  );
}
