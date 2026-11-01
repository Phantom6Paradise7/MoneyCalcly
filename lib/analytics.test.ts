import { describe, expect, it } from "vitest";
import { DEFAULT_GA_ID, resolveGaId } from "./analytics";

describe("resolveGaId", () => {
  it("loads the site's ID in Vercel production builds", () => {
    expect(resolveGaId({ VERCEL_ENV: "production" })).toBe(DEFAULT_GA_ID);
    expect(DEFAULT_GA_ID).toMatch(/^G-[A-Z0-9]+$/);
  });

  it("stays off locally and on preview deploys", () => {
    expect(resolveGaId({})).toBeUndefined();
    expect(resolveGaId({ VERCEL_ENV: "preview" })).toBeUndefined();
    expect(resolveGaId({ VERCEL_ENV: "development" })).toBeUndefined();
  });

  it("lets NEXT_PUBLIC_GA_ID override anywhere, ignoring blank values", () => {
    expect(resolveGaId({ NEXT_PUBLIC_GA_ID: "G-TEST123" })).toBe("G-TEST123");
    expect(resolveGaId({ NEXT_PUBLIC_GA_ID: " ", VERCEL_ENV: "production" })).toBe(DEFAULT_GA_ID);
  });
});
