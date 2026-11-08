import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { GUIDES_PATH } from "@/lib/articles";
import { categoryPath, getActiveCategories } from "@/lib/tools";
import { Logo } from "./Logo";

export function Header() {
  return (
    <header className="relative z-40 border-b border-zinc-200/80 bg-white sm:sticky sm:top-0">
      <div className="container-page flex flex-col gap-1 py-3 sm:h-16 sm:flex-row sm:items-center sm:justify-between sm:py-0">
        <Logo />
        <div className="relative -mx-4 sm:mx-0">
          <nav aria-label="Main" className="overflow-x-auto px-4 sm:px-0">
            <ul className="flex w-max items-center gap-1 pr-10 text-sm font-medium whitespace-nowrap text-zinc-600 sm:w-auto sm:pr-0">
              {getActiveCategories().map((c) => (
                <li key={c.slug}>
                  <Link
                    href={categoryPath(c.slug)}
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-accent-soft hover:text-accent-strong"
                  >
                    <Icon name={c.slug} className="hidden size-4 text-accent sm:block" />
                    {c.name}
                  </Link>
                </li>
              ))}
              <li className="sm:ml-2 sm:border-l sm:border-zinc-200 sm:pl-2">
                <Link
                  href={GUIDES_PATH}
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-accent-soft hover:text-accent-strong"
                >
                  <Icon name="book" className="hidden size-4 text-accent sm:block" />
                  Guides
                </Link>
              </li>
              {/* About is in the footer too; hidden on phones to keep the bar short. */}
              <li className="hidden sm:block">
                <Link
                  href="/about"
                  className="block rounded-lg px-2.5 py-2 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                >
                  About
                </Link>
              </li>
            </ul>
          </nav>
          {/* Fades the right edge on phones so it's clear the category bar scrolls. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent sm:hidden"
          />
        </div>
      </div>
    </header>
  );
}
