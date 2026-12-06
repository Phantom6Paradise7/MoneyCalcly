import { describe, expect, it } from "vitest";
import { DEFAULT_GA_ID, resolveGaId } from "./analytics";

describe("resolveGaId", () => {
  it("requires privacy verification for the site's production stream", () => {
    expect(resolveGaId({ VERCEL_ENV: "production" })).toBeUndefined();
    expect(resolveGaId({ VERCEL_ENV: "production", GA4_VERIFIED_STREAM_ID: DEFAULT_GA_ID })).toBe(
      DEFAULT_GA_ID,
    );
    expect(DEFAULT_GA_ID).toMatch(/^G-[A-Z0-9]+$/);
  });

  it("stays off locally and on preview deploys", () => {
    expect(resolveGaId({})).toBeUndefined();
    expect(resolveGaId({ VERCEL_ENV: "preview" })).toBeUndefined();
    expect(resolveGaId({ VERCEL_ENV: "development" })).toBeUndefined();
  });

  it("verifies the configured override independently and rejects malformed IDs", () => {
    expect(resolveGaId({ NEXT_PUBLIC_GA_ID: "G-TEST123" })).toBeUndefined();
    expect(
      resolveGaId({ NEXT_PUBLIC_GA_ID: "G-TEST123", GA4_VERIFIED_STREAM_ID: DEFAULT_GA_ID }),
    ).toBeUndefined();
    expect(
      resolveGaId({ NEXT_PUBLIC_GA_ID: "G-TEST123", GA4_VERIFIED_STREAM_ID: "G-TEST123" }),
    ).toBe("G-TEST123");
    expect(
      resolveGaId({
        NEXT_PUBLIC_GA_ID: " ",
        VERCEL_ENV: "production",
        GA4_VERIFIED_STREAM_ID: DEFAULT_GA_ID,
      }),
    ).toBe(DEFAULT_GA_ID);
    expect(
      resolveGaId({ NEXT_PUBLIC_GA_ID: "invalid", GA4_VERIFIED_STREAM_ID: "invalid" }),
    ).toBeUndefined();
  });
});
