"use client";

import { useId } from "react";

/** Native month picker ("YYYY-MM"). Browsers without one show a text box with the same format. */
export function MonthInput({
  label,
  value,
  min,
  onChange,
  hint,
  error,
}: {
  label: string;
  value: string;
  min?: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
}) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-zinc-800">
        {label}
      </label>
      <input
        id={id}
        type="month"
        value={value}
        min={min}
        placeholder="YYYY-MM"
        pattern="\d{4}-\d{2}"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
        className={`mt-1 w-full rounded-lg border bg-white px-3 py-2.5 text-base text-zinc-900 outline-none focus:ring-2 ${
          error
            ? "border-red-500 focus:ring-red-200"
            : "border-zinc-300 focus:border-accent focus:ring-accent/20"
        }`}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1 text-xs text-zinc-500">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
