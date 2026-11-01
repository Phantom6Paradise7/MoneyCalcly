import { describe, expect, it } from "vitest";
import {
  addMonths,
  formatDuration,
  formatYearMonth,
  parseYearMonth,
  toYearMonthValue,
} from "./yearMonth";

describe("yearMonth helpers", () => {
  it("parses and formats YYYY-MM values", () => {
    expect(parseYearMonth("2030-06")).toEqual({ year: 2030, month: 6 });
    expect(parseYearMonth("2030-13")).toBeNull();
    expect(toYearMonthValue({ year: 2030, month: 6 })).toBe("2030-06");
    expect(formatYearMonth({ year: 2030, month: 6 })).toBe("June 2030");
  });

  it("adds months across year boundaries", () => {
    expect(addMonths({ year: 2026, month: 11 }, 2)).toEqual({ year: 2027, month: 1 });
    expect(addMonths({ year: 2026, month: 11 }, 46)).toEqual({ year: 2030, month: 9 });
  });

  it("describes durations in years and months", () => {
    expect(formatDuration(46)).toBe("3 years 10 months");
    expect(formatDuration(12)).toBe("1 year");
    expect(formatDuration(1)).toBe("1 month");
    expect(formatDuration(0)).toBe("0 months");
  });
});
