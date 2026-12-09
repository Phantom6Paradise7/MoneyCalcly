/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const finance = require("@clearmoneycalcs/finance");

assert.equal(finance.calculateMonthlyPayment(1200, 0, 12), 100);
assert.equal(finance.amortizationSchedule(100, 0, 3).at(-1).balance, 0);
assert.equal(finance.payoffWithPayment(1000, 12, 510).totalInterest, 15);
assert.equal(
  finance.calculateMortgage({ homePrice: 120000, downPayment: 0, annualRate: 0, years: 10 })
    .principalAndInterest,
  1000,
);
assert.equal(
  finance.compoundGrowth({
    principal: 100,
    monthlyContribution: 10,
    annualRate: 0,
    years: 1,
    compounding: "monthly",
  }).finalBalance,
  220,
);
assert.equal(finance.loanPaymentDate("2028-01-31", 2), "2028-02-29");
assert.equal(
  finance.compareLoanPayoff({
    balance: 1000,
    annualRate: 12,
    basis: { payment: 510 },
    extraMonthly: 0,
    lumpSum: 500,
    fee: 20,
  }).netSavings,
  -10,
);
assert.equal(finance.payoffWithPayment(-1, 12, 10), null);
console.log("Finance package smoke tests passed");
