import type { Country } from "@/lib/tools";

/** Display names: short where they're widely understood, full for Canada. */
export const COUNTRY_NAMES: Record<Country, string> = { US: "US", UK: "UK", CA: "Canada" };

// Simplified inline SVG flags (3:2). Emoji flags don't render on Windows, so we draw them.
const flags: Record<Country, React.ReactNode> = {
  US: (
    <>
      <rect width="24" height="16" fill="#fff" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} y={i * 2.46} width="24" height="1.23" fill="#b22234" />
      ))}
      <rect width="10.4" height="8.6" fill="#3c3b6e" />
    </>
  ),
  UK: (
    <>
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#fff" strokeWidth="3.2" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#c8102e" strokeWidth="1.2" />
      <path d="M12 0v16M0 8h24" stroke="#fff" strokeWidth="5" />
      <path d="M12 0v16M0 8h24" stroke="#c8102e" strokeWidth="3" />
    </>
  ),
  CA: (
    <>
      <rect width="24" height="16" fill="#fff" />
      <rect width="6" height="16" fill="#d52b1e" />
      <rect x="18" width="6" height="16" fill="#d52b1e" />
      <path
        d="M12 3.2l.9 1.8 1-.5-.3 2.2 1.4-1.3.4.9 1.3-.3-.5 1.6.6.3-2.3 1.9.3.9-2.3-.3v1.6h-.6v-1.6l-2.3.3.3-.9-2.3-1.9.6-.3-.5-1.6 1.3.3.4-.9 1.4 1.3-.3-2.2 1 .5z"
        fill="#d52b1e"
      />
    </>
  ),
};

export function CountryFlag({
  country,
  className = "h-3 w-[18px]",
}: {
  country: Country;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 16"
      className={`shrink-0 overflow-hidden rounded-[2px] ring-1 ring-zinc-900/10 ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      {flags[country]}
    </svg>
  );
}

/** Flag + country name, e.g. on tool cards. */
export function CountryBadge({ country }: { country: Country }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-zinc-100 px-1.5 py-0.5 text-xs font-medium text-zinc-700">
      <CountryFlag country={country} />
      {COUNTRY_NAMES[country]}
    </span>
  );
}
