import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { GUIDES_PATH } from "@/lib/articles";
import { categoryPath, getActiveCategories } from "@/lib/tools";
import { Logo } from "./Logo";

export function Header() {
  return (
    <header className="relative z-40 border-b border-zinc-200/80 bg-white lg:sticky lg:top-0">
      <div className="container-page flex flex-col gap-1 py-3 lg:h-16 lg:flex-row lg:items-center lg:justify-between lg:py-0">
        <Logo />
        <div className="relative -mx-4 min-w-0 lg:mx-0">
          <nav aria-label="Main" className="overflow-x-auto px-4 lg:px-0">
            <ul className="flex w-max items-center gap-1 pr-10 text-sm font-medium whitespace-nowrap text-zinc-600 lg:w-auto lg:pr-0">
              {getActiveCategories().map((c) => (
                <li key={c.slug}>
                  <Link
                    href={categoryPath(c.slug)}
                    prefetch={false}
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-accent-soft hover:text-accent-strong"
                  >
                    <Icon name={c.slug} className="hidden size-4 text-accent lg:block" />
                    {c.name}
                  </Link>
                </li>
              ))}
              <li className="lg:ml-2 lg:border-l lg:border-zinc-200 lg:pl-2">
                <Link
                  href={GUIDES_PATH}
                  prefetch={false}
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-accent-soft hover:text-accent-strong"
                >
                  <Icon name="book" className="hidden size-4 text-accent lg:block" />
                  Guides
                </Link>
              </li>
              {/* About is also linked in the footer. */}
              <li className="hidden lg:block">
                <Link
                  href="/about"
                  prefetch={false}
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
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent lg:hidden"
          />
        </div>
      </div>
    </header>
  );
}
