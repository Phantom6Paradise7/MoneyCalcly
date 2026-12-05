import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { type Article, articlePath } from "@/lib/articles";
import { SITE_OWNER } from "@/lib/site";
import { getTool, type Tool, toolPath } from "@/lib/tools";
import { formatDate } from "@/lib/utils/format";

/** Prominent link from an article to its main calculator (and any others it relates to). */
export function CalculatorCta({ article }: { article: Article }) {
  const tools = article.relatedCalculators.map(getTool).filter((t): t is Tool => t !== undefined);
  const [main, ...others] = tools;
  if (!main) return null;
  return (
    <aside
      aria-label="Calculator"
      className="my-8 rounded-2xl border border-accent/20 bg-accent-soft p-5 sm:p-6"
    >
      <p className="text-sm font-semibold text-accent-strong">Try it with your own numbers</p>
      <p className="mt-1 text-lg font-bold text-zinc-900">{main.name}</p>
      <p className="mt-1 text-sm leading-6 text-zinc-700">{main.description}</p>
      <Link
        href={toolPath(main)}
        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-strong"
      >
        Open the {main.name}
        <Icon name="arrowRight" className="size-4" />
      </Link>
      {others.length > 0 && (
        <p className="mt-3 text-sm text-zinc-700">
          Also useful:{" "}
          {others.map((t, i) => (
            <span key={t.slug}>
              {i > 0 && ", "}
              <Link href={toolPath(t)} className="font-medium text-accent hover:underline">
                {t.name}
              </Link>
            </span>
          ))}
        </p>
      )}
    </aside>
  );
}

/** Who wrote the article, with a link to the About page. */
export function AuthorBox({ article }: { article: Article }) {
  return (
    <aside
      aria-label="About the author"
      className="mt-12 flex gap-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-5"
    >
      <span
        aria-hidden="true"
        className="grid size-11 shrink-0 place-items-center rounded-full bg-accent font-bold text-white"
      >
        {SITE_OWNER.name.charAt(0)}
      </span>
      <div className="text-sm leading-6 text-zinc-700">
        <p className="font-semibold text-zinc-900">Written by {SITE_OWNER.name}</p>
        <p>
          {SITE_OWNER.name} is {SITE_OWNER.role} based in {SITE_OWNER.location} who builds and
          checks every calculator on this site. Figures come from the sources linked in the article.{" "}
          <Link href="/about" className="font-medium text-accent hover:underline">
            About us
          </Link>
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Published <time dateTime={article.date}>{formatDate(article.date)}</time> · Last updated{" "}
          <time dateTime={article.updated}>{formatDate(article.updated)}</time>
        </p>
      </div>
    </aside>
  );
}

/** Card linking to an article (guides index, calculator pages). */
export function ArticleCard({
  article,
  headingLevel = "h3",
}: {
  article: Article;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <Link
      href={articlePath(article.slug)}
      prefetch={false}
      className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 transition-colors hover:border-accent/40"
    >
      <span className="flex items-center gap-1.5 text-xs font-medium text-accent">
        <Icon name="book" className="size-4" />
        Guide
      </span>
      <Heading className="mt-2 font-semibold text-zinc-900 group-hover:text-accent-strong">
        {article.title}
      </Heading>
      <span className="mt-1.5 flex-1 text-sm leading-6 text-zinc-600">{article.description}</span>
      <span className="mt-3 text-xs text-zinc-500">
        Updated <time dateTime={article.updated}>{formatDate(article.updated)}</time>
      </span>
    </Link>
  );
}

/** "Guides" section on a calculator page; renders nothing when no article relates to the tool. */
export function RelatedGuides({ articles }: { articles: Article[] }) {
  if (articles.length === 0) return null;
  return (
    <section aria-labelledby="related-guides" className="mt-14 max-w-3xl">
      <h2 id="related-guides" className="text-2xl font-bold tracking-tight text-zinc-900">
        Related financial guides
      </h2>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2">
        {articles.map((a) => (
          <li key={a.slug}>
            <ArticleCard article={a} />
          </li>
        ))}
      </ul>
    </section>
  );
}
