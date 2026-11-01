import { describe, expect, it } from "vitest";
import {
  calculateOvertime,
  calculateRaise,
  hourlyToSalary,
  salaryToHourly,
  type WorkSchedule,
} from "./salary";

const fullTime: WorkSchedule = {
  hoursPerWeek: 40,
  weeksPerYear: 52,
  daysPerWeek: 5,
  paidDaysOff: 10,
};

describe("salaryToHourly", () => {
  it("converts $60,000 on a 40-hour, 52-week schedule", () => {
    const r = salaryToHourly(60_000, fullTime);
    expect(r?.hourly).toBeCloseTo(28.85, 2);
    expect(r?.daily).toBeCloseTo(230.77, 2);
    expect(r?.weekly).toBeCloseTo(1_153.85, 2);
    expect(r?.biweekly).toBeCloseTo(2_307.69, 2);
    expect(r?.monthly).toBeCloseTo(5_000, 9);
    expect(r?.yearly).toBeCloseTo(60_000, 9);
  });

  it("raises the effective rate per hour actually worked by the paid days off", () => {
    const r = salaryToHourly(60_000, fullTime);
    expect(r?.paidHoursPerYear).toBe(2_080);
    expect(r?.workedHoursPerYear).toBe(2_000);
    expect(r?.effectiveHourly).toBeCloseTo(30, 9);
  });

  it("handles part-time schedules", () => {
    const r = salaryToHourly(75_000, {
      hoursPerWeek: 37.5,
      weeksPerYear: 52,
      daysPerWeek: 5,
      paidDaysOff: 25,
    });
    expect(r?.hourly).toBeCloseTo(38.46, 2);
    expect(r?.workedHoursPerYear).toBe(1_762.5);
    expect(r?.effectiveHourly).toBeCloseTo(42.55, 2);
  });

  it("rejects invalid schedules", () => {
    expect(salaryToHourly(60_000, { ...fullTime, hoursPerWeek: 0 })).toBeNull();
    expect(salaryToHourly(60_000, { ...fullTime, weeksPerYear: 53 })).toBeNull();
    expect(salaryToHourly(60_000, { ...fullTime, paidDaysOff: 260 })).toBeNull();
    expect(salaryToHourly(-1, fullTime)).toBeNull();
  });
});

describe("hourlyToSalary", () => {
  it("converts $25 an hour and values paid time off", () => {
    const r = hourlyToSalary(25, { ...fullTime, paidDaysOff: 15 });
    expect(r?.yearly).toBe(52_000);
    expect(r?.monthly).toBeCloseTo(4_333.33, 2);
    expect(r?.biweekly).toBe(2_000);
    expect(r?.paidTimeOffValue).toBe(3_000);
    expect(r?.effectiveHourly).toBeCloseTo(26.53, 2);
  });

  it("uses fewer paid weeks for seasonal or unpaid-leave schedules", () => {
    const r = hourlyToSalary(20, {
      hoursPerWeek: 30,
      weeksPerYear: 50,
      daysPerWeek: 5,
      paidDaysOff: 0,
    });
    expect(r?.yearly).toBe(30_000);
    expect(r?.monthly).toBe(2_500);
    expect(r?.effectiveHourly).toBe(20);
  });

  it("round-trips with salaryToHourly", () => {
    const hourly = salaryToHourly(83_200, fullTime)?.hourly ?? NaN;
    expect(hourlyToSalary(hourly, fullTime)?.yearly).toBeCloseTo(83_200, 6);
  });
});

describe("calculateOvertime", () => {
  it("pays time and a half on overtime hours", () => {
    const r = calculateOvertime(20, 40, 5, 1.5);
    expect(r?.regularPay).toBe(800);
    expect(r?.overtimeRate).toBe(30);
    expect(r?.overtimePay).toBe(150);
    expect(r?.totalPay).toBe(950);
    expect(r?.averageHourly).toBeCloseTo(21.11, 2);
  });

  it("pays double time", () => {
    expect(calculateOvertime(20, 40, 5, 2)?.totalPay).toBe(1_000);
  });

  it("handles fractional rates and no overtime", () => {
    expect(calculateOvertime(18.5, 40, 10, 1.5)?.totalPay).toBeCloseTo(1_017.5, 9);
    expect(calculateOvertime(18.5, 40, 0, 1.5)?.overtimePay).toBe(0);
    expect(calculateOvertime(18.5, 0, 0, 1.5)?.averageHourly).toBe(0);
  });

  it("rejects invalid input", () => {
    expect(calculateOvertime(-1, 40, 5, 1.5)).toBeNull();
    expect(calculateOvertime(20, 40, 5, 0.5)).toBeNull();
    expect(calculateOvertime(20, NaN, 5, 1.5)).toBeNull();
  });
});

describe("calculateRaise", () => {
  it("applies a percentage raise", () => {
    const r = calculateRaise(60_000, 5, "percent");
    expect(r?.newSalary).toBe(63_000);
    expect(r?.increase).toBe(3_000);
    expect(r?.perMonth).toBe(250);
    expect(r?.perPaycheck).toBeCloseTo(115.38, 2);
  });

  it("applies a fixed amount and reports the percentage", () => {
    const r = calculateRaise(60_000, 2_500, "amount");
    expect(r?.newSalary).toBe(62_500);
    expect(r?.increasePercent).toBeCloseTo(4.17, 2);
  });

  it("supports pay cuts but not below zero", () => {
    expect(calculateRaise(50_000, -10, "percent")?.newSalary).toBe(45_000);
    expect(calculateRaise(50_000, -60_000, "amount")).toBeNull();
    expect(calculateRaise(0, 5, "percent")).toBeNull();
  });
});
