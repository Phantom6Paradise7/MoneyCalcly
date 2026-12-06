import dynamic from "next/dynamic";
import type { ComponentType } from "react";

// One calculator per tool slug. next/dynamic keeps SSR but splits each calculator into its own
// chunk, so a tool page only ships the JavaScript for its own calculator.
export const calculators: Record<string, ComponentType> = {
  "loan-calculator": dynamic(() => import("./LoanCalculator").then((m) => m.LoanCalculator)),
  "loan-payoff-calculator": dynamic(() =>
    import("./LoanPayoffCalculator").then((m) => m.LoanPayoffCalculator),
  ),
  "mortgage-calculator": dynamic(() =>
    import("./MortgageCalculator").then((m) => m.MortgageCalculator),
  ),
  "car-loan-calculator": dynamic(() =>
    import("./CarLoanCalculator").then((m) => m.CarLoanCalculator),
  ),
  "compound-interest-calculator": dynamic(() =>
    import("./CompoundInterestCalculator").then((m) => m.CompoundInterestCalculator),
  ),
  "savings-goal-calculator": dynamic(() =>
    import("./SavingsGoalCalculator").then((m) => m.SavingsGoalCalculator),
  ),
  "inflation-calculator": dynamic(() =>
    import("./InflationCalculator").then((m) => m.InflationCalculator),
  ),
  "salary-to-hourly-calculator": dynamic(() =>
    import("./PayConverterCalculator").then((m) => m.SalaryToHourlyCalculator),
  ),
  "hourly-to-salary-calculator": dynamic(() =>
    import("./PayConverterCalculator").then((m) => m.HourlyToSalaryCalculator),
  ),
  "overtime-calculator": dynamic(() =>
    import("./OvertimeCalculator").then((m) => m.OvertimeCalculator),
  ),
  "raise-calculator": dynamic(() => import("./RaiseCalculator").then((m) => m.RaiseCalculator)),
  "credit-card-payoff-calculator": dynamic(() =>
    import("./CreditCardPayoffCalculator").then((m) => m.CreditCardPayoffCalculator),
  ),
  "debt-snowball-calculator": dynamic(() =>
    import("./DebtSnowballCalculator").then((m) => m.DebtSnowballCalculator),
  ),
  "personal-loan-calculator": dynamic(() =>
    import("./PersonalLoanCalculator").then((m) => m.PersonalLoanCalculator),
  ),
  "student-loan-calculator": dynamic(() =>
    import("./StudentLoanCalculator").then((m) => m.StudentLoanCalculator),
  ),
  "rent-vs-buy-calculator": dynamic(() =>
    import("./RentVsBuyCalculator").then((m) => m.RentVsBuyCalculator),
  ),
  "401k-calculator": dynamic(() =>
    import("./FourOhOneKCalculator").then((m) => m.FourOhOneKCalculator),
  ),
  "rrsp-calculator": dynamic(() => import("./RrspCalculator").then((m) => m.RrspCalculator)),
  "car-loan-calculator-canada": dynamic(() =>
    import("./CarLoanCanadaCalculator").then((m) => m.CarLoanCanadaCalculator),
  ),
  "mortgage-calculator-uk": dynamic(() =>
    import("./UkMortgageCalculator").then((m) => m.UkMortgageCalculator),
  ),
  "take-home-pay-calculator-uk": dynamic(() =>
    import("./TakeHomePayUkCalculator").then((m) => m.TakeHomePayUkCalculator),
  ),
  "paycheck-calculator": dynamic(() =>
    import("./PaycheckCalculator").then((m) => m.PaycheckCalculator),
  ),
  "first-time-buyer-mortgage-calculator-uk": dynamic(() =>
    import("./FirstTimeBuyerUkCalculator").then((m) => m.FirstTimeBuyerUkCalculator),
  ),
  "remortgage-calculator-uk": dynamic(() =>
    import("./RemortgageUkCalculator").then((m) => m.RemortgageUkCalculator),
  ),
  "mortgage-overpayment-calculator-uk": dynamic(() =>
    import("./OverpaymentUkCalculator").then((m) => m.OverpaymentUkCalculator),
  ),
  "mortgage-payoff-calculator": dynamic(() =>
    import("./MortgagePayoffCalculator").then((m) => m.MortgagePayoffCalculator),
  ),
};
