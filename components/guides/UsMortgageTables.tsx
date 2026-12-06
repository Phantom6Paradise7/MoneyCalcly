import { calculatorShareHref } from "@/lib/calculator-sharing";
import { calculateMonthlyPayment, loanForPayment, totalInterest } from "@/lib/formulas/loan";
import { formatCurrency } from "@/lib/utils/format";

// Tables for the US mortgage guide (content/guides/mortgage-calculator.mdx), computed with the
// calculator's own formulas. Rates are examples, not market rates.

export const US_EXAMPLE_RATES = [6, 6.5, 7];
export const US_LOAN_AMOUNTS = [
  75_000, 80_000, 100_000, 150_000, 180_000, 200_000, 250_000, 300_000, 400_000,
];
export const US_INTEREST_AMOUNTS = [100_000, 200_000, 300_000, 400_000];
export const US_PAYMENT_BUDGETS = [1_500, 2_000, 2_500, 3_000];

const usd = (n: number, decimals = 2) => formatCurrency(n, { decimals });

/** Mortgage calculator link for a loan with no down payment, taxes or insurance. */
export function usMortgageHref(loan: number, rate = 6.5, term: 15 | 30 = 30) {
  const q = new URLSearchParams({
    price: String(loan),
    down: "0",
    downMode: "amount",
    rate: String(rate),
    term: String(term),
    tax: "0",
    ins: "0",
  });
  return calculatorShareHref("/mortgage/mortgage-calculator", q);
}

function TableShell({
  label,
  caption,
  children,
}: {
  label: string;
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <div className="my-6 overflow-x-auto" role="region" aria-label={label} tabIndex={0}>
      <table style={{ margin: 0 }}>
        <caption className="mb-2 text-left text-sm text-zinc-600">{caption}</caption>
        {children}
      </table>
    </div>
  );
}

/** Monthly principal and interest by loan amount at three example rates, 30 years. */
export function UsMortgageAmountTable() {
  return (
    <TableShell
      label="Monthly payments by loan amount"
      caption="Monthly principal and interest on a 30-year fixed loan. Example rates, not current market rates; taxes and insurance not included."
    >
      <thead>
        <tr>
          <th scope="col">Loan amount</th>
          {US_EXAMPLE_RATES.map((r) => (
            <th key={r} scope="col" className="text-right">
              At {r}%
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {US_LOAN_AMOUNTS.map((loan) => (
          <tr key={loan}>
            <th scope="row" className="font-medium">
              <a href={usMortgageHref(loan)}>{usd(loan, 0)}</a>
            </th>
            {US_EXAMPLE_RATES.map((r) => (
              <td key={r} className="text-right tabular-nums">
                {usd(calculateMonthlyPayment(loan, r, 360))}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </TableShell>
  );
}

/** Total interest on 15- and 30-year loans at an example 6.5%. */
export function UsMortgageInterestTable() {
  return (
    <TableShell
      label="Total interest by loan amount"
      caption="Monthly principal and interest, and total interest over the full term, at an example 6.5% fixed rate."
    >
      <thead>
        <tr>
          <th scope="col">Loan</th>
          <th scope="col" className="text-right">
            30-year payment
          </th>
          <th scope="col" className="text-right">
            30-year interest
          </th>
          <th scope="col" className="text-right">
            15-year payment
          </th>
          <th scope="col" className="text-right">
            15-year interest
          </th>
        </tr>
      </thead>
      <tbody>
        {US_INTEREST_AMOUNTS.map((loan) => (
          <tr key={loan}>
            <th scope="row" className="font-medium">
              <a href={usMortgageHref(loan)}>{usd(loan, 0)}</a>
            </th>
            <td className="text-right tabular-nums">
              {usd(calculateMonthlyPayment(loan, 6.5, 360))}
            </td>
            <td className="text-right tabular-nums">{usd(totalInterest(loan, 6.5, 360), 0)}</td>
            <td className="text-right tabular-nums">
              {usd(calculateMonthlyPayment(loan, 6.5, 180))}
            </td>
            <td className="text-right tabular-nums">{usd(totalInterest(loan, 6.5, 180), 0)}</td>
          </tr>
        ))}
      </tbody>
    </TableShell>
  );
}

/** Largest 30-year loan a principal-and-interest budget supports at three example rates. */
export function UsMortgageAffordTable() {
  return (
    <TableShell
      label="Loan amount by monthly payment"
      caption="Largest 30-year fixed loan that each principal-and-interest payment covers. Example rates."
    >
      <thead>
        <tr>
          <th scope="col">Monthly P&amp;I</th>
          {US_EXAMPLE_RATES.map((r) => (
            <th key={r} scope="col" className="text-right">
              At {r}%
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {US_PAYMENT_BUDGETS.map((budget) => (
          <tr key={budget}>
            <th scope="row" className="font-medium">
              {usd(budget, 0)}
            </th>
            {US_EXAMPLE_RATES.map((r) => (
              <td key={r} className="text-right tabular-nums">
                {usd(loanForPayment(budget, r, 360), 0)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </TableShell>
  );
}
