"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { embedSnippet } from "./embedSnippet";

/** "Embed this calculator": reveals a copyable iframe snippet for the /embed widget. */
export function EmbedButton({ src, title }: { src: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const panelId = useId();
  const snippet = embedSnippet(src, title);

  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the snippet is selectable in the box.
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50"
      >
        <Icon name="code" className="size-4 text-accent" />
        Embed this calculator
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="mt-3 max-w-3xl rounded-2xl border border-zinc-200 bg-zinc-50 p-4"
      >
        <label htmlFor={`${panelId}-code`} className="text-sm font-semibold text-zinc-900">
          Copy this code into your website&rsquo;s HTML
        </label>
        <p className="mt-1 text-sm text-zinc-600">
          Free to use. The widget has no ads and links back to this page.
        </p>
        <textarea
          id={`${panelId}-code`}
          readOnly
          rows={5}
          value={snippet}
          onFocus={(e) => e.currentTarget.select()}
          className="mt-3 w-full resize-none rounded-lg border border-zinc-300 bg-white p-3 font-mono text-xs leading-5 text-zinc-800"
        />
        <button
          type="button"
          onClick={copy}
          className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-white hover:bg-accent-strong"
        >
          <Icon name={copied ? "check" : "code"} className="size-4" />
          <span aria-live="polite">{copied ? "Code copied" : "Copy code"}</span>
        </button>
      </div>
    </div>
  );
}
