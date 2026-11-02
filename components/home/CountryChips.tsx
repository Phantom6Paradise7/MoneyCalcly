"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { COUNTRY_NAMES, CountryFlag } from "@/components/ui/CountryBadge";
import type { Country } from "@/lib/tools";

export interface CountryLinks {
  country: Country;
  links: { slug: string; name: string; href: string }[];
}

/** "By country" chips: each one toggles a list of that country's calculators. */
export function CountryChips({ countries }: { countries: CountryLinks[] }) {
  const id = useId();
  const [selected, setSelected] = useState<Country | null>(null);
  const current = countries.find((c) => c.country === selected);

  return (
    <div className="mt-8">
      <h3 className="text-sm font-semibold text-zinc-900">By country</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {countries.map(({ country, links }) => {
          const pressed = selected === country;
          return (
            <button
              key={country}
              type="button"
              aria-pressed={pressed}
              aria-controls={`${id}-panel`}
              onClick={() => setSelected(pressed ? null : country)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                pressed
                  ? "border-accent bg-accent-soft text-accent-strong"
                  : "border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400"
              }`}
            >
              <CountryFlag country={country} />
              {COUNTRY_NAMES[country]}
              <span className="text-xs text-zinc-500">{links.length}</span>
            </button>
          );
        })}
      </div>
      <div id={`${id}-panel`} aria-live="polite">
        {current && (
          <ul className="mt-4 grid gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 sm:grid-cols-2 lg:grid-cols-3">
            {current.links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  data-tool-click={l.slug}
                  className="block rounded-lg bg-white px-3 py-2.5 text-sm font-medium text-zinc-800 ring-1 ring-zinc-200 hover:text-accent-strong hover:ring-accent/40"
                >
                  {l.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
