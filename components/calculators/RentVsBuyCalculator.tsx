"use client";

import { Suspense, type ReactNode } from "react";
import { ChartTable } from "@/components/ui/ChartTable";
import { CHART_COLORS } from "@/components/ui/chartConfig";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Select } from "@/components/ui/Select";
import { rentVsBuy } from "@/lib/formulas/rentVsBuy";
import { formatCurrency } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { CalculatorShell, inRange } from "./CalculatorShell";
import { LazyStackedColumnChart } from "./LazyChart";
import { useUrlState } from "./useUrlState";

const PCT = { min: 0, max: 30 };
const LIMITS = {
  rent: { min: 0, max: 1_000_000 },
  price: { min: 1_000, max: 100_000_000 },
  down: { min: 0, max: 100 },
  rate: { min: 0, max: 30 },
  stay: { min: 1, max: 40 },
  growth: { min: -10, max: 30 },
};

const schema = {
  rent: { type: "number", default: 2_400, ...LIMITS.rent },
  rentInc: { type: "number", default: 3, ...LIMITS.growth },
  price: { type: "number", default: 400_000, ...LIMITS.price },
  down: { type: "number", default: 20, ...LIMITS.down },
  rate: { type: "number", default: 6.5, ...LIMITS.rate },
  term: { type: "enum", default: "30", values: ["30", "20", "15"] },
  stay: { type: "number", default: 10, ...LIMITS.stay },
  app: { type: "number", default: 3, ...LIMITS.growth },
  tax: { type: "number", default: 1.1, ...PCT },
  maint: { type: "number", default: 1.5, ...PCT },
  closing: { type: "number", default: 3, ...PCT },
  selling: { type: "number", default: 6, ...PCT },
  ret: { type: "number", default: 6, ...LIMITS.growth },
} as const;

type Values = ParamValues<typeof schema>;

const termOptions = [
  { value: "30", label: "30 years" },
  { value: "20", label: "20 years" },
  { value: "15", label: "15 years" },
] as const;

const money = (n: number, decimals = 0) => formatCurrency(n, { decimals });
const axisMoney = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: Math.abs(n) >= 10_000 ? "compact" : "standard",
    maximumFractionDigits: Math.abs(n) >= 10_000 ? 1 : 0,
  }).format(n);

export function RentVsBuyCalculator() {
  return (
    <Suspense fallback={<RentVsBuyView values={defaultValues(schema)} onChange={() => {}} />}>
      <ConnectedRentVsBuy />
    </Suspense>
  );
}

function ConnectedRentVsBuy() {
  const [values, update] = useUrlState(schema);
  return <RentVsBuyView values={values} onChange={update} />;
}

function Group({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-2xl border border-zinc-200 p-4">
      <legend className="px-1 text-sm font-semibold text-zinc-900">{legend}</legend>
      <div className="grid grid-cols-2 gap-3">{children}</div>
    </fieldset>
  );
}

function RentVsBuyView({
  values: v,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const valid =
    inRange(v.rent, LIMITS.rent) &&
    inRange(v.price, LIMITS.price) &&
    inRange(v.down, LIMITS.down) &&
    inRange(v.rate, LIMITS.rate) &&
    inRange(v.stay, LIMITS.stay) &&
    Number.isInteger(v.stay) &&
    [v.rentInc, v.app, v.ret].every((n) => inRange(n, LIMITS.growth)) &&
    [v.tax, v.maint, v.closing, v.selling].every((n) => inRange(n, PCT));
  const r = valid
    ? rentVsBuy({
        monthlyRent: v.rent,
        rentIncrease: v.rentInc,
        homePrice: v.price,
        downPaymentPercent: v.down,
        mortgageRate: v.rate,
        termYears: Number(v.term),
        yearsStaying: v.stay,
        homeAppreciation: v.app,
        propertyTaxRate: v.tax,
        maintenanceRate: v.maint,
        closingCostRate: v.closing,
        sellingCostRate: v.selling,
        investmentReturn: v.ret,
      })
    : null;
  const last = r?.years[r.years.length - 1];
  const stay = `${v.stay} ${v.stay === 1 ? "year" : "years"}`;

  const pctInput = (key: keyof Values, label: string, hint?: string, limits = PCT) => (
    <NumberInput
      label={label}
      suffix="%"
      decimals={2}
      value={v[key] as number}
      onChange={(n) => onChange({ [key]: n } as Partial<Values>)}
      hint={hint}
      {...limits}
    />
  );

  return (
    <CalculatorShell
      title="Your situation"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <Group legend="Renting">
            <NumberInput
              label="Monthly rent"
              prefix="$"
              decimals={0}
              value={v.rent}
              onChange={(n) => onChange({ rent: n })}
              {...LIMITS.rent}
            />
            {pctInput("rentInc", "Rent increase /yr", undefined, LIMITS.growth)}
          </Group>
          <Group legend="Buying">
            <NumberInput
              label="Home price"
              prefix="$"
              decimals={0}
              value={v.price}
              onChange={(n) => onChange({ price: n })}
              {...LIMITS.price}
            />
            {pctInput("down", "Down payment", undefined, LIMITS.down)}
            {pctInput("rate", "Mortgage rate", undefined, LIMITS.rate)}
            <Select
              label="Loan term"
              value={v.term}
              options={termOptions}
              onChange={(next) => onChange({ term: next })}
            />
            {pctInput("app", "Home value growth /yr", undefined, LIMITS.growth)}
            {pctInput("tax", "Property tax /yr", "% of home value")}
            {pctInput("maint", "Upkeep & insurance /yr", "% of home value")}
            {pctInput("closing", "Closing costs", "% of price, when buying")}
            {pctInput("selling", "Selling costs", "% of price, when selling")}
          </Group>
          <Group legend="Your plans">
            <NumberInput
              label="Years you'll stay"
              decimals={0}
              value={v.stay}
              onChange={(n) => onChange({ stay: n })}
              {...LIMITS.stay}
            />
            {pctInput(
              "ret",
              "Investment return /yr",
              "On money you don't spend on the home",
              LIMITS.growth,
            )}
          </Group>
        </>
      }
      results={
        r &&
        last && (
          <>
            <ResultCard
              highlight
              label={
                r.cheaper === "same"
                  ? `After ${stay}`
                  : `${r.cheaper === "buy" ? "Buying" : "Renting"} comes out ahead by`
              }
              value={r.cheaper === "same" ? "About even" : money(Math.abs(r.advantage))}
              detail={`In net worth after ${stay}, including selling costs`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label="Break-even"
                value={r.breakEvenYear ? `Year ${r.breakEvenYear}` : "Not reached"}
                detail={
                  r.breakEvenYear
                    ? "First year buying is ahead"
                    : `Renting stays ahead for all ${stay}`
                }
              />
              <ResultCard
                label="Mortgage payment"
                value={money(r.monthlyMortgage, 2)}
                detail={`${money(r.downPayment)} down + ${money(r.closingCosts)} closing costs`}
              />
              <ResultCard
                label="Monthly cost to own"
                value={money(r.firstMonthOwnerCost)}
                detail="Year 1: mortgage, tax and upkeep"
              />
              <ResultCard label="Monthly rent" value={money(v.rent)} detail="Year 1" />
              <ResultCard label="Net worth if you buy" value={money(last.buyNetWorth)} />
              <ResultCard label="Net worth if you rent" value={money(last.rentNetWorth)} />
            </div>
          </>
        )
      }
      invalidMessage="Enter your rent, the home price and the other values within the allowed ranges."
    >
      {r && (
        <section
          aria-labelledby="rvb-chart-title"
          className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-7"
        >
          <h2
            id="rvb-chart-title"
            className="mb-1 text-xl font-semibold tracking-tight text-zinc-900"
          >
            Net worth by year
          </h2>
          <p className="mb-4 text-sm text-zinc-600">
            If you sold at the end of each year (after selling costs) versus kept renting and
            investing the difference.
          </p>
          <LazyStackedColumnChart
            grouped
            title={`Net worth by year over ${stay}, buying compared with renting`}
            series={[
              { key: "buy", label: "Buy", color: CHART_COLORS[0] },
              { key: "rent", label: "Rent", color: CHART_COLORS[1] },
            ]}
            rows={r.years.map((y) => ({
              label: String(y.year),
              tooltip: `Year ${y.year}`,
              values: [y.buyNetWorth, y.rentNetWorth],
            }))}
            formatValue={(n) => money(n)}
            formatAxis={axisMoney}
          />
          <ChartTable
            caption="Net worth by year"
            rows={r.years.map((y) => `Year ${y.year}`)}
            columns={[
              { header: "Home value", values: r.years.map((y) => money(y.homeValue)) },
              { header: "Mortgage left", values: r.years.map((y) => money(y.mortgageBalance)) },
              { header: "Buy net worth", values: r.years.map((y) => money(y.buyNetWorth)) },
              { header: "Rent net worth", values: r.years.map((y) => money(y.rentNetWorth)) },
            ]}
          />
        </section>
      )}
    </CalculatorShell>
  );
}
