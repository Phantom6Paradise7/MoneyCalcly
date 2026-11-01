import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import { categoryPath, getActiveCategories } from "@/lib/tools";

export function Header() {
  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-zinc-900"
        >
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-md bg-accent text-sm text-white"
          >
            $
          </span>
          {SITE_NAME}
        </Link>
        <nav
          aria-label="Calculator categories"
          className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"
        >
          <ul className="flex justify-between gap-1 text-sm font-medium whitespace-nowrap text-zinc-600 sm:justify-start">
            {getActiveCategories().map((c) => (
              <li key={c.slug}>
                <Link
                  href={categoryPath(c.slug)}
                  className="block rounded-md px-2 py-2 hover:bg-accent-soft hover:text-accent-strong sm:px-3"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
