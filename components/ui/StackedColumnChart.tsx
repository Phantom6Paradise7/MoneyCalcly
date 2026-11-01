"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CHART_HEIGHT } from "./chartConfig";

export interface ChartSeries {
  key: string;
  label: string;
  color: string;
}

export interface ChartRow {
  label: string;
  /** One value per series, in series order (stacked bottom → top). */
  values: number[];
  /** Longer label for the tooltip (defaults to `label`), e.g. axis "5" → "Month 5". */
  tooltip?: string;
}

const PLOT_HEIGHT = 240;
const MARGIN = { top: 10, right: 8, bottom: 28, left: 56 };
const GAP = 2; // surface gap between stacked segments
const MAX_BAR = 24;

function niceStep(max: number, ticks: number): number {
  const raw = max / ticks;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const n = raw / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * pow;
}

/** Top-rounded bar path; square at the bottom (baseline side). */
function columnPath(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.min(r, w / 2, h);
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

export default function StackedColumnChart({
  title,
  series,
  rows,
  formatValue,
  formatAxis,
  grouped = false,
}: {
  /** Accessible name; the visible heading lives with the caller. */
  title: string;
  /** Draw series side by side (to compare them) instead of stacked (to show a total). */
  grouped?: boolean;
  series: ChartSeries[];
  rows: ChartRow[];
  formatValue: (n: number) => string;
  formatAxis: (n: number) => string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);

  const plotW = Math.max(0, width - MARGIN.left - MARGIN.right);
  const totals = rows.map((r) =>
    grouped ? Math.max(0, ...r.values) : r.values.reduce((s, v) => s + Math.max(0, v), 0),
  );
  const step = niceStep(Math.max(1, ...totals), 4);
  const yMax = Math.ceil(Math.max(1, ...totals) / step) * step;
  const ticks = Array.from({ length: Math.round(yMax / step) + 1 }, (_, i) => i * step);
  const y = (v: number) => MARGIN.top + PLOT_HEIGHT - (v / yMax) * PLOT_HEIGHT;

  const band = rows.length ? plotW / rows.length : 0;
  const barW = grouped
    ? Math.max(2, Math.min(MAX_BAR, (band - GAP * (series.length + 1)) / series.length))
    : Math.max(2, Math.min(MAX_BAR, band - GAP));
  const labelEvery = Math.max(1, Math.ceil(36 / Math.max(band, 1)));

  function onKeyDown(e: KeyboardEvent) {
    if (!rows.length) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const dir = e.key === "ArrowRight" ? 1 : -1;
      setActive((a) =>
        Math.min(rows.length - 1, Math.max(0, (a ?? (dir > 0 ? -1 : rows.length)) + dir)),
      );
    }
  }

  const activeRow = active !== null ? rows[active] : null;
  const tooltipLeft =
    active !== null ? Math.min(Math.max(MARGIN.left + band * (active + 0.5), 104), width - 104) : 0;

  return (
    <div style={{ height: CHART_HEIGHT }}>
      {series.length > 1 && (
        <ul
          className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-600"
          aria-hidden="true"
        >
          {series.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
              {s.label}
            </li>
          ))}
        </ul>
      )}
      <div ref={ref} className="relative">
        {width > 0 && (
          <svg
            width={width}
            height={PLOT_HEIGHT + MARGIN.top + MARGIN.bottom}
            role="img"
            aria-label={`${title}. Use the left and right arrow keys to read each column, or open the table below.`}
            tabIndex={0}
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
            onPointerLeave={() => setActive(null)}
            className="overflow-visible outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            {ticks.map((t) => (
              <g key={t}>
                <line
                  x1={MARGIN.left}
                  x2={width - MARGIN.right}
                  y1={y(t)}
                  y2={y(t)}
                  stroke="#e4e4e7"
                  strokeWidth={1}
                  shapeRendering="crispEdges"
                />
                <text
                  x={MARGIN.left - 8}
                  y={y(t)}
                  textAnchor="end"
                  dominantBaseline="central"
                  className="fill-zinc-500 text-[11px] tabular-nums"
                >
                  {formatAxis(t)}
                </text>
              </g>
            ))}

            {rows.map((row, i) => {
              const groupW = series.length * barW + (series.length - 1) * GAP;
              const x = MARGIN.left + band * i + (band - (grouped ? groupW : barW)) / 2;
              let base = 0;
              const top = row.values.reduce((last, v, si) => (v > 0 ? si : last), -1);
              return (
                <g key={row.label} opacity={active === null || active === i ? 1 : 0.55}>
                  {row.values.map((v, si) => {
                    if (v <= 0) return null;
                    if (grouped) {
                      const h = y(0) - y(v);
                      return (
                        <path
                          key={series[si].key}
                          d={columnPath(x + si * (barW + GAP), y(v), barW, h, 4)}
                          fill={series[si].color}
                        />
                      );
                    }
                    const y0 = y(base);
                    base += v;
                    const y1 = y(base);
                    // Leave a surface gap under every segment except the first.
                    const h = Math.max(0, y0 - y1 - (si > 0 && y0 < y(0) ? GAP : 0));
                    return (
                      <path
                        key={series[si].key}
                        d={
                          si === top
                            ? columnPath(x, y1, barW, h, 4)
                            : `M${x},${y1}h${barW}v${h}h${-barW}Z`
                        }
                        fill={series[si].color}
                      />
                    );
                  })}
                  {(i % labelEvery === 0 || i === rows.length - 1) &&
                    (i === rows.length - 1 || rows.length - 1 - i >= labelEvery) && (
                      <text
                        x={MARGIN.left + band * (i + 0.5)}
                        y={MARGIN.top + PLOT_HEIGHT + 18}
                        textAnchor="middle"
                        className="fill-zinc-500 text-[11px] tabular-nums"
                      >
                        {row.label}
                      </text>
                    )}
                  {/* Hit target: the whole band, bigger than the mark. */}
                  <rect
                    x={MARGIN.left + band * i}
                    y={MARGIN.top}
                    width={band}
                    height={PLOT_HEIGHT}
                    fill="transparent"
                    onPointerEnter={() => setActive(i)}
                    onPointerDown={() => setActive(i)}
                  />
                </g>
              );
            })}
            <line
              x1={MARGIN.left}
              x2={width - MARGIN.right}
              y1={y(0)}
              y2={y(0)}
              stroke="#a1a1aa"
              strokeWidth={1}
              shapeRendering="crispEdges"
            />
          </svg>
        )}

        {activeRow && (
          <div
            role="status"
            className="pointer-events-none absolute top-0 z-10 w-52 -translate-x-1/2 rounded-lg border border-zinc-200 bg-white p-2.5 text-xs shadow-lg"
            style={{ left: tooltipLeft }}
          >
            <p className="font-medium text-zinc-500">{activeRow.tooltip ?? activeRow.label}</p>
            <ul className="mt-1 space-y-1">
              {series.map((s, si) => (
                <li key={s.key} className="flex items-center gap-2">
                  <span className="h-0.5 w-3 rounded" style={{ backgroundColor: s.color }} />
                  <span className="font-semibold text-zinc-900 tabular-nums">
                    {formatValue(activeRow.values[si])}
                  </span>
                  <span className="truncate text-zinc-500">{s.label}</span>
                </li>
              ))}
              {series.length > 1 && !grouped && (
                <li className="border-t border-zinc-100 pt-1 font-semibold text-zinc-900 tabular-nums">
                  {formatValue(activeRow.values.reduce((a, b) => a + b, 0))} total
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
