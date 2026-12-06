"use client";

import { useContext, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { copyCalculatorHref, storedCalculatorParams } from "@/lib/calculator-sharing";
import { EmbedContext } from "./EmbedContext";

const button =
  "inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50";

/** "Copy link" constructs an explicit share; "Reset" clears the current calculation. */
export function CalculatorActions({
  onReset,
  showCopyLink = true,
}: {
  onReset: () => void;
  showCopyLink?: boolean;
}) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const embedOf = useContext(EmbedContext);

  async function copyLink() {
    // Inside an embed widget, share the full tool page (same inputs), not the bare widget URL.
    const url = new URL(window.location.href);
    const href = copyCalculatorHref(
      url,
      storedCalculatorParams(history.state, url.pathname),
      embedOf,
    );
    try {
      await navigator.clipboard.writeText(href);
      setCopyStatus("copied");
      setTimeout(() => setCopyStatus("idle"), 2000);
    } catch {
      setCopyStatus("error");
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {showCopyLink && (
        <button
          type="button"
          onClick={copyLink}
          className={button}
          title="The shared link includes your inputs. Share it only with intended recipients."
        >
          <Icon name={copyStatus === "copied" ? "check" : "link"} className="size-4 text-accent" />
          <span aria-live="polite">
            {copyStatus === "copied"
              ? "Link copied"
              : copyStatus === "error"
                ? "Copy unavailable"
                : "Copy link"}
          </span>
        </button>
      )}
      <button type="button" onClick={onReset} className={button}>
        <Icon name="reset" className="size-4 text-zinc-500" />
        Reset
      </button>
    </div>
  );
}
