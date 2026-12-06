import { describe, expect, it } from "vitest";
import {
  MAX_MONTHS,
  payoffPriority,
  payoffWithPayment,
  payoffWithIllustrativeMinimum,
  paymentForMonths,
  personalLoan,
  planDebtPayoff,
  studentLoan,
  type Debt,
} from "./debt";

const cents = (n: number) => Math.round(n * 100);

describe("credit card payoff: fixed payment", () => {
  it("finds months, total interest and a smaller final payment", () => {
    const r = payoffWithPayment(6_000, 22.99, 200);
    expect(r?.status).toBe("ok");
    if (r?.status !== "ok") return;
    expect(r.months).toBe(46);
    expect(r.totalInterest).toBe(3_011.81);
    expect(r.totalPaid).toBe(9_011.81);
    expect(r.finalPayment).toBe(11.81);
  });

  it("pays off faster and cheaper with a bigger payment", () => {
    const r = payoffWithPayment(6_000, 22.99, 300);
    expect(r?.status === "ok" && r.months).toBe(26);
    expect(r?.status === "ok" && r.totalInterest).toBe(1_638.67);
  });

  it("warns instead of looping forever when the payment doesn't cover the interest", () => {
    expect(payoffWithPayment(6_000, 22.99, 100)).toEqual({
      status: "payment-too-low",
      monthlyInterest: 114.95,
      minimumPayment: 114.96,
    });
    // Exactly the interest still never reduces the balance.
    expect(payoffWithPayment(6_000, 22.99, 114.95)?.status).toBe("payment-too-low");
  });

  it("pays off even one cent over the interest, but reports anything over 100 years", () => {
    const slow = payoffWithPayment(6_000, 22.99, 114.96);
    expect(slow?.status === "ok" && slow.months).toBe(497);
    expect(payoffWithPayment(1_000_000, 1.2, 1_000.01)).toEqual({
      status: "too-long",
      maxMonths: MAX_MONTHS,
    });
  });

  it("handles 0% APR (balance transfer) and a zero balance", () => {
    const r = payoffWithPayment(3_000, 0, 250);
    expect(r?.status === "ok" && [r.months, r.totalInterest]).toEqual([12, 0]);
    expect(payoffWithPayment(0, 20, 50)).toMatchObject({ status: "ok", months: 0 });
  });

  it("keeps every row in cents so payments add up to balance + interest", () => {
    const r = payoffWithPayment(6_000, 22.99, 200);
    if (r?.status !== "ok") throw new Error("expected ok");
    const paid = r.schedule.reduce((s, row) => s + cents(row.payment), 0);
    expect(paid).toBe(cents(r.totalPaid));
    expect(r.schedule.at(-1)?.balance).toBe(0);
  });

  it("rejects invalid input", () => {
    expect(payoffWithPayment(-1, 20, 100)).toBeNull();
    expect(payoffWithPayment(1_000, 20, 0)).toBeNull();
    expect(payoffWithPayment(1_000, NaN, 100)).toBeNull();
  });
});

describe("credit card payoff: target months", () => {
  it("finds the payment to clear the balance in 24 or 36 months", () => {
    expect(paymentForMonths(6_000, 22.99, 24)).toMatchObject({
      monthlyPayment: 314.21,
      totalInterest: 1_541.05,
      totalPaid: 7_541.05,
    });
    expect(paymentForMonths(6_000, 22.99, 36)?.monthlyPayment).toBe(232.23);
  });

  it("splits evenly at 0% and rejects zero months", () => {
    expect(paymentForMonths(2_400, 0, 12)).toMatchObject({ monthlyPayment: 200, totalInterest: 0 });
    expect(paymentForMonths(2_400, 10, 0)).toBeNull();
  });
});

const example: Debt[] = [
  { name: "Credit card", balance: 6_500, apr: 24.99, minPayment: 160 },
  { name: "Personal loan", balance: 4_000, apr: 11.5, minPayment: 120 },
  { name: "Medical bill", balance: 900, apr: 0, minPayment: 50 },
];

describe("debt snowball vs avalanche", () => {
  it("snowball clears the smallest balance first", () => {
    const r = planDebtPayoff(example, 200, "snowball");
    if (r?.status !== "ok") throw new Error("expected ok");
    expect(r.payoffOrder.map((d) => [d.name, d.month])).toEqual([
      ["Medical bill", 4],
      ["Personal loan", 15],
      ["Credit card", 28],
    ]);
    expect(r.totalInterest).toBe(3_154.92);
  });

  it("avalanche targets the highest APR and costs less interest here", () => {
    const r = planDebtPayoff(example, 200, "avalanche");
    if (r?.status !== "ok") throw new Error("expected ok");
    expect(r.months).toBe(27);
    expect(r.totalInterest).toBe(2_428.69);
    expect(r.payoffOrder.map((d) => d.name)).toEqual([
      "Medical bill",
      "Credit card",
      "Personal loan",
    ]);
  });

  it("gives the same result for a single debt, matching a fixed-payment payoff", () => {
    const single: Debt[] = [{ name: "Card", balance: 6_000, apr: 22.99, minPayment: 150 }];
    const snow = planDebtPayoff(single, 50, "snowball");
    const ava = planDebtPayoff(single, 50, "avalanche");
    const direct = payoffWithPayment(6_000, 22.99, 200);
    if (snow?.status !== "ok" || ava?.status !== "ok" || direct?.status !== "ok") {
      throw new Error("expected ok");
    }
    expect(snow.totalInterest).toBe(ava.totalInterest);
    expect(snow.months).toBe(direct.months);
    expect(snow.totalInterest).toBe(direct.totalInterest);
  });

  it("breaks avalanche ties on equal APRs by the smaller balance", () => {
    const tied: Debt[] = [
      { name: "Big", balance: 5_000, apr: 18, minPayment: 100 },
      { name: "Small", balance: 1_000, apr: 18, minPayment: 25 },
    ];
    expect(payoffPriority(tied, "avalanche")).toEqual([1, 0]);
    const r = planDebtPayoff(tied, 200, "avalanche");
    expect(r?.status === "ok" && r.payoffOrder[0].name).toBe("Small");
  });

  it("charges no interest at 0% APR", () => {
    const zero: Debt[] = [
      { name: "A", balance: 1_000, apr: 0, minPayment: 100 },
      { name: "B", balance: 500, apr: 0, minPayment: 50 },
    ];
    const r = planDebtPayoff(zero, 50, "snowball");
    expect(r?.status === "ok" && [r.months, r.totalInterest, r.totalPaid]).toEqual([8, 0, 1_500]);
  });

  it("warns when the total monthly payment doesn't cover the interest", () => {
    const r = planDebtPayoff(
      [{ name: "Card", balance: 10_000, apr: 24, minPayment: 150 }],
      0,
      "avalanche",
    );
    expect(r).toEqual({ status: "payment-too-low", monthlyInterest: 200, monthlyBudget: 150 });
  });

  it("keeps the monthly budget fixed and makes the table add up exactly", () => {
    const r = planDebtPayoff(example, 200, "avalanche");
    if (r?.status !== "ok") throw new Error("expected ok");
    expect(r.schedule.slice(0, -1).every((m) => m.payment === 530)).toBe(true);
    const paid = r.schedule.reduce((s, m) => s + cents(m.payment), 0);
    const interest = r.schedule.reduce((s, m) => s + cents(m.interest), 0);
    expect(paid).toBe(cents(r.totalPaid));
    expect(paid).toBe(cents(11_400) + interest);
    expect(r.schedule.at(-1)?.balance).toBe(0);
  });

  it("rejects an empty list and invalid debts", () => {
    expect(planDebtPayoff([], 100, "snowball")).toBeNull();
    expect(
      planDebtPayoff([{ name: "X", balance: -5, apr: 10, minPayment: 10 }], 0, "snowball"),
    ).toBeNull();
  });
});

describe("personal loan with an origination fee", () => {
  it("raises the APR above the interest rate when the fee is deducted", () => {
    const r = personalLoan(10_000, 10, 36, 5, "percent");
    expect(r).toMatchObject({
      monthlyPayment: 322.67,
      fee: 500,
      netProceeds: 9_500,
      totalInterest: 1_616.2,
      totalCost: 2_116.2,
      totalRepaid: 11_616.2,
    });
    expect(r?.apr).toBeCloseTo(13.56, 2);
  });

  it("matches the interest rate when there is no fee", () => {
    expect(personalLoan(15_000, 11, 60, 0, "percent")?.apr).toBeCloseTo(11, 2);
  });

  it("treats a dollar fee the same as the equivalent percentage", () => {
    const pct = personalLoan(15_000, 11, 60, 6, "percent");
    const amt = personalLoan(15_000, 11, 60, 900, "amount");
    expect(amt?.fee).toBe(900);
    expect(amt?.apr).toBeCloseTo(pct?.apr ?? NaN, 9);
    expect(pct?.apr).toBeCloseTo(13.73, 2);
  });

  it("handles a 0% loan with a fee", () => {
    const r = personalLoan(12_000, 0, 12, 3, "percent");
    expect(r?.monthlyPayment).toBe(1_000);
    expect(r?.totalCost).toBe(360);
    expect(r?.apr).toBeGreaterThan(5);
  });

  it("rejects fees at or above the loan amount and invalid input", () => {
    expect(personalLoan(5_000, 10, 36, 5_000, "amount")).toBeNull();
    expect(personalLoan(5_000, 10, 36, -1, "percent")).toBeNull();
    expect(personalLoan(0, 10, 36, 0, "percent")).toBeNull();
  });
});

describe("student loan with extra payments", () => {
  it("shows the standard 10-year payment and the savings from $100 extra", () => {
    expect(studentLoan(30_000, 6.5, 10, 100)).toEqual({
      standard: { monthlyPayment: 340.64, months: 120, totalInterest: 10_877.41 },
      withExtra: { monthlyPayment: 440.64, months: 86, totalInterest: 7_530.37 },
      monthsSaved: 34,
      interestSaved: 3_347.04,
    });
  });

  it("saves more on longer terms", () => {
    expect(studentLoan(30_000, 6.5, 20, 100)?.interestSaved).toBe(11_904.18);
    expect(studentLoan(30_000, 6.5, 25, 100)?.monthsSaved).toBe(157);
  });

  it("saves nothing with no extra payment", () => {
    const r = studentLoan(30_000, 6.5, 10, 0);
    expect([r?.monthsSaved, r?.interestSaved]).toEqual([0, 0]);
  });

  it("handles 0% interest by only shortening the term", () => {
    const r = studentLoan(12_000, 0, 10, 50);
    expect(r?.standard.monthlyPayment).toBe(100);
    expect(r?.withExtra.months).toBe(80);
    expect(r?.interestSaved).toBe(0);
  });

  it("rejects invalid input", () => {
    expect(studentLoan(0, 6.5, 10, 100)).toBeNull();
    expect(studentLoan(30_000, 6.5, 10, -50)).toBeNull();
    expect(studentLoan(30_000, -1, 10, 0)).toBeNull();
  });
});

describe("illustrative declining card minimum", () => {
  it("matches a separate cent-by-cent calculation for $5,000 at 24%", () => {
    const r = payoffWithIllustrativeMinimum(5_000, 24);
    expect(r?.status).toBe("ok");
    if (r?.status !== "ok") throw new Error("Expected payoff");
    expect(r.schedule[0]).toEqual({
      month: 1,
      payment: 150,
      principal: 50,
      interest: 100,
      balance: 4950,
    });
    expect(r.schedule[1].payment).toBe(148.5);
    expect(r.months).toBe(201);
    expect(r.totalInterest).toBe(8_441.7);
    expect(r.schedule.at(-1)?.balance).toBe(0);
    expect(payoffWithPayment(5_000, 24, 300)).toMatchObject({
      months: 21,
      totalInterest: 1_143.33,
    });
  });
  it("caps the final payment at the balance due, and rejects invalid inputs", () => {
    expect(payoffWithIllustrativeMinimum(20, 0)).toMatchObject({
      months: 1,
      totalPaid: 20,
      totalInterest: 0,
    });
    expect(payoffWithIllustrativeMinimum(20, -1)).toBeNull();
  });
});
