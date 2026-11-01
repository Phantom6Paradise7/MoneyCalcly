import type { ReactNode } from "react";

interface ResultCardProps {
  label: string;
  value: ReactNode;
  /** Small supporting line under the value. */
  detail?: ReactNode;
  /** Primary result: accent background, larger value. */
  highlight?: boolean;
}

export function ResultCard({ label, value, detail, highlight = false }: ResultCardProps) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        highlight ? "border-accent bg-accent text-white" : "border-zinc-200 bg-white"
      }`}
    >
      <p className={`text-sm ${highlight ? "text-accent-soft" : "text-zinc-600"}`}>{label}</p>
      <p
        className={`mt-1 font-bold tracking-tight tabular-nums ${
          highlight ? "text-3xl" : "text-2xl text-zinc-900"
        }`}
      >
        {value}
      </p>
      {detail && (
        <p className={`mt-1 text-xs ${highlight ? "text-accent-soft" : "text-zinc-500"}`}>
          {detail}
        </p>
      )}
    </div>
  );
}
