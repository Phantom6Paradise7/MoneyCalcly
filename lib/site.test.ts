import { describe, expect, it } from "vitest";
import { absoluteUrl } from "./site";

describe("absoluteUrl", () => {
  it("joins paths with or without a leading slash", () => {
    expect(absoluteUrl("/loans")).toMatch(/\/loans$/);
    expect(absoluteUrl("loans")).toMatch(/[^/]\/loans$/);
  });
});
