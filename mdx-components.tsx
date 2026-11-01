import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { Callout } from "@/components/ui/Callout";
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
  // Internal links use client-side navigation; external ones open normally.
  a: ({ href = "", children, ...props }) =>
    href.startsWith("/") ? (
      <Link href={href} {...props}>
        {children}
      </Link>
    ) : (
      <a href={href} rel="noopener noreferrer" {...props}>
        {children}
      </a>
    ),
  Callout,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
