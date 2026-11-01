import { describe, expect, it } from "vitest";
import { adsTxt, publisherId } from "./ads";

describe("ads helpers", () => {
  it("converts an AdSense client ID to a publisher ID", () => {
    expect(publisherId("ca-pub-1234567890123456")).toBe("pub-1234567890123456");
    expect(publisherId("pub-1234567890123456")).toBe("pub-1234567890123456");
  });

  it("builds the ads.txt line from the client ID", () => {
    expect(adsTxt("ca-pub-1234567890123456")).toBe(
      "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n",
    );
  });

  it("serves a comment-only ads.txt when no client is set", () => {
    expect(adsTxt(undefined).startsWith("#")).toBe(true);
  });
});
