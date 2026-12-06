import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { Callout } from "@/components/ui/Callout";
import { isCalculatorFragment } from "@/lib/calculator-sharing";
import { nodeText, slugify } from "@/lib/utils/slugify";

const components: MDXComponents = {
  // Headings get ids so the table of contents and shared anchor links work.
  h2: ({ children, ...props }) => (
    <h2 id={slugify(nodeText(children))} {...props}>
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3 id={slugify(nodeText(children))} {...props}>
      {children}
    </h3>
  ),
  // Calculator presets use native anchors so same-page clicks trigger hashchange.
  a: ({ href = "", children, ...props }) =>
    href.startsWith("/") && !isCalculatorFragment(href.match(/#.*$/)?.[0] ?? "") ? (
      <Link href={href} {...props}>
        {children}
      </Link>
    ) : (
      <a href={href} rel="noopener noreferrer" {...props}>
        {children}
      </a>
    ),
  // Wide guide tables scroll sideways on phones instead of widening the page.
  table: ({ children, ...props }) => (
    <div className="my-6 overflow-x-auto" role="region" aria-label="Table" tabIndex={0}>
      <table {...props} style={{ margin: 0 }}>
        {children}
      </table>
    </div>
  ),
  Callout,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
