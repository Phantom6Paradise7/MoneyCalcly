#!/usr/bin/env node
// Builds every favicon format from the brand mark in app/icon.svg (run after changing it):
//
//   npm run icons
//
//   app/favicon.ico        16, 32 and 48 px (PNG-compressed ICO entries)
//   app/icon.png           512 px
//   app/apple-icon.png     180 px, square corners (iOS rounds them itself)
//   public/icon-192.png    192 px, for the web manifest (app/manifest.ts)
//
// Next.js file-based metadata adds the <link rel="icon"> / "apple-touch-icon" tags for the
// files in app/. sharp ships with Next.js, so there's nothing extra to install.
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const svg = readFileSync("app/icon.svg", "utf8");
// Apple touch icons are masked to a rounded shape by iOS, so draw the background full-bleed.
const squareSvg = svg.replace(/(<rect[^>]*?) rx="[^"]*"/, "$1");

/** Renders the SVG to a square PNG, sampled at a high density so small sizes stay sharp. */
const png = (source, size) =>
  sharp(Buffer.from(source), { density: 72 * Math.max(1, Math.ceil(size / 32) * 4) })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();

/** ICO file whose entries are PNG images (supported by every current browser and Windows). */
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0); // width (0 = 256)
    e.writeUInt8(size >= 256 ? 0 : size, 1); // height
    e.writeUInt8(0, 2); // palette colours
    e.writeUInt8(0, 3); // reserved
    e.writeUInt16LE(1, 4); // colour planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

const icoSizes = [16, 32, 48];
const icoImages = await Promise.all(
  icoSizes.map(async (size) => ({ size, data: await png(svg, size) })),
);
writeFileSync("app/favicon.ico", ico(icoImages));
writeFileSync("app/icon.png", await png(svg, 512));
writeFileSync("app/apple-icon.png", await png(squareSvg, 180));
writeFileSync("public/icon-192.png", await png(svg, 192));
console.log("Wrote app/favicon.ico, app/icon.png, app/apple-icon.png, public/icon-192.png");
