import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import manifest, { BRAND_COLOR } from "@/app/manifest";
import { MARK_PATHS } from "@/components/layout/Logo";

const read = (path: string) => readFileSync(join(process.cwd(), path));

describe("brand mark and favicons", () => {
  it("app/icon.svg draws the same mark as the header logo", () => {
    const svg = read("app/icon.svg").toString();
    expect(svg).toContain(MARK_PATHS.bar);
    expect(svg).toContain(MARK_PATHS.s);
    expect(svg).toContain(BRAND_COLOR);
  });

  it("favicon.ico holds 16, 32 and 48 px images", () => {
    const ico = read("app/favicon.ico");
    expect(ico.readUInt16LE(2)).toBe(1); // icon type
    const count = ico.readUInt16LE(4);
    const sizes = Array.from({ length: count }, (_, i) => ico.readUInt8(6 + 16 * i));
    expect(sizes).toEqual([16, 32, 48]);
  });

  it("PNG icons have the expected sizes", () => {
    const size = (path: string) => {
      const png = read(path);
      return [png.readUInt32BE(16), png.readUInt32BE(20)];
    };
    expect(size("app/icon.png")).toEqual([512, 512]);
    expect(size("app/apple-icon.png")).toEqual([180, 180]);
    expect(size("public/icon-192.png")).toEqual([192, 192]);
  });

  it("the manifest lists 192 and 512 px icons with the brand colour", () => {
    const m = manifest();
    expect(m.name).toBe("ClearMoney Calcs");
    expect(m.short_name).toBe("ClearMoney");
    expect(m.theme_color).toBe(BRAND_COLOR);
    expect(m.icons?.map((i) => i.sizes)).toEqual(["192x192", "512x512"]);
  });

  it("robots.txt doesn't block icons or the manifest", () => {
    const rules = [robots().rules].flat();
    for (const rule of rules) {
      expect(rule.allow).toBe("/");
      expect(rule.disallow).toBeUndefined();
    }
  });
});
