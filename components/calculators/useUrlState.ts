"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import {
  CALCULATOR_HISTORY_KEY,
  calculatorFragmentParams,
  calculatorQuery,
  cleanCalculatorUrl,
  storedCalculatorParams,
} from "@/lib/calculator-sharing";
import {
  type ParamSchema,
  type ParamValues,
  readParams,
  toQueryString,
} from "@/lib/utils/searchParams";

const CHANGE = "cmc-calculator-change";
const getServerSnapshot = () => "";

function subscribe(update: () => void) {
  window.addEventListener(CHANGE, update);
  window.addEventListener("popstate", update);
  window.addEventListener("hashchange", update);
  return () => {
    window.removeEventListener(CHANGE, update);
    window.removeEventListener("popstate", update);
    window.removeEventListener("hashchange", update);
  };
}

function getSnapshot() {
  return JSON.stringify([location.href, storedCalculatorParams(history.state, location.pathname)]);
}

function writeEntry(path: string, params: string, address?: string) {
  // Next's native history integration copies its own routing state onto this custom entry.
  history.replaceState({ [CALCULATOR_HISTORY_KEY]: { path, params } }, "", address);
  window.dispatchEvent(new Event(CHANGE));
}

/** Restore fragment shares and keep subsequent edits in the current browser history entry. */
export function useUrlState<S extends ParamSchema>(schema: S) {
  const pathname = usePathname();
  const routeSearch = useSearchParams().toString();
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [href, stored] = snapshot ? (JSON.parse(snapshot) as [string, string]) : ["", ""];
  const url = href ? new URL(href) : null;
  const currentUrl = url?.pathname === pathname ? url : null;
  const params = currentUrl ? calculatorFragmentParams(currentUrl.hash) : null;
  const discarded = currentUrl && calculatorQuery(currentUrl.searchParams).discarded;
  const values = params
    ? readParams(params, schema)
    : readParams(new URLSearchParams(discarded ? "" : stored), schema, { localDraft: true });

  useEffect(() => {
    let cancelled = false;
    // Allow the router's native history wrapper to initialize before replacing the entry.
    queueMicrotask(() => {
      if (cancelled) return;
      const current = new URL(window.location.href);
      if (current.pathname !== pathname) return;
      const address = cleanCalculatorUrl(current);
      if (`${current.pathname}${current.search}${current.hash}` === address) return;
      const incoming = calculatorFragmentParams(current.hash);
      const { discarded } = calculatorQuery(current.searchParams);
      const entry = incoming
        ? toQueryString(readParams(incoming, schema), schema).slice(1)
        : discarded
          ? ""
          : storedCalculatorParams(history.state, pathname);
      writeEntry(pathname, entry, address);
    });
    return () => {
      cancelled = true;
    };
  }, [pathname, routeSearch, schema, snapshot]);

  function update(patch: Partial<ParamValues<S>>) {
    const current = new URL(window.location.href);
    if (current.pathname !== pathname) return;
    const incoming = calculatorFragmentParams(current.hash);
    const { discarded } = calculatorQuery(current.searchParams);
    const draft = discarded ? "" : storedCalculatorParams(history.state, pathname);
    const previous = incoming
      ? readParams(incoming, schema)
      : readParams(new URLSearchParams(draft), schema, { localDraft: true });
    const next = { ...previous, ...patch };
    writeEntry(pathname, toQueryString(next, schema).slice(1), cleanCalculatorUrl(current));
  }

  return [values, update] as const;
}
