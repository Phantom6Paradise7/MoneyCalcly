import { OG_SIZE, renderOgImage } from "@/components/seo/OgImage";
import { SITE_NAME } from "@/lib/site";
import { getCategory, getToolInCategory, tools } from "@/lib/tools";

export const alt = `${SITE_NAME} calculator preview`;
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return tools.map((t) => ({ category: t.category, tool: t.slug }));
}

// Per-tool social card: tool name, its registry description and category.
export default async function Image({ params }: PageProps<"/[category]/[tool]">) {
  const { category, tool: slug } = await params;
  const tool = getToolInCategory(category, slug);
  return renderOgImage({
    title: tool?.name ?? SITE_NAME,
    description: tool?.description ?? "Free money calculators.",
    eyebrow: getCategory(category)?.title,
  });
}
