"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { trackEvent } from "@/lib/tracking";
import { useEffect, useId, useMemo, useState, useSyncExternalStore } from "react";

export interface SearchEntry {
  /** Tool slug (or "paycheck-calculator/<state>" for state pages), sent with tool_click. */
  slug: string;
  name: string;
  href: string;
  /** Category or country shown under the name. */
  detail: string;
  /** Lowercase text to match: name, keywords, category, country. */
  terms: string;
}

const MAX_RESULTS = 8;

const noSubscribe = () => () => {};
const readUrlQuery = () => new URLSearchParams(window.location.search).get("q") ?? "";

/** Every word must match; tools whose name starts with or contains the query rank first. */
export function searchTools(entries: SearchEntry[], query: string): SearchEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const words = q.split(/\s+/);
  const score = (e: SearchEntry) => {
    const name = e.name.toLowerCase();
    if (name.startsWith(q)) return 0;
    if (name.includes(q)) return 1;
    return 2;
  };
  return entries
    .filter((e) => words.every((w) => e.terms.includes(w)))
    .sort((a, b) => score(a) - score(b))
    .slice(0, MAX_RESULTS);
}

/** Records a click on a tool link in GA4 (skipped when GA isn't loaded or tracking is off). */
export function trackToolClick(slug: string, source: string) {
  trackEvent("tool_click", { slug, source });
}

/** "Find a calculator…" combobox: filters tools client-side and lists matches in a dropdown. */
export function ToolSearch({ entries }: { entries: SearchEntry[] }) {
  const id = useId();
  const listId = `${id}-list`;
  const router = useRouter();
  // A shared search URL (/?q=mortgage) pre-fills the box until the user types.
  const urlQuery = useSyncExternalStore(noSubscribe, readUrlQuery, () => "");
  const [typed, setTyped] = useState<string | null>(null);
  const query = typed ?? urlQuery;
  const [focused, setFocused] = useState<boolean | null>(null);
  // Open while focused, or on load when the URL carried a query.
  const open = focused ?? urlQuery !== "";
  const setOpen = (value: boolean) => setFocused(value);
  const setQuery = setTyped;
  const [active, setActive] = useState(-1);
  const results = useMemo(() => searchTools(entries, query), [entries, query]);

  function choose(entry: SearchEntry) {
    trackToolClick(entry.slug, "search");
    setOpen(false);
    router.push(entry.href);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" && results.length > 0) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp" && results.length > 0) {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && open) {
      const entry = results[active] ?? results[0];
      if (entry) {
        e.preventDefault();
        choose(entry);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  }

  const showList = open && query.trim() !== "";

  return (
    <div className="relative mt-6 max-w-xl">
      <label htmlFor={id} className="text-sm font-medium text-zinc-700">
        Find a calculator
      </label>
      <div className="relative mt-1.5">
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-zinc-400"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id={id}
          type="search"
          role="combobox"
          aria-expanded={showList && results.length > 0}
          aria-controls={showList && results.length > 0 ? listId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={
            showList && active >= 0 && active < results.length ? `${listId}-${active}` : undefined
          }
          autoComplete="off"
          placeholder="e.g. mortgage, paycheck"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className="w-full rounded-xl border border-zinc-300 bg-white py-3 pr-4 pl-11 text-base text-zinc-900 shadow-sm placeholder:text-zinc-500 focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
        />
      </div>
      {showList && results.length === 0 && (
        <p
          role="status"
          className="absolute inset-x-0 top-full z-30 mt-2 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-600 shadow-xl"
        >
          No calculators match &ldquo;{query.trim()}&rdquo;.
        </p>
      )}
      {showList && results.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Matching calculators"
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-80 overflow-y-auto rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl"
        >
          {results.map((r, i) => (
            <li key={r.href} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
              <Link
                href={r.href}
                prefetch={false}
                tabIndex={-1}
                // Keep focus in the input so onBlur doesn't close the list before the click.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  trackToolClick(r.slug, "search");
                  setOpen(false);
                }}
                className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm ${
                  i === active
                    ? "bg-accent-soft text-accent-strong"
                    : "text-zinc-800 hover:bg-zinc-50"
                }`}
              >
                <span className="font-medium">{r.name}</span>
                <span className="shrink-0 text-xs text-zinc-500">{r.detail}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Sends tool_click for any home-page link marked with data-tool-click="<slug>". */
export function TrackToolClicks() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const link = (e.target as Element | null)?.closest<HTMLElement>("[data-tool-click]");
      if (link?.dataset.toolClick) trackToolClick(link.dataset.toolClick, "home");
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
