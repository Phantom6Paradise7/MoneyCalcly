"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  type ParamSchema,
  type ParamValues,
  readParams,
  toQueryString,
} from "@/lib/utils/searchParams";

/**
 * Calculator state initialised from the URL and mirrored back to it with replaceState, so
 * results are shareable without adding history entries. Uses useSearchParams, so the caller
 * must sit inside <Suspense> (the fallback is the calculator with default values).
 */
export function useUrlState<S extends ParamSchema>(schema: S) {
  const searchParams = useSearchParams();
  const [values, setValues] = useState(() => readParams(searchParams, schema));

  function update(patch: Partial<ParamValues<S>>) {
    const next = { ...values, ...patch };
    setValues(next);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${toQueryString(next, schema)}`,
    );
  }

  return [values, update] as const;
}
