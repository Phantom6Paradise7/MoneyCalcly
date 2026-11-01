import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { categoryPath, getActiveCategories } from "@/lib/tools";
import { Logo } from "./Logo";

export function Header() {
  return (
    <header className="relative z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75 sm:sticky sm:top-0">
      <div className="container-page flex flex-col gap-1 py-3 sm:h-16 sm:flex-row sm:items-center sm:justify-between sm:py-0">
        <Logo />
        <nav aria-label="Main" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex items-center gap-1 text-sm font-medium whitespace-nowrap text-zinc-600">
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
            {/* About is in the footer too; hidden on phones so all five categories fit at 375px. */}
            <li className="ml-auto hidden sm:ml-2 sm:block sm:border-l sm:border-zinc-200 sm:pl-2">
              <Link
                href="/about"
                className="block rounded-lg px-2.5 py-2 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
              >
                About
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
