import { CountryFlag, COUNTRY_NAMES } from "@/components/ui/CountryBadge";
import { INFLATION_LAST_UPDATED, LATEST_INFLATION } from "@/lib/data/inflation-latest";
import { formatDate } from "@/lib/utils/format";

/** "Latest inflation rate" box on the inflation calculator page (data: lib/data/inflation-latest). */
export function LatestInflationBox() {
  return (
    <section
      aria-labelledby="latest-inflation"
      className="mt-6 max-w-3xl rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs sm:p-5"
    >
      <h2 id="latest-inflation" className="text-sm font-semibold text-zinc-900">
        Latest inflation rate
      </h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-3">
        {LATEST_INFLATION.map((i) => (
          <li key={i.country} className="rounded-xl bg-zinc-50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-600">
              <CountryFlag country={i.country} />
              {COUNTRY_NAMES[i.country]}
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 tabular-nums">
              {i.rate}%
            </p>
            <p className="text-xs leading-5 text-zinc-600">
              12 months to {i.period}
              <br />
              <a
                href={i.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-accent hover:underline"
              >
                {i.agency}
              </a>
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-zinc-500">
        Rates use the latest available 12-month CPI comparison for each country. Last updated{" "}
        <time dateTime={INFLATION_LAST_UPDATED}>{formatDate(INFLATION_LAST_UPDATED)}</time>.
      </p>
    </section>
  );
}
