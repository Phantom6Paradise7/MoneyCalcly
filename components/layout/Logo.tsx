import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

/**
 * Brand mark: a white "$" in a rounded accent square. Same drawing as app/icon.svg, from which
 * every favicon is generated (npm run icons); lib/brand.test.ts keeps the two in sync.
 */
export const MARK_PATHS = {
  bar: "M16 5v22",
  s: "M21 10.6C20 9.1 18.2 8.3 16 8.3c-2.9 0-4.9 1.5-4.9 3.7 0 5.2 10.1 2.8 10.1 8 0 2.3-2.1 3.7-5.2 3.7-2.3 0-4.2-.9-5.3-2.4",
};

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="7" fill="var(--color-accent)" />
      <path d={MARK_PATHS.bar} stroke="#fff" strokeWidth="2.75" strokeLinecap="round" />
      <path
        d={MARK_PATHS.s}
        fill="none"
        stroke="#fff"
        strokeWidth="3.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link
      href="/"
      aria-label={`${SITE_NAME} home`}
      className="flex items-center gap-2.5 text-lg tracking-tight"
    >
      <LogoMark />
      {/* "ClearMoney" carries the brand (bold, accent); "Calcs" is the lighter descriptor. */}
      <span>
        <span className={`font-bold ${inverted ? "text-teal-300" : "text-accent"}`}>
          ClearMoney
        </span>{" "}
        <span className={`font-normal ${inverted ? "text-zinc-300" : "text-zinc-600"}`}>Calcs</span>
      </span>
    </Link>
  );
}
