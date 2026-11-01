import Link from "next/link";
import { categories } from "@/lib/tools";

// Full home page (tools per category) is built in Prompt 3.
export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12">
      <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
        Free money calculators you can trust
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-zinc-600">
        Work out loan payments, mortgage costs, take-home pay and savings growth in seconds. No
        sign-up, and nothing you type leaves your browser.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <li key={c.slug}>
            <Link
              href={`/${c.slug}`}
              className="block h-full rounded-xl border border-zinc-200 p-5 transition-colors hover:border-accent hover:bg-accent-soft"
            >
              <h2 className="font-semibold text-zinc-900">{c.name} calculators</h2>
              <p className="mt-1 text-sm text-zinc-600">{c.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
