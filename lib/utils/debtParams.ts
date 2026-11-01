// Encodes a debt list in one URL param so snowball plans are shareable:
// "Credit card~6500~24.99~160|Personal loan~4000~11.5~120". URLSearchParams handles escaping.
import type { Debt } from "@/lib/formulas/debt";

export const MAX_DEBTS = 10;

/** Separators can't appear in names; everything else is kept. */
export function cleanDebtName(name: string): string {
  return name.replace(/[~|]/g, " ").slice(0, 40);
}

export function serializeDebts(debts: Debt[]): string {
  return debts
    .map((d) => [cleanDebtName(d.name), d.balance, d.apr, d.minPayment].join("~"))
    .join("|");
}

/** Returns null when the text isn't a valid list, so callers can fall back to defaults. */
export function parseDebts(text: string): Debt[] | null {
  if (!text) return null;
  const debts: Debt[] = [];
  for (const part of text.split("|").slice(0, MAX_DEBTS)) {
    const fields = part.split("~");
    if (fields.length !== 4) return null;
    const [name, ...nums] = fields;
    const [balance, apr, minPayment] = nums.map(Number);
    if (![balance, apr, minPayment].every(Number.isFinite)) return null;
    debts.push({ name: cleanDebtName(name), balance, apr, minPayment });
  }
  return debts.length ? debts : null;
}
