import type { Metadata } from "next";
import Link from "next/link";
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
        <div className="prose-content mt-14 max-w-3xl">
          <h2>How our guides are written</h2>
          <p>
            Each guide answers a question people ask when they make a money decision, such as how
            much car they can afford or how much interest a mortgage costs. We work through real
            examples with the same formulas our calculators use, and automated tests recalculate
            every figure in a guide so it can&rsquo;t drift from the calculator.
          </p>
          <p>
            Tax rules, limits and consumer protections come from official sources, such as the IRS,
            the Consumer Financial Protection Bureau and the Federal Reserve, linked where we use
            them. Interest rates in examples are illustrations, not current market rates. Each guide
            shows the date it was last updated, and changes are listed on our{" "}
            <Link href="/updates">site updates</Link> page.
          </p>
          <p>
            Guides are for education, not personal financial advice. For decisions that matter,
            check the figures with your lender, employer or a qualified professional.
          </p>
        </div>
      </div>
    </main>
  );
}
