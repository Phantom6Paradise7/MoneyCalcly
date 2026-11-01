"use client";

import { useSyncExternalStore } from "react";

interface Heading {
  id: string;
  text: string;
}

const noop = () => () => {};

/**
 * "On this page" list built from the h2s inside `#${containerId}`. Reads the DOM after
 * hydration (JSON string snapshot keeps it stable), so the server renders nothing here.
 */
export function TableOfContents({ containerId }: { containerId: string }) {
  const json = useSyncExternalStore(
    noop,
    () =>
      JSON.stringify(
        [...document.querySelectorAll(`#${containerId} h2[id]`)].map((h) => ({
          id: h.id,
          text: h.textContent ?? "",
        })),
      ),
    () => "[]",
  );
  const headings = JSON.parse(json) as Heading[];
  if (headings.length === 0) return null;

  return (
    <nav aria-label="On this page" className="rounded-2xl border border-zinc-200 bg-white p-5">
      <p className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">On this page</p>
      <ul className="mt-3 space-y-1 border-l border-zinc-200 text-sm">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className="-ml-px block border-l-2 border-transparent py-1 pl-3 text-zinc-600 transition-colors hover:border-accent hover:text-accent-strong"
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
