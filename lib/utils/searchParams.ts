// Typed query-param parsing for calculator inputs (shareable links, CLAUDE.md rule 3).

export type ParamSpec =
  | { type: "number"; default: number; min?: number; max?: number }
  | { type: "enum"; default: string; values: readonly string[] }
  /** Free text that must match `pattern` (e.g. a "YYYY-MM" date). */
  | { type: "string"; default: string; pattern: RegExp };

export type ParamSchema = Record<string, ParamSpec>;

export type ParamValues<S extends ParamSchema> = {
  [K in keyof S]: S[K] extends { type: "enum"; values: readonly (infer V)[] }
    ? V
    : S[K] extends { type: "string" }
      ? string
      : number;
};

interface ReadableParams {
  get(name: string): string | null;
}

export function defaultValues<S extends ParamSchema>(schema: S): ParamValues<S> {
  const out: Record<string, unknown> = {};
  for (const [key, spec] of Object.entries(schema)) out[key] = spec.default;
  return out as ParamValues<S>;
}

/** Reads each param, falling back to its default when missing, malformed or out of range. */
export function readParams<S extends ParamSchema>(
  params: ReadableParams,
  schema: S,
  { localDraft = false }: { localDraft?: boolean } = {},
): ParamValues<S> {
  const out: Record<string, unknown> = {};
  for (const [key, spec] of Object.entries(schema)) {
    const raw = params.get(key);
    out[key] = spec.default;
    if (raw === null || raw === "") continue;
    if (spec.type === "number") {
      const n = Number(raw);
      const inRange =
        (spec.min === undefined || n >= spec.min) && (spec.max === undefined || n <= spec.max);
      if (Number.isFinite(n) && (localDraft || inRange)) out[key] = n;
    } else if (spec.type === "enum") {
      if (spec.values.includes(raw)) out[key] = raw;
    } else if (spec.pattern.test(raw)) {
      out[key] = raw;
    }
  }
  return out as ParamValues<S>;
}

/** Serializes values, leaving out anything equal to its default to keep URLs short. */
export function toQueryString<S extends ParamSchema>(values: ParamValues<S>, schema: S): string {
  const params = new URLSearchParams();
  for (const [key, spec] of Object.entries(schema)) {
    const value = (values as Record<string, unknown>)[key];
    if (value === spec.default) continue;
    if (typeof value === "number" && !Number.isFinite(value)) continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}
