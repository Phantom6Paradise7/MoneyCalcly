"use client";

import { createContext, useEffect, useRef, type ReactNode } from "react";

/** Set by /embed pages to the full tool page path, so "Copy link" shares that page. */
export const EmbedContext = createContext<string | null>(null);

/** Message the widget posts to its parent page; the embed snippet's script listens for it. */
export const EMBED_HEIGHT_KEY = "clearmoneyHeight";

/**
 * Wraps an embed widget: provides EmbedContext and reports the widget's height to the parent
 * page whenever it changes, so the iframe can fit its content instead of scrolling.
 */
export function EmbedProvider({ toolPath, children }: { toolPath: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.parent === window) return;
    const observer = new ResizeObserver(() => {
      window.parent.postMessage({ [EMBED_HEIGHT_KEY]: Math.ceil(el.offsetHeight) }, "*");
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <EmbedContext value={toolPath}>
      <div ref={ref} className="p-3 sm:p-4">
        {children}
      </div>
    </EmbedContext>
  );
}
