import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthorBox, CalculatorCta } from "@/components/guides/ArticleParts";
import { PageHero } from "@/components/layout/PageHero";
import { TableOfContents } from "@/components/layout/TableOfContents";
import { breadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { Icon } from "@/components/ui/Icon";
import { articleContent } from "@/content/guides/articles";
import { articlePath, getArticle, getArticles, GUIDES_PATH } from "@/lib/articles";
import { absoluteUrl, NOT_FOUND_METADATA, pageOpenGraph, SITE_NAME, SITE_OWNER } from "@/lib/site";
import { formatDate } from "@/lib/utils/format";

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const article = getArticle((await params).slug);
  if (!article) return NOT_FOUND_METADATA;
  const path = articlePath(article.slug);
  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: path },
    openGraph: {
      ...pageOpenGraph(path, { title: article.title, description: article.description }),
      type: "article",
      publishedTime: article.date,
      modifiedTime: article.updated,
      authors: [absoluteUrl("/about")],
    },
  };
}

export default async function ArticlePage({ params }: PageProps<"/guides/[slug]">) {
  const article = getArticle((await params).slug);
  if (!article) notFound();
  const load = articleContent[article.slug];
  if (!load)
    throw new Error(`Article "${article.slug}" isn't registered in content/guides/articles.`);
  const { default: Content } = await load();
  const path = articlePath(article.slug);
  const crumbs = [
    { name: "Guides", href: GUIDES_PATH },
    { name: article.title, href: path },
  ];

  return (
    <main className="flex-1">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: article.title,
            description: article.description,
            url: absoluteUrl(path),
            mainEntityOfPage: absoluteUrl(path),
            datePublished: article.date,
            dateModified: article.updated,
            image: absoluteUrl("/opengraph-image"),
            author: { "@type": "Person", name: SITE_OWNER.name, url: absoluteUrl("/about") },
            publisher: {
              "@type": "Organization",
              name: SITE_NAME,
              url: absoluteUrl("/"),
              logo: { "@type": "ImageObject", url: absoluteUrl("/icon.png") },
            },
          },
          breadcrumbJsonLd(crumbs),
        ]}
      />
      <PageHero crumbs={crumbs} title={article.title} description={article.description}>
        <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-zinc-600">
          <span className="flex items-center gap-1.5">
            <Icon name="calendar" className="size-4 text-accent" />
            Last updated <time dateTime={article.updated}>{formatDate(article.updated)}</time>
          </span>
          <span>By {SITE_OWNER.name}</span>
        </p>
      </PageHero>
      <div className="container-page py-12">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div id="guide" className="max-w-3xl min-w-0">
            <CalculatorCta article={article} />
            <article className="prose-content">
              <Content />
            </article>
            <CalculatorCta article={article} />
            <p className="mt-6 text-xs leading-5 text-zinc-500">
              For educational purposes only; not financial or tax advice. Check figures with the
              official sources linked above.
            </p>
            <AuthorBox article={article} />
          </div>
          <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
            <TableOfContents containerId="guide" />
          </aside>
        </div>
      </div>
    </main>
  );
}
