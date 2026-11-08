import { describe, expect, it } from "vitest";
import { canonicalPath } from "./normalizePath";

describe("canonicalPath", () => {
  it("lowercases paths with capitals", () => {
    expect(canonicalPath("/Loans/Loan-Calculator")).toBe("/loans/loan-calculator");
    expect(canonicalPath("/SALARY/paycheck-calculator/Texas")).toBe(
      "/salary/paycheck-calculator/texas",
    );
  });

  it("removes a trailing slash in the same step", () => {
    expect(canonicalPath("/Loans/")).toBe("/loans");
    expect(canonicalPath("/loans/loan-calculator/")).toBe("/loans/loan-calculator");
  });

  it("leaves canonical paths alone, including the home page", () => {
    expect(canonicalPath("/")).toBeNull();
    expect(canonicalPath("/loans/loan-calculator")).toBeNull();
  });

  it("keeps percent-escapes as they are", () => {
    expect(canonicalPath("/caf%C3%A9")).toBeNull();
    expect(canonicalPath("/Caf%C3%A9")).toBe("/caf%C3%A9");
  });
});
