import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import { categoryPath, getActiveCategories, getTool, POPULAR_TOOLS, toolPath } from "@/lib/tools";
import { Logo } from "./Logo";

const infoLinks = [
  { href: "/guides", label: "Guides" },
  { href: "/about", label: "About us" },
  { href: "/updates", label: "Site updates" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
];

// Fixed at build time in next.config.ts. Reading the clock while rendering would need a cached
// component with a revalidate period, which turns every page into ISR instead of plain static.
const COPYRIGHT_YEAR = process.env.BUILD_YEAR;

const linkClass = "text-zinc-400 transition-colors hover:text-white";

export function Footer() {
  return (
    <footer className="mt-24 bg-zinc-950 text-sm text-zinc-400">
      <div className="container-page grid grid-cols-2 gap-x-6 gap-y-10 py-14 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="col-span-2 max-w-sm lg:col-span-1">
          <Logo inverted />
          <p className="mt-4 leading-6">
            Free, private money calculators with plain-English guides. Every formula is tested
            against known results before it goes live.
          </p>
        </div>
        <nav aria-label="Popular calculators">
          <p className="font-semibold text-white">Popular calculators</p>
          <ul className="mt-4 space-y-2.5">
            {POPULAR_TOOLS.map((slug) => getTool(slug)!).map((t) => (
              <li key={t.slug}>
                <Link href={toolPath(t)} className={linkClass}>
                  {t.name}
                  {t.country === "US" && " (US)"}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Calculator categories">
          <p className="font-semibold text-white">Categories</p>
          <ul className="mt-4 space-y-2.5">
            {getActiveCategories().map((c) => (
              <li key={c.slug}>
                <Link href={categoryPath(c.slug)} className={linkClass}>
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Site information">
          <p className="font-semibold text-white">Company</p>
          <ul className="mt-4 space-y-2.5">
            {infoLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={linkClass}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs leading-5 text-zinc-400 sm:flex-row sm:justify-between sm:gap-8">
          <p className="max-w-3xl">
            Calculators and guides are for educational purposes only and are not financial, tax or
            legal advice. Results are estimates; confirm figures with your lender or a qualified
            professional.
          </p>
          <p className="shrink-0">
            © {COPYRIGHT_YEAR} {SITE_NAME}
          </p>
        </div>
      </div>
    </footer>
  );
}
