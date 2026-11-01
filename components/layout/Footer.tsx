import Link from "next/link";
import { cacheLife } from "next/cache";
import { SITE_NAME } from "@/lib/site";
import { categoryPath, getActiveCategories } from "@/lib/tools";

const infoLinks = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
];

// The current year is time-dependent, so it must be cached to stay in the static shell.
async function CopyrightYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export function Footer() {
  return (
    <footer className="mt-16 border-t border-zinc-200 bg-zinc-50">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 text-sm sm:grid-cols-3">
        <div>
          <p className="font-semibold text-zinc-900">{SITE_NAME}</p>
          <p className="mt-2 text-zinc-600">
            Free money calculators. Results are estimates for educational purposes, not financial
            advice.
          </p>
        </div>
        <nav aria-label="Calculator categories">
          <p className="font-semibold text-zinc-900">Calculators</p>
          <ul className="mt-2 space-y-1">
            {getActiveCategories().map((c) => (
              <li key={c.slug}>
                <Link href={categoryPath(c.slug)} className="text-zinc-600 hover:text-accent">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Site information">
          <p className="font-semibold text-zinc-900">Company</p>
          <ul className="mt-2 space-y-1">
            {infoLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-zinc-600 hover:text-accent">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-zinc-200">
        <p className="mx-auto max-w-5xl px-4 py-4 text-xs text-zinc-500">
          © <CopyrightYear /> {SITE_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
