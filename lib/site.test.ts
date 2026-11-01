import { afterEach, describe, expect, it, vi } from "vitest";

// SITE_URL is read at import time, so each case stubs the env and re-imports the module.
async function loadSite(env: Record<string, string | undefined>) {
  vi.resetModules();
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v as string);
  return import("./site");
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("SITE_URL", () => {
  it("falls back to the production domain when unset or empty", async () => {
    expect((await loadSite({ NEXT_PUBLIC_SITE_URL: undefined })).SITE_URL).toBe(
      "https://clearmoneycalcs.com",
    );
    expect((await loadSite({ NEXT_PUBLIC_SITE_URL: "  " })).SITE_URL).toBe(
      "https://clearmoneycalcs.com",
    );
  });

  it("uses the env value without a trailing slash", async () => {
    const site = await loadSite({ NEXT_PUBLIC_SITE_URL: "https://preview.example.com/" });
    expect(site.SITE_URL).toBe("https://preview.example.com");
    expect(site.absoluteUrl("loans")).toBe("https://preview.example.com/loans");
    expect(site.absoluteUrl("/loans")).toBe("https://preview.example.com/loans");
  });

  it("refuses localhost in a Vercel production build", async () => {
    await expect(
      loadSite({ NEXT_PUBLIC_SITE_URL: "http://localhost:3000", VERCEL_ENV: "production" }),
    ).rejects.toThrow(/production build/);
    // Local dev and previews may use localhost.
    expect(
      (await loadSite({ NEXT_PUBLIC_SITE_URL: "http://localhost:3000", VERCEL_ENV: "preview" }))
        .SITE_URL,
    ).toBe("http://localhost:3000");
  });
});

describe("STATIC_PAGES", () => {
  it("has a valid ISO date for every info page", async () => {
    const { STATIC_PAGES } = await loadSite({});
    for (const [path, updated] of Object.entries(STATIC_PAGES)) {
      expect(path.startsWith("/"), path).toBe(true);
      expect(updated, path).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(updated)), path).toBe(false);
    }
  });
});
