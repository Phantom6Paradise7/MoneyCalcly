import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

/** Brand mark: rising bars in a rounded square. Same drawing as app/icon.svg. */
export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="8" fill="var(--color-accent)" />
      <rect x="8" y="17" width="4" height="7" rx="1.5" fill="#fff" opacity=".7" />
      <rect x="14" y="13" width="4" height="11" rx="1.5" fill="#fff" opacity=".85" />
      <rect x="20" y="8" width="4" height="16" rx="1.5" fill="#fff" />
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
