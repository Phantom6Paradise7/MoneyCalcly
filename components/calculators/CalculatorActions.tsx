"use client";

import { useContext, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { EmbedContext } from "./EmbedContext";

const button =
  "inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50";

/** "Copy link" (URL already holds the inputs) and "Reset" buttons for a calculator. */
export function CalculatorActions({ onReset }: { onReset: () => void }) {
  const [copied, setCopied] = useState(false);
  const embedOf = useContext(EmbedContext);

  async function copyLink() {
    // Inside an embed widget, share the full tool page (same inputs), not the bare widget URL.
    const href = embedOf
      ? `${window.location.origin}${embedOf}${window.location.search}`
      : window.location.href;
    try {
      await navigator.clipboard.writeText(href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked (permissions, http); the URL bar still has the link.
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={copyLink} className={button}>
        <Icon name={copied ? "check" : "link"} className="size-4 text-accent" />
        <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
      </button>
      <button type="button" onClick={onReset} className={button}>
        <Icon name="reset" className="size-4 text-zinc-500" />
        Reset
      </button>
    </div>
  );
}
