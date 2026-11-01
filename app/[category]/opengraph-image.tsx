import { OG_SIZE, renderOgImage } from "@/components/seo/OgImage";
import { SITE_NAME } from "@/lib/site";
import { getActiveCategories, getCategory } from "@/lib/tools";

export const alt = `${SITE_NAME} calculator category`;
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getActiveCategories().map((c) => ({ category: c.slug }));
}

// Per-category social card (the page's own openGraph metadata replaces the root image).
export default async function Image({ params }: PageProps<"/[category]">) {
  const category = getCategory((await params).category);
  return renderOgImage({
    title: category?.title ?? SITE_NAME,
    description: category?.description ?? "Free money calculators.",
  });
}
