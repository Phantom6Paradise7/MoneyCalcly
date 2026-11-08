import Link from "next/link";
import { CountryBadge } from "@/components/ui/CountryBadge";
import { countryVersions } from "@/lib/related";
import { getRelatedTools, getTool, type Tool, toolPath } from "@/lib/tools";
import { ToolCard } from "./ToolCard";

/**
 * "Related calculators" at the bottom of every calculator page: 6 tools from lib/related.ts,
 * linked by name, plus the same calculator for other countries when one exists.
 */
export function RelatedCalculators({ tool }: { tool: Pick<Tool, "slug"> }) {
  const related = getRelatedTools(tool);
  const versions = countryVersions(tool.slug)
    .map(getTool)
    .filter((t): t is Tool => t !== undefined);
  if (related.length === 0) return null;
  return (
    <section aria-labelledby="related" className="mt-16">
      <h2 id="related" className="text-2xl font-bold tracking-tight text-zinc-900">
        Related calculators
      </h2>
      <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((t) => (
          <li key={t.slug}>
            <ToolCard tool={t} />
          </li>
        ))}
      </ul>
      {versions.length > 0 && (
        <p className="mt-5 flex flex-wrap items-center gap-2 text-sm text-zinc-600">
          <span>Also for another country:</span>
          {versions.map((t) => (
            <Link
              key={t.slug}
              href={toolPath(t)}
              className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
            >
              {t.country && <CountryBadge country={t.country} />}
              {t.name}
            </Link>
          ))}
        </p>
      )}
    </section>
  );
}
