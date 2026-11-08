import { OG_SIZE, renderOgImage } from "@/components/seo/OgImage";
import { getArticle, getArticles } from "@/lib/articles";
import { SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME} guide`;
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.slug }));
}

export default async function Image({ params }: PageProps<"/guides/[slug]">) {
  const article = getArticle((await params).slug);
  return renderOgImage({
    title: article?.title ?? SITE_NAME,
    description: article?.description ?? "Plain-English money guides.",
    eyebrow: "Guide",
  });
}
