# @clearmoneycalcs/finance

A dependency-free calculation library built from ClearMoney Calcs' existing TypeScript formulas.

This package is not yet published. Build and install the local tarball before using the examples.

```js
const { calculateMonthlyPayment, payoffWithPayment } = require("@clearmoneycalcs/finance");

calculateMonthlyPayment(1200, 0, 12); // 100
payoffWithPayment(1000, 12, 510); // two payments, 15 interest
```

Exports include fixed-rate loan payments and schedules, mortgage estimates, loan payoff comparisons, credit card payoff, debt plans, compound growth and savings goals. TypeScript declarations are included. Rates are annual percentages (6 means 6%); monetary values are in currency units, not cents. Loan schedules round monthly interest to cents; growth projections retain floating-point precision. Mortgage PMI assumptions are US-specific. Results are educational estimates, not financial advice. Invalid inputs may return null, NaN or an empty schedule depending on the function. Validate inputs and bound durations and amounts before accepting untrusted data.

## Build

From the repository root, run `npm ci` then `node scripts/build-finance-package.mjs`. The script prints the temporary tarball path and tests the installed package. No website source is modified.

MIT license; see the repository contribution guidelines.
