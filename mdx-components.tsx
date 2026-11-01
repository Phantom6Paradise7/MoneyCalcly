import type { MDXComponents } from "mdx/types";
import Link from "next/link";

const components: MDXComponents = {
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
};

export function useMDXComponents(): MDXComponents {
  return components;
}
