import type { Metadata } from "next";
import Link from "next/link";
import { ToolCard } from "@/components/layout/ToolCard";
import { Icon } from "@/components/ui/Icon";
import { tools } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="container-page flex-1 py-16 sm:py-24">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-sm font-semibold text-accent">404 error</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
          We couldn&rsquo;t find that page
        </h1>
        <p className="mt-4 text-lg text-zinc-600">
          The link may be old or mistyped. Try one of our calculators below or head back to the home
          page.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 font-semibold text-white hover:bg-accent-strong"
        >
          Go to the home page
          <Icon name="arrowRight" className="size-4" />
        </Link>
      </div>
      <ul className="mx-auto mt-14 flex max-w-4xl flex-wrap justify-center gap-5">
        {tools.slice(0, 3).map((t) => (
          <li key={t.slug} className="w-full sm:w-72">
            <ToolCard tool={t} headingLevel="h2" />
          </li>
        ))}
      </ul>
    </main>
  );
}
