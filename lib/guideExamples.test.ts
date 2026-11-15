// Every worked example quoted in content/guides/*.mdx, recomputed with the calculators'
// own formulas. If a formula changes, this fails and the guide text must be updated too.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { calculateCarLoan, calculateCarLoanCanada } from "./formulas/carLoan";
import {
  paymentForMonths,
  payoffWithPayment,
  personalLoan,
  planDebtPayoff,
  studentLoan,
} from "./formulas/debt";
import { firstTimeBuyer } from "./formulas/firstTimeBuyer";
import { extraToPayOffIn } from "./formulas/mortgagePayoff";
import { overpayment, remortgage } from "./formulas/ukMortgageTools";
import { compoundGrowth, inflationImpact, requiredMonthlySaving } from "./formulas/growth";
import {
  amortizationSchedule,
  calculateMonthlyPayment,
  loanForPayment,
  totalInterest,
  yearlySummary,
} from "./formulas/loan";
import { calculateMortgage, ukMortgage } from "./formulas/mortgage";
import { rentVsBuy } from "./formulas/rentVsBuy";
import { project401k, projectRrsp } from "./formulas/retirement";
import {
  calculateOvertime,
  calculateRaise,
  hourlyToSalary,
  salaryToHourly,
} from "./formulas/salary";
import { stampDuty, takeHomePay } from "./formulas/ukTax";

const guide = (slug: string) =>
  readFileSync(join(process.cwd(), "content/guides", `${slug}.mdx`), "utf8");

/** Formats like the guides: thousands separators, 2 decimals unless whole dollars. */
const fmt = (n: number, decimals = 2) =>
  n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/** Asserts the guide contains this exact figure (e.g. "396.02" or "3,761"). */
function expectInGuide(slug: string, ...figures: string[]) {
  const text = guide(slug);
  for (const f of figures) expect(text, `${slug} should mention ${f}`).toContain(f);
}

describe("guide worked examples match the calculators", () => {
  it("loan", () => {
    expectInGuide(
      "loan-calculator",
      fmt(calculateMonthlyPayment(20_000, 7, 60)),
      fmt(totalInterest(20_000, 7, 60)),
    );
    expectInGuide(
      "loan-calculator",
      fmt(totalInterest(20_000, 7, 48), 0),
      fmt(totalInterest(20_000, 7, 36), 0),
    );
  });

  it("mortgage", () => {
    const r = calculateMortgage({
      homePrice: 400_000,
      downPayment: 80_000,
      annualRate: 6.5,
      years: 30,
      propertyTaxYear: 4_800,
      insuranceYear: 1_800,
    })!;
    expectInGuide(
      "mortgage-calculator",
      fmt(r.principalAndInterest),
      fmt(r.totalMonthly),
      fmt(r.totalInterest),
    );
    expectInGuide(
      "mortgage-calculator",
      fmt(calculateMonthlyPayment(320_000, 6.5, 180)),
      fmt(totalInterest(320_000, 6.5, 180), 0),
    );
  });

  it("car loan", () => {
    const r = calculateCarLoan({
      price: 35_000,
      downPayment: 5_000,
      tradeIn: 8_000,
      salesTaxRate: 6,
      taxBasis: "after-trade-in",
      annualRate: 7,
      months: 60,
    })!;
    expectInGuide(
      "car-loan-calculator",
      fmt(r.monthlyPayment),
      fmt(r.amountFinanced, 0),
      fmt(r.totalInterest, 0),
      fmt(r.totalCost, 0),
    );
  });

  it("compound interest", () => {
    const r = compoundGrowth({
      principal: 10_000,
      monthlyContribution: 200,
      annualRate: 7,
      years: 20,
      compounding: "monthly",
    })!;
    expectInGuide("compound-interest-calculator", fmt(r.finalBalance), fmt(r.interestEarned));
  });

  it("savings goal", () => {
    const r = requiredMonthlySaving({
      goal: 30_000,
      currentSavings: 5_000,
      annualRate: 4.5,
      months: 48,
    })!;
    expectInGuide(
      "savings-goal-calculator",
      fmt(r.monthlySaving),
      fmt(r.totalDeposits, 0),
      fmt(r.currentSavingsGrowTo, 0),
    );
  });

  it("inflation", () => {
    const r = inflationImpact(1_000, 3, 10)!;
    expectInGuide("inflation-calculator", fmt(r.futureCost), fmt(r.purchasingPower));
  });

  it("salary and hourly", () => {
    const schedule = { hoursPerWeek: 40, weeksPerYear: 52, daysPerWeek: 5, paidDaysOff: 10 };
    expectInGuide(
      "salary-to-hourly-calculator",
      fmt(salaryToHourly(60_000, schedule)!.hourly),
      fmt(salaryToHourly(60_000, schedule)!.effectiveHourly),
    );
    const h = hourlyToSalary(25, { ...schedule, paidDaysOff: 15 })!;
    expectInGuide(
      "hourly-to-salary-calculator",
      fmt(h.yearly, 0),
      fmt(h.monthly),
      fmt(h.effectiveHourly),
    );
  });

  it("overtime and raise", () => {
    expectInGuide(
      "overtime-calculator",
      fmt(calculateOvertime(20, 40, 5, 1.5)!.totalPay, 0),
      fmt(calculateOvertime(18.5, 40, 10, 1.5)!.totalPay),
    );
    const r = calculateRaise(60_000, 5, "percent")!;
    expectInGuide("raise-calculator", fmt(r.newSalary, 0), fmt(r.perPaycheck));
  });

  it("credit card payoff", () => {
    const r = payoffWithPayment(6_000, 22.99, 200);
    if (r?.status !== "ok") throw new Error("expected ok");
    expectInGuide(
      "credit-card-payoff-calculator",
      fmt(r.totalInterest),
      `${r.months} months`,
      fmt(paymentForMonths(6_000, 22.99, 24)!.monthlyPayment),
    );
  });

  it("debt snowball vs avalanche", () => {
    const debts = [
      { name: "Credit card", balance: 6_500, apr: 24.99, minPayment: 160 },
      { name: "Personal loan", balance: 4_000, apr: 11.5, minPayment: 120 },
      { name: "Medical bill", balance: 900, apr: 0, minPayment: 50 },
    ];
    const snow = planDebtPayoff(debts, 200, "snowball");
    const ava = planDebtPayoff(debts, 200, "avalanche");
    if (snow?.status !== "ok" || ava?.status !== "ok") throw new Error("expected ok");
    expectInGuide(
      "debt-snowball-calculator",
      fmt(snow.totalInterest),
      fmt(ava.totalInterest),
      fmt(snow.totalInterest - ava.totalInterest),
    );
  });

  it("personal and student loans", () => {
    const p = personalLoan(10_000, 10, 36, 5, "percent")!;
    expectInGuide(
      "personal-loan-calculator",
      fmt(p.monthlyPayment),
      fmt(p.totalInterest),
      fmt(p.apr),
      fmt(p.totalCost),
    );
    const s = studentLoan(30_000, 6.5, 10, 100)!;
    expectInGuide(
      "student-loan-calculator",
      fmt(s.standard.monthlyPayment),
      fmt(s.standard.totalInterest),
      fmt(s.interestSaved),
      `${s.monthsSaved} months`,
    );
  });

  it("rent vs buy", () => {
    const r = rentVsBuy({
      monthlyRent: 2_400,
      rentIncrease: 3,
      homePrice: 400_000,
      downPaymentPercent: 20,
      mortgageRate: 6.5,
      termYears: 30,
      yearsStaying: 10,
      homeAppreciation: 3,
      propertyTaxRate: 1.1,
      maintenanceRate: 1.5,
      closingCostRate: 3,
      sellingCostRate: 6,
      investmentReturn: 6,
    })!;
    expectInGuide(
      "rent-vs-buy-calculator",
      fmt(r.monthlyMortgage),
      fmt(r.advantage, 0),
      `year ${r.breakEvenYear}`,
    );
  });

  it("401(k) and RRSP", () => {
    const k = project401k({
      age: 30,
      retirementAge: 65,
      salary: 70_000,
      salaryGrowth: 3,
      contributionPercent: 6,
      matchRate: 50,
      matchLimitPercent: 6,
      currentBalance: 10_000,
      annualReturn: 7,
    })!;
    expectInGuide(
      "401k-calculator",
      fmt(k.finalBalance, 0),
      fmt(k.yourContributions, 0),
      fmt(k.employerContributions, 0),
    );
    const r = projectRrsp({
      currentBalance: 25_000,
      yearlyContribution: 6_000,
      years: 25,
      annualReturn: 6,
      marginalTaxRate: 30,
      previousYearIncome: 75_000,
      unusedRoom: 0,
    })!;
    expectInGuide(
      "rrsp-calculator",
      fmt(r.futureValue, 0),
      fmt(r.growth, 0),
      fmt(r.yearlyTaxRefund, 0),
    );
  });

  it("Canadian car loan", () => {
    const r = calculateCarLoanCanada({
      price: 40_000,
      downPayment: 5_000,
      tradeIn: 0,
      province: "ON",
      annualRate: 6.99,
      months: 72,
    })!;
    expectInGuide(
      "car-loan-calculator-canada",
      fmt(r.monthlyPayment),
      fmt(r.biweeklyPayment),
      fmt(r.amountFinanced, 0),
      fmt(r.gstOrHst, 0),
    );
  });

  it("UK mortgage and take-home pay", () => {
    const m = ukMortgage(300_000, 30_000, 4.5, 25, "repayment")!;
    expectInGuide(
      "mortgage-calculator-uk",
      fmt(m.monthlyPayment),
      fmt(stampDuty(300_000, false), 0),
    );
    const t = takeHomePay({
      grossSalary: 35_000,
      region: "ruk",
      pensionPercent: 5,
      studentLoan: "none",
      taxCode: "1257L",
    })!;
    expectInGuide(
      "take-home-pay-calculator-uk",
      fmt(t.takeHome),
      fmt(t.takeHome / 12),
      fmt(t.incomeTax, 0),
      fmt(t.nationalInsurance),
    );
  });

  it("mortgage-calculator-uk: payments by mortgage size (example rates, 25 years)", () => {
    const pay = (loan: number, rate: number) => calculateMonthlyPayment(loan, rate, 300);
    const interest = (loan: number) => Math.round(totalInterest(loan, 4.5, 300));
    expectInGuide(
      "mortgage-calculator-uk",
      fmt(pay(75_000, 4.5)),
      fmt(pay(75_000, 4)),
      fmt(pay(75_000, 5)),
      fmt(interest(75_000), 0),
      fmt(75_000 + interest(75_000), 0),
      fmt(pay(70_000, 4.5)),
      fmt(pay(70_000, 4)),
      fmt(pay(70_000, 5)),
      fmt(interest(70_000), 0),
      fmt(pay(65_000, 4.5)),
      fmt(interest(65_000), 0),
      fmt(pay(150_000, 4.5)),
      fmt(interest(150_000), 0),
      fmt(pay(10_000, 4.5)),
      fmt(pay(30_000, 4.5)),
      fmt(interest(30_000), 0),
    );
  });

  it("first-time-buyer-mortgage-calculator-uk", () => {
    const r = firstTimeBuyer({
      price: 250_000,
      deposit: 25_000,
      incomes: [55_000],
      annualRate: 4.5,
      years: 30,
    })!;
    expectInGuide(
      "first-time-buyer-mortgage-calculator-uk",
      fmt(r.loanAmount, 0),
      fmt(r.monthlyPayment),
      fmt(Math.round(r.totalInterest), 0),
      fmt(r.borrowing.low, 0),
      fmt(r.borrowing.high, 0),
      fmt(r.stampDutyWithoutRelief, 0),
      fmt(r.depositTargets[0].monthlyPayment),
      fmt(r.depositTargets[2].monthlyPayment),
    );
    const couple = firstTimeBuyer({
      price: 350_000,
      deposit: 35_000,
      incomes: [40_000, 35_000],
      annualRate: 4.5,
      years: 30,
    })!;
    expectInGuide(
      "first-time-buyer-mortgage-calculator-uk",
      fmt(couple.stampDuty, 0),
      fmt(couple.stampDutyWithoutRelief, 0),
    );
  });

  it("mortgage-calculator-uk: how mortgage interest is calculated (£150,000 at 4.5%)", () => {
    const schedule = amortizationSchedule(150_000, 4.5, 300);
    const years = yearlySummary(schedule);
    expectInGuide(
      "mortgage-calculator-uk",
      fmt(schedule[0].interest),
      fmt(schedule[0].principal),
      fmt(schedule[0].balance),
      fmt(Math.round(years[0].interest), 0),
      fmt(Math.round(years[9].interest), 0),
      fmt(Math.round(years[19].interest), 0),
    );
  });

  it("remortgage-calculator-uk", () => {
    const base = {
      balance: 180_000,
      currentRate: 6.5,
      remainingYears: 20,
      newRate: 4.5,
      newYears: 20,
      fees: 999,
      ercPercent: 0,
      dealYears: 5,
    };
    const r = remortgage(base)!;
    const erc = remortgage({ ...base, ercPercent: 2, dealYears: 2 })!;
    expectInGuide(
      "remortgage-calculator-uk",
      fmt(r.currentPayment),
      fmt(r.newPayment),
      fmt(r.monthlySaving),
      fmt(r.currentInterest),
      fmt(r.newInterest),
      fmt(r.dealSaving),
      `month ${r.breakEvenMonth}`,
      fmt(erc.earlyRepaymentCharge, 0),
      fmt(erc.switchingCosts, 0),
      fmt(erc.dealSaving),
      `month ${erc.breakEvenMonth}`,
    );
  });

  it("mortgage-overpayment-calculator-uk", () => {
    const base = {
      balance: 200_000,
      annualRate: 4.5,
      remainingYears: 25,
      monthlyOverpayment: 0,
      lumpSum: 0,
    };
    const m = overpayment({ ...base, monthlyOverpayment: 200 })!;
    const l = overpayment({ ...base, lumpSum: 10_000 })!;
    const b = overpayment({ ...base, monthlyOverpayment: 200, lumpSum: 10_000 })!;
    expectInGuide(
      "mortgage-overpayment-calculator-uk",
      fmt(m.monthlyPayment),
      fmt(m.interestWithout),
      fmt(m.interestWith),
      fmt(m.interestSaved),
      `${m.monthsSaved} months`,
      `${m.monthsWith}`,
      fmt(l.interestSaved),
      `${l.monthsSaved} months`,
      `${b.monthsWith}`,
      fmt(b.interestSaved),
    );
  });

  it("mortgage-calculator: taxes and insurance, interest, amounts and affordability", () => {
    const m = calculateMortgage({
      homePrice: 300_000,
      downPayment: 60_000,
      annualRate: 6.5,
      years: 30,
      propertyTaxYear: 3_600,
      insuranceYear: 1_500,
    })!;
    expectInGuide(
      "mortgage-calculator",
      fmt(m.principalAndInterest),
      fmt(m.totalMonthly),
      fmt(calculateMonthlyPayment(300_000, 6.5, 360)),
      fmt(Math.round(totalInterest(300_000, 6.5, 360)), 0),
      fmt(calculateMonthlyPayment(300_000, 6.5, 180)),
      fmt(Math.round(totalInterest(300_000, 6.5, 180)), 0),
      fmt(calculateMonthlyPayment(60_000, 6.5, 360)),
      fmt(calculateMonthlyPayment(64_000, 6.5, 360)),
      fmt(loanForPayment(3_000, 6.5, 360), 0),
      fmt(loanForPayment(2_500, 6.5, 360), 0),
    );
  });

  it("mortgage-payoff-calculator", () => {
    const base = {
      balance: 250_000,
      annualRate: 6.5,
      remainingYears: 25,
      monthlyOverpayment: 0,
      lumpSum: 0,
    };
    const m = overpayment({ ...base, monthlyOverpayment: 200 })!;
    const l = overpayment({ ...base, lumpSum: 10_000 })!;
    const big = overpayment({ ...base, monthlyOverpayment: 500 })!;
    const figures = [
      fmt(m.monthlyPayment),
      fmt(m.interestWithout),
      fmt(m.interestWith),
      fmt(m.interestSaved),
      `${m.monthsWith}`,
      `${m.monthsSaved} months`,
      `${l.monthsSaved} months`,
      fmt(l.interestSaved),
      `${big.monthsWith}`,
      fmt(big.interestSaved),
    ];
    for (const years of [15, 20]) {
      const t = extraToPayOffIn(250_000, 6.5, 25, years)!;
      figures.push(
        `$${t.extraMonthly}`,
        fmt(overpayment({ ...base, monthlyOverpayment: t.extraMonthly })!.interestSaved),
      );
    }
    const t30 = extraToPayOffIn(300_000, 6.5, 30, 15)!;
    const r30 = overpayment({
      balance: 300_000,
      annualRate: 6.5,
      remainingYears: 30,
      monthlyOverpayment: t30.extraMonthly,
      lumpSum: 0,
    })!;
    figures.push(`$${t30.extraMonthly}`, fmt(t30.normalPayment), fmt(r30.interestSaved));
    expectInGuide("mortgage-payoff-calculator", ...figures);
  });
});
