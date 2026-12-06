// Generates the PeekMarket logo and favicon set from branding/peekmarket-logo-source.png.
// Usage: node scripts/make-icons.mjs
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "branding", "peekmarket-logo-source.png");
const out = path.join(root, "public", "assets");
const BRAND = "#00CECB";

// Trimmed logo on a transparent square canvas.
const trimmed = await sharp(src).trim().toBuffer();
const { width, height } = await sharp(trimmed).metadata();
const side = Math.max(width, height);
const square = (pad) =>
  sharp(trimmed)
    .extend({
      top: Math.floor((side - height) / 2 + pad * side),
      bottom: Math.ceil((side - height) / 2 + pad * side),
      left: Math.floor((side - width) / 2 + pad * side),
      right: Math.ceil((side - width) / 2 + pad * side),
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

const logo = await square(0.04);
await sharp(logo).resize(512, 512).png().toFile(path.join(out, "logo.png"));
const icon = await square(0.08);
const png = (size) => sharp(icon).resize(size, size).png().toBuffer();

for (const [name, size] of [
  ["favicon-16x16.png", 16],
  ["favicon-32x32.png", 32],
  ["apple-touch-icon.png", 180],
  ["android-chrome-144x144.png", 144],
  ["android-chrome-192x192.png", 192],
  ["android-chrome-512x512.png", 512],
  ["mstile-150x150.png", 150],
]) fs.writeFileSync(path.join(out, name), await png(size));

// ICO with embedded PNG images (16, 32, 48).
async function ico(sizes) {
  const images = await Promise.all(sizes.map(png));
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  sizes.forEach((s, i) => {
    const e = 6 + i * 16;
    header.writeUInt8(s >= 256 ? 0 : s, e);
    header.writeUInt8(s >= 256 ? 0 : s, e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(images[i].length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += images[i].length;
  });
  return Buffer.concat([header, ...images]);
}
const favicon = await ico([16, 32, 48]);
fs.writeFileSync(path.join(out, "favicon.ico"), favicon);
fs.writeFileSync(path.join(root, "public", "favicon.ico"), favicon);

// Single-colour mask icon for Safari pinned tabs, traced from the alpha channel is overkill:
// embed the PNG instead (Safari falls back to the favicon when the mask is not a pure path).
const b64 = (await png(512)).toString("base64");
fs.writeFileSync(
  path.join(out, "safari-pinned-tab.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512"><image width="512" height="512" xlink:href="data:image/png;base64,${b64}"/></svg>\n`,
);
console.log("icons written to public/assets (brand colour", BRAND + ")");
