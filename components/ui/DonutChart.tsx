interface Segment {
  label: string;
  value: number;
  /** Any CSS colour; use theme vars like "var(--color-accent)". */
  color: string;
  /** Pre-formatted value for the legend, e.g. "$20,000". */
  display: string;
}

/** Lightweight SVG donut with a legend. Decorative ring; the legend carries the data. */
export function DonutChart({
  segments,
  centerLabel,
}: {
  segments: Segment[];
  centerLabel?: string;
}) {
  const total = segments.reduce((s, x) => s + Math.max(0, x.value), 0);
  // Circle with circumference 100 so dash lengths are percentages.
  const radius = 100 / (2 * Math.PI);
  let offset = 25; // start at 12 o'clock

  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 42 42" className="size-28 shrink-0" aria-hidden="true">
        <circle cx="21" cy="21" r={radius} fill="none" stroke="#e4e4e7" strokeWidth="6" />
        {total > 0 &&
          segments.map((s) => {
            const pct = (Math.max(0, s.value) / total) * 100;
            const el = (
              <circle
                key={s.label}
                cx="21"
                cy="21"
                r={radius}
                fill="none"
                stroke={s.color}
                strokeWidth="6"
                strokeDasharray={`${pct} ${100 - pct}`}
                strokeDashoffset={offset}
              />
            );
            offset -= pct;
            return el;
          })}
        {centerLabel && (
          <text
            x="21"
            y="21"
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-zinc-700 text-[5px] font-semibold"
          >
            {centerLabel}
          </text>
        )}
      </svg>
      <ul className="space-y-2 text-sm">
        {segments.map((s) => (
          <li key={s.label} className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className="mt-1 size-3 shrink-0 rounded-sm"
              style={{ backgroundColor: s.color }}
            />
            <span>
              <span className="block text-zinc-600">{s.label}</span>
              <span className="font-semibold text-zinc-900 tabular-nums">
                {s.display}
                {total > 0 && (
                  <span className="ml-1 font-normal text-zinc-500">
                    ({Math.round((Math.max(0, s.value) / total) * 100)}%)
                  </span>
                )}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
