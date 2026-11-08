import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { allUrls, describeStatus, normalizeUrls } from "../scripts/indexnow.mjs";
import { INDEXNOW_KEY } from "./site";

describe("IndexNow", () => {
  it("uses a 32-character lowercase hex key served from public/<key>.txt", () => {
    expect(INDEXNOW_KEY).toMatch(/^[0-9a-f]{32}$/);
    const file = readFileSync(join(process.cwd(), "public", `${INDEXNOW_KEY}.txt`), "utf8");
    expect(file).toBe(INDEXNOW_KEY); // exactly the key: no newline, BOM or spaces
  });

  it("submits exactly the pages in the sitemap", () => {
    const fromSitemap = sitemap().map((entry) => entry.url);
    expect([...allUrls()].sort()).toEqual([...fromSitemap].sort());
    expect(allUrls().every((u: string) => u.startsWith("https://clearmoneycalcs.com/"))).toBe(true);
  });

  it("normalizes paths and full URLs to the sitemap's form", () => {
    expect(
      normalizeUrls([
        "/loans/loan-calculator",
        "https://clearmoneycalcs.com/loans/loan-calculator/",
        "http://clearmoneycalcs.com/debt#faq",
        "/",
      ]),
    ).toEqual([
      "https://clearmoneycalcs.com/loans/loan-calculator",
      "https://clearmoneycalcs.com/debt",
      "https://clearmoneycalcs.com/",
    ]);
  });

  it("undoes Git Bash's rewrite of /paths into Windows paths", () => {
    expect(
      normalizeUrls(["C:/Program Files/Git/loans/loan-calculator", "loans/car-loan-calculator"]),
    ).toEqual([
      "https://clearmoneycalcs.com/loans/loan-calculator",
      "https://clearmoneycalcs.com/loans/car-loan-calculator",
    ]);
  });

  it("refuses URLs on another host", () => {
    expect(() => normalizeUrls(["https://example.com/page"])).toThrow(
      /not on clearmoneycalcs\.com/,
    );
  });

  it("explains every documented response code", () => {
    expect(describeStatus(200)).toMatch(/^200 OK/);
    expect(describeStatus(202)).toMatch(/validating your key/);
    expect(describeStatus(400)).toMatch(/invalid format/);
    expect(describeStatus(403)).toMatch(/key not valid/);
    expect(describeStatus(422)).toMatch(/don't belong/);
    expect(describeStatus(429)).toMatch(/try again later/);
  });
});

describe("IndexNow script under plain Node", () => {
  it("loads the registry without a bundler (npm run indexnow -- --dry-run)", () => {
    const out = execFileSync(
      process.execPath,
      ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/indexnow.mjs", "--dry-run"],
      { encoding: "utf8" },
    );
    expect(out).toMatch(/Submitting all \d+ URL\(s\)/);
    expect(out).toContain("nothing was sent");
  });
});
