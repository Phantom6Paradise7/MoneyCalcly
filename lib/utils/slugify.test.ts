import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { nodeText, slugify } from "./slugify";

describe("slugify", () => {
  it("makes URL-safe heading ids", () => {
    expect(slugify("How the loan payment formula works")).toBe(
      "how-the-loan-payment-formula-works",
    );
    expect(slugify("Fixed vs variable interest rates")).toBe("fixed-vs-variable-interest-rates");
    expect(slugify("  Q&A: what's next?  ")).toBe("q-and-a-what-s-next");
  });

  it("reads text from nested React nodes", () => {
    const node = ["Why ", createElement("strong", null, "early"), " payments"];
    expect(nodeText(node)).toBe("Why early payments");
  });
});
