"use client";

import { Suspense } from "react";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Checkbox } from "@/components/ui/Checkbox";
import { Select } from "@/components/ui/Select";
import { PROVINCES, provincialVehicleRate, type ProvinceCode } from "@/lib/data/canada";
import { calculateCarLoanCanada } from "@/lib/formulas/carLoan";
import { formatCurrency, formatPercent } from "@/lib/utils/format";
import { defaultValues, type ParamValues } from "@/lib/utils/searchParams";
import { CalculatorShell, inRange, ResultPanel } from "./CalculatorShell";
import { useUrlState } from "./useUrlState";

const LIMITS = {
  price: { min: 500, max: 10_000_000 },
  money: { min: 0, max: 10_000_000 },
  rate: { min: 0, max: 50 },
};

const PROVINCE_CODES = Object.keys(PROVINCES) as ProvinceCode[];

const schema = {
  price: { type: "number", default: 40_000, ...LIMITS.price },
  down: { type: "number", default: 5_000, ...LIMITS.money },
  trade: { type: "number", default: 0, ...LIMITS.money },
  prov: { type: "enum", default: "ON", values: PROVINCE_CODES },
  rate: { type: "number", default: 6.99, ...LIMITS.rate },
  months: { type: "enum", default: "72", values: ["36", "48", "60", "72", "84", "96"] },
  // Saskatchewan only: does the trade-in qualify for the PST credit?
  skCredit: { type: "enum", default: "yes", values: ["yes", "no"] },
} as const;

type Values = ParamValues<typeof schema>;

const provinceOptions = PROVINCE_CODES.map((code) => ({
  value: code,
  label: PROVINCES[code].name,
})).sort((a, b) => a.label.localeCompare(b.label));
const monthOptions = schema.months.values.map((m) => ({ value: m, label: `${m} months` }));

const money = (n: number, decimals = 2) =>
  formatCurrency(n, { currency: "CAD", locale: "en-CA", decimals });

export function CarLoanCanadaCalculator() {
  return (
    <Suspense fallback={<CarLoanCanadaView values={defaultValues(schema)} onChange={() => {}} />}>
      <ConnectedCarLoanCanada />
    </Suspense>
  );
}

function ConnectedCarLoanCanada() {
  const [values, update] = useUrlState(schema);
  return <CarLoanCanadaView values={values} onChange={update} />;
}

function CarLoanCanadaView({
  values: v,
  onChange,
}: {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
}) {
  const valid =
    inRange(v.price, LIMITS.price) &&
    inRange(v.down, LIMITS.money) &&
    inRange(v.trade, LIMITS.money) &&
    inRange(v.rate, LIMITS.rate);
  const r = valid
    ? calculateCarLoanCanada({
        price: v.price,
        downPayment: v.down,
        tradeIn: v.trade,
        province: v.prov,
        annualRate: v.rate,
        months: Number(v.months),
        tradeInPstCredit: v.skCredit === "yes",
      })
    : null;
  const tax = PROVINCES[v.prov];
  const provRate = valid ? provincialVehicleRate(v.prov, v.price) : tax.provincial;

  return (
    <CalculatorShell
      title="Vehicle and financing"
      onReset={() => onChange(defaultValues(schema))}
      inputs={
        <>
          <NumberInput
            label="Vehicle price"
            prefix="$"
            decimals={0}
            value={v.price}
            onChange={(n) => onChange({ price: n })}
            {...LIMITS.price}
          />
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Down payment"
              prefix="$"
              decimals={0}
              value={v.down}
              onChange={(n) => onChange({ down: n })}
              {...LIMITS.money}
            />
            <NumberInput
              label="Trade-in value"
              prefix="$"
              decimals={0}
              value={v.trade}
              onChange={(n) => onChange({ trade: n })}
              {...LIMITS.money}
            />
          </div>
          <Select
            label="Province or territory"
            value={v.prov}
            options={provinceOptions}
            onChange={(next) => onChange({ prov: next })}
            hint={`${tax.gstOrHstLabel} ${tax.gstOrHst}%${tax.provincial ? ` + ${tax.provincialLabel} ${formatPercent(provRate, { decimals: 3 })}` : ""}`}
          />
          {tax.tradeIn === "sk-conditional" && (
            <Checkbox
              label="Trade-in qualifies for PST credit"
              checked={v.skCredit === "yes"}
              onChange={(checked) => onChange({ skCredit: checked ? "yes" : "no" })}
              hint="In Saskatchewan, a trade-in only reduces PST if it was registered to you for at least 90 days and PST was paid on it. Untick to charge PST on the full price."
            />
          )}
          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Interest rate"
              suffix="%"
              decimals={3}
              value={v.rate}
              onChange={(n) => onChange({ rate: n })}
              {...LIMITS.rate}
            />
            <Select
              label="Term"
              value={v.months}
              options={monthOptions}
              onChange={(next) => onChange({ months: next })}
            />
          </div>
        </>
      }
      results={
        r && (
          <>
            <ResultCard
              highlight
              label="Monthly payment"
              value={money(r.monthlyPayment)}
              detail={`${v.months} payments on ${money(r.amountFinanced, 0)} financed`}
            />
            <div className="grid grid-cols-2 gap-3">
              <ResultCard
                label="Bi-weekly payment"
                value={money(r.biweeklyPayment)}
                detail={`${r.biweeklyPayments} payments`}
              />
              <ResultCard
                label="Sales tax"
                value={money(r.totalTax, 0)}
                detail={`On ${money(r.taxableAmount, 0)}`}
              />
              <ResultCard label="Interest (monthly)" value={money(r.monthlyTotalInterest, 0)} />
              <ResultCard label="Interest (bi-weekly)" value={money(r.biweeklyTotalInterest, 0)} />
            </div>
            <ResultPanel title="Tax breakdown">
              <dl className="divide-y divide-zinc-100 text-sm">
                <div className="flex justify-between gap-4 py-2">
                  <dt className="text-zinc-600">
                    {tax.gstOrHstLabel} ({tax.gstOrHst}%)
                  </dt>
                  <dd className="font-semibold text-zinc-900 tabular-nums">{money(r.gstOrHst)}</dd>
                </div>
                {tax.provincialLabel && (
                  <div className="flex justify-between gap-4 py-2">
                    <dt className="text-zinc-600">
                      {tax.provincialLabel} ({formatPercent(r.provincialRate, { decimals: 3 })}
                      {r.provincialTaxableAmount !== r.taxableAmount &&
                        ` on ${money(r.provincialTaxableAmount, 0)}`}
                      )
                    </dt>
                    <dd className="font-semibold text-zinc-900 tabular-nums">
                      {money(r.provincialTax)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between gap-4 py-2">
                  <dt className="font-medium text-zinc-800">Total tax</dt>
                  <dd className="font-semibold text-zinc-900 tabular-nums">{money(r.totalTax)}</dd>
                </div>
              </dl>
            </ResultPanel>
            <div className="space-y-1.5 text-xs leading-5 text-zinc-500">
              {tax.tradeIn === "assumed" && v.trade > 0 && (
                <p className="font-medium text-zinc-700">
                  Trade-in tax rules vary; confirm with your dealer.
                </p>
              )}
              {v.prov === "BC" && (
                <p>
                  BC&rsquo;s PST rate is set by the full price before your trade-in. This uses
                  dealer rates for passenger vehicles; zero-emission vehicles use a $75,000
                  threshold for the higher rates, and private sales start at 12%.
                </p>
              )}
              <p>
                Tax is on the price minus your trade-in, as on most dealer purchases. Private sales,
                used-vehicle rules and fees (licensing, dealer fees) differ by province.
              </p>
            </div>
          </>
        )
      }
      invalidMessage="Enter the vehicle price, down payment, trade-in and rate within the allowed ranges."
    />
  );
}
