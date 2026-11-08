import { OG_SIZE, renderOgImage } from "@/components/seo/OgImage";
import { SITE_NAME } from "@/lib/site";
import { getCategory, getTool, STATE_PAGE_TOOLS } from "@/lib/tools";

export const alt = `${SITE_NAME} state calculator preview`;
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return Object.entries(STATE_PAGE_TOOLS).flatMap(([toolSlug, states]) => {
    const tool = getTool(toolSlug)!;
    return states.map((s) => ({ category: tool.category, tool: toolSlug, state: s.slug }));
  });
}

// Per-state social card, e.g. "Texas Car Loan Calculator".
export default async function Image({ params }: PageProps<"/[category]/[tool]/[state]">) {
  const { tool: toolSlug, state: stateSlug } = await params;
  const tool = getTool(toolSlug);
  const state = STATE_PAGE_TOOLS[toolSlug]?.find((s) => s.slug === stateSlug);
  return renderOgImage({
    title: tool && state ? `${state.name} ${tool.name}` : SITE_NAME,
    description: tool
      ? `Free ${tool.name.toLowerCase()} with ${state?.name ?? "state"} tax rules.`
      : "Free money calculators.",
    eyebrow: tool ? getCategory(tool.category)?.title : undefined,
  });
}
