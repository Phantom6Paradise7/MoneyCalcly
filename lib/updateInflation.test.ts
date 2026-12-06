import { describe, expect, it } from "vitest";
import {
  annualChange,
  localDate,
  merge,
  parseBls,
  parseOns,
  parseStatCan,
  statCanDailyUrls,
} from "../scripts/update-inflation.mjs";

// Payload shapes copied from the live APIs (values from the September 2026 releases).
const bls = {
  status: "REQUEST_SUCCEEDED",
  Results: {
    series: [
      {
        data: [
          { year: "2026", period: "M09", value: "336.940", latest: "true" },
          { year: "2026", period: "M08", value: "334.980" },
          { year: "2025", period: "M10", value: "-" },
          { year: "2025", period: "M09", value: "324.800" },
        ],
      },
    ],
  },
};
const ons = {
  months: [
    { year: "2026", month: "August", value: "3.1", updateDate: "2026-09-15T23:00:00.000Z" },
    { year: "2026", month: "September", value: "3.5", updateDate: "2026-10-20T23:00:00.000Z" },
  ],
};
const statcan = [
  {
    status: "SUCCESS",
    object: {
      vectorDataPoint: [
        { refPer: "2025-09-01", value: 164.9, releaseTime: "2025-10-21T08:30" },
        { refPer: "2026-08-01", value: 169.8, releaseTime: "2026-09-14T08:30" },
        { refPer: "2026-09-01", value: 170, releaseTime: "2026-10-19T08:30" },
      ],
    },
  },
];

describe("inflation updater parsers", () => {
  it("BLS: 12-month change from the CPI-U index, skipping missing months", () => {
    expect(parseBls(bls)).toEqual({ period: "2026-09", rate: 3.7 });
    expect(() => parseBls({ status: "REQUEST_NOT_PROCESSED" })).toThrow();
  });

  it("BLS: uses the prior comparable month when the newest one lacks a year-ago index", () => {
    const data = [{ year: "2026", period: "M10", value: "337.511" }, ...bls.Results.series[0].data];
    expect(parseBls({ ...bls, Results: { series: [{ data }] } })).toEqual({
      period: "2026-09",
      rate: 3.7,
    });
    expect(() => parseBls({ ...bls, Results: { series: [{ data: data.slice(0, 1) }] } })).toThrow(
      "no comparable 12-month CPI data",
    );
  });

  it("ONS: annual rate as published, release date in UK time", () => {
    expect(parseOns(ons)).toEqual({ period: "2026-09", rate: 3.5, released: "2026-10-21" });
  });

  it("Statistics Canada: year-over-year change from the index", () => {
    expect(parseStatCan(statcan)).toEqual({ period: "2026-09", rate: 3.1, released: "2026-10-19" });
  });

  it("rounds and converts dates like the agencies", () => {
    expect(annualChange(336.94, 324.8)).toBe(3.7);
    expect(annualChange(100, 100)).toBe(0);
    expect(localDate("2026-10-20T23:00:00.000Z", "Europe/London")).toBe("2026-10-21");
    expect(statCanDailyUrls("2026-10-19")[0]).toBe(
      "https://www150.statcan.gc.ca/n1/daily-quotidien/261019/dq261019a-eng.htm",
    );
  });
});

describe("merge", () => {
  const stored = {
    rate: 3.7,
    period: "2026-09",
    released: "2026-10-14",
    url: "https://www.bls.gov/news.release/cpi.nr0.htm",
    updated: "2026-11-03",
  };

  it("takes a newer month, dating it today when the source has no release date", () => {
    expect(merge(stored, { period: "2026-10", rate: 3.9 }, "2026-11-13")).toEqual({
      ...stored,
      period: "2026-10",
      rate: 3.9,
      released: "2026-11-13",
      updated: "2026-11-13",
    });
  });

  it("ignores the same figure and older months", () => {
    expect(merge(stored, { period: "2026-09", rate: 3.7 }, "2026-11-13")).toBeNull();
    expect(merge(stored, { period: "2026-08", rate: 3.4 }, "2026-11-13")).toBeNull();
  });

  it("rejects implausible rates instead of storing them", () => {
    expect(() => merge(stored, { period: "2026-10", rate: NaN }, "2026-11-13")).toThrow();
    expect(() => merge(stored, { period: "2026-10", rate: 250 }, "2026-11-13")).toThrow();
  });
});
