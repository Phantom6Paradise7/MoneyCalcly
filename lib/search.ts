// Data for the home page search box and "By country" chips, derived from the registry.
import type { CountryLinks } from "@/components/home/CountryChips";
import type { SearchEntry } from "@/components/home/ToolSearch";
import { COUNTRY_NAMES } from "@/components/ui/CountryBadge";
import {
  type Country,
  getCategory,
  PAYCHECK_TOOL,
  paycheckStatePath,
  paycheckStates,
  toolPath,
  tools,
} from "./tools";

const COUNTRIES: Country[] = ["US", "UK", "CA"];

export function searchEntries(): SearchEntry[] {
  const toolEntries = tools.map((t) => {
    const category = getCategory(t.category)!;
    const country = t.country ? COUNTRY_NAMES[t.country] : "";
    return {
      slug: t.slug,
      name: t.name,
      href: toolPath(t),
      detail: country ? `${category.name} · ${country}` : category.name,
      terms: [t.name, ...t.keywords, category.name, country, t.country === "CA" ? "canadian" : ""]
        .join(" ")
        .toLowerCase(),
    };
  });
  const stateEntries = paycheckStates.map((s) => ({
    slug: `${PAYCHECK_TOOL}/${s.slug}`,
    name: `${s.name} Paycheck Calculator`,
    href: paycheckStatePath(s.slug),
    detail: "Salary · US",
    terms: `${s.name} paycheck calculator take home pay salary after tax us state`.toLowerCase(),
  }));
  return [...toolEntries, ...stateEntries];
}

/** Each country's tools; the US list also links every paycheck state page. */
export function countryLinks(): CountryLinks[] {
  return COUNTRIES.map((country) => ({
    country,
    links: [
      ...tools
        .filter((t) => t.country === country)
        .map((t) => ({ slug: t.slug, name: t.name, href: toolPath(t) })),
      ...(country === "US"
        ? paycheckStates.map((s) => ({
            slug: `${PAYCHECK_TOOL}/${s.slug}`,
            name: `${s.name} Paycheck Calculator`,
            href: paycheckStatePath(s.slug),
          }))
        : []),
    ],
  }));
}
