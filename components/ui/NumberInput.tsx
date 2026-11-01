"use client";

import { useId, useState } from "react";
import { formatNumber, parseNumber } from "@/lib/utils/format";

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  /** Shown inside the field on the left, e.g. "$". */
  prefix?: string;
  /** Shown inside the field on the right, e.g. "%" or "years". */
  suffix?: string;
  min?: number;
  max?: number;
  /** Allowed decimal places; 0 for whole numbers. */
  decimals?: number;
  hint?: string;
  id?: string;
}

function toText(value: number, decimals: number): string {
  if (!Number.isFinite(value)) return "";
  return decimals === 0 ? formatNumber(value) : String(value);
}

/**
 * Text input with numeric keyboard. Keeps the raw text while typing (so "6." or "" are
 * allowed) and reports a parsed number upward; out-of-range values show an error.
 */
export function NumberInput({
  label,
  value,
  onChange,
  prefix,
  suffix,
  min,
  max,
  decimals = 2,
  hint,
  id,
}: NumberInputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [text, setText] = useState(() => toText(value, decimals));
  const [prevValue, setPrevValue] = useState(value);

  // Value changed from outside (reset, URL params): resync the text.
  if (value !== prevValue) {
    setPrevValue(value);
    if (parseNumber(text) !== value) setText(toText(value, decimals));
  }

  const parsed = parseNumber(text);
  let error: string | undefined;
  if (text.trim() === "") error = "Enter a number";
  else if (Number.isNaN(parsed)) error = "Enter a valid number";
  else if (min !== undefined && parsed < min) error = `Minimum is ${formatNumber(min)}`;
  else if (max !== undefined && parsed > max) error = `Maximum is ${formatNumber(max)}`;

  const describedBy = [hint && `${inputId}-hint`, error && `${inputId}-error`]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <label htmlFor={inputId} className="block text-sm font-medium text-zinc-800">
        {label}
      </label>
      <div
        className={`mt-1 flex items-center rounded-lg border bg-white focus-within:ring-2 ${
          error
            ? "border-red-500 focus-within:ring-red-200"
            : "border-zinc-300 focus-within:border-accent focus-within:ring-accent/20"
        }`}
      >
        {prefix && (
          <span className="pl-3 text-zinc-500" aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          id={inputId}
          type="text"
          inputMode={decimals === 0 ? "numeric" : "decimal"}
          autoComplete="off"
          value={text}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          onChange={(e) => {
            const next = e.target.value;
            if (!/^-?[\d,]*\.?\d*$/.test(next.trim())) return;
            setText(next);
            const n = parseNumber(next);
            if (Number.isFinite(n)) {
              setPrevValue(n);
              onChange(n);
            }
          }}
          onBlur={() => {
            if (Number.isFinite(parsed)) setText(toText(parsed, decimals));
          }}
          className="w-full min-w-0 rounded-lg bg-transparent px-3 py-2.5 text-base text-zinc-900 outline-none"
        />
        {suffix && (
          <span className="pr-3 text-sm whitespace-nowrap text-zinc-500" aria-hidden="true">
            {suffix}
          </span>
        )}
      </div>
      {hint && !error && (
        <p id={`${inputId}-hint`} className="mt-1 text-xs text-zinc-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${inputId}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
