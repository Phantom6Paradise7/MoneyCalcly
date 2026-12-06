import { calculatorShareHref } from "@/lib/calculator-sharing";
import { calculateMonthlyPayment } from "@/lib/formulas/loan";
import { formatCurrency } from "@/lib/utils/format";

/** Mortgage sizes and example rates shown in the UK mortgage guide. */
export const MORTGAGE_SIZES = [
  30_000, 40_000, 50_000, 60_000, 65_000, 70_000, 75_000, 100_000, 150_000, 200_000, 250_000,
  300_000,
];
export const EXAMPLE_RATES = [4, 4.5, 5];
export const EXAMPLE_YEARS = 25;

const gbp = (n: number, decimals = 2) =>
  formatCurrency(n, { currency: "GBP", locale: "en-GB", decimals });

/** Calculator link pre-filled with this loan: no deposit, so price = loan, repayment basis. */
export function ukMortgageHref(loan: number, rate: number, years = EXAMPLE_YEARS) {
  const q = new URLSearchParams({
    price: String(loan),
    deposit: "0",
    depMode: "amount",
    rate: String(rate),
    years: String(years),
    sdlt: "none",
  });
  return calculatorShareHref("/mortgage/mortgage-calculator-uk", q);
}

/**
 * Monthly repayments by mortgage size at example rates, computed with the calculator's own
 * formula (repayment mortgage, monthly payments). Used in content/guides/mortgage-calculator-uk.mdx.
 */
export function UkMortgageSizeTable() {
  return (
    <div
      className="my-6 overflow-x-auto"
      role="region"
      aria-label="Monthly payments by mortgage size"
      tabIndex={0}
    >
      <table style={{ margin: 0 }}>
        <caption className="mb-2 text-left text-sm text-zinc-600">
          Monthly repayments over {EXAMPLE_YEARS} years, repayment mortgage. Rates are examples, not
          current market rates.
        </caption>
        <thead>
          <tr>
            <th scope="col">Mortgage</th>
            {EXAMPLE_RATES.map((r) => (
              <th key={r} scope="col" className="text-right">
                At {r}%
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MORTGAGE_SIZES.map((loan) => (
            <tr key={loan}>
              <th scope="row" className="font-medium">
                <a href={ukMortgageHref(loan, 4.5)}>{gbp(loan, 0)}</a>
              </th>
              {EXAMPLE_RATES.map((r) => (
                <td key={r} className="text-right tabular-nums">
                  {gbp(calculateMonthlyPayment(loan, r, EXAMPLE_YEARS * 12))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Rates for the quick-estimate table (examples, not market rates). */
export const QUICK_RATES = [4, 4.5, 5, 5.5];

/** Monthly repayment per £10,000 borrowed over 25 years, for a quick mental estimate. */
export function PerTenThousandTable() {
  return (
    <div
      className="my-6 overflow-x-auto"
      role="region"
      aria-label="Monthly payment per £10,000"
      tabIndex={0}
    >
      <table style={{ margin: 0 }}>
        <caption className="mb-2 text-left text-sm text-zinc-600">
          Monthly repayment for every £10,000 borrowed over {EXAMPLE_YEARS} years. Example rates.
        </caption>
        <thead>
          <tr>
            <th scope="col">Rate</th>
            <th scope="col" className="text-right">
              Per £10,000 a month
            </th>
          </tr>
        </thead>
        <tbody>
          {QUICK_RATES.map((r) => (
            <tr key={r}>
              <th scope="row" className="font-medium">
                {r}%
              </th>
              <td className="text-right tabular-nums">
                {gbp(calculateMonthlyPayment(10_000, r, EXAMPLE_YEARS * 12))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
