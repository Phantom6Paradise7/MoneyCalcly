import { EMBED_HEIGHT_KEY } from "./EmbedContext";

/** Starting height; the script below resizes the iframe to fit once the widget loads. */
export const EMBED_DEFAULT_HEIGHT = 1100;

/**
 * HTML another site pastes to embed a calculator: the iframe, plus a tiny optional script that
 * sizes it to the widget's reported height. The script only accepts messages from that iframe.
 */
export function embedSnippet(src: string, title: string): string {
  const safeTitle = title.replace(/"/g, "&quot;");
  return (
    `<iframe src="${src}" title="${safeTitle}" width="100%" height="${EMBED_DEFAULT_HEIGHT}" style="border:0;max-width:100%" loading="lazy"></iframe>\n` +
    `<script>(function(f){addEventListener("message",function(e){if(e.source===f.contentWindow&&e.data&&e.data.${EMBED_HEIGHT_KEY})f.style.height=e.data.${EMBED_HEIGHT_KEY}+"px"})})(document.currentScript.previousElementSibling)</script>`
  );
}
