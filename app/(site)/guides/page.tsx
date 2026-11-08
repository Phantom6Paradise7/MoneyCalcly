import type { Metadata } from "next";
import { ArticleCard } from "@/components/guides/ArticleParts";
import { PageHero } from "@/components/layout/PageHero";
import { breadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { articlePath, getArticles, GUIDES_PATH } from "@/lib/articles";
import { absoluteUrl, pageOpenGraph } from "@/lib/site";

const title = "Money Guides";
const description =
  "Plain-English guides to car budgets, paying off debt and take-home pay, each with worked examples and a calculator to try your own numbers.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: GUIDES_PATH },
  openGraph: pageOpenGraph(GUIDES_PATH, { title, description, defaultImage: true }),
};

export default function GuidesPage() {
  const articles = getArticles();
  const crumbs = [{ name: "Guides", href: GUIDES_PATH }];
  return (
    <main className="flex-1">
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: title,
            url: absoluteUrl(GUIDES_PATH),
            hasPart: articles.map((a) => ({
              "@type": "Article",
              headline: a.title,
              url: absoluteUrl(articlePath(a.slug)),
            })),
          },
        ]}
      />
      <PageHero crumbs={crumbs} title={title} description={description} />
      <div className="container-page py-12">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <li key={a.slug}>
              <ArticleCard article={a} headingLevel="h2" />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
