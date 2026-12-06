// Round-trip check of src/utils/motion/gif.js: encode frames, decode with sharp (libvips' GIF
// reader, an independent decoder) and compare every pixel.
import sharp from "sharp";
import { GifEncoder, rampQuantizer, medianCutQuantizer, frameDelays } from "../src/utils/motion/gif.js";

function check(name, W, H, nFrames, makeFrame, quant) {
  const frames = Array.from({ length: nFrames }, (_, f) => makeFrame(f));
  const q = quant(frames);
  const enc = new GifEncoder(W, H, q.palette);
  const delays = frameDelays(nFrames, 12);
  const idx = [];
  for (let f = 0; f < nFrames; f++) {
    const ind = q.index(frames[f], new Uint8Array(W * H));
    idx.push(ind);
    enc.addFrame(ind, delays[f]);
  }
  const gif = enc.finish();
  return sharp(Buffer.from(gif), { animated: true }).raw().ensureAlpha().toBuffer({ resolveWithObject: true }).then(({ data, info }) => {
    const pages = info.pageHeight ? info.height / info.pageHeight : 1;
    let bad = 0;
    // pages that merged (identical frames) are dropped by the encoder: compare unique frames
    const unique = idx.filter((ind, i) => i === 0 || ind.some((v, k) => v !== idx[i - 1][k]));
    for (let f = 0; f < unique.length; f++) {
      for (let i = 0; i < W * H; i++) {
        const o = (f * W * H + i) * 4;
        const c = unique[f][i] * 3;
        if (data[o] !== q.palette[c] || data[o + 1] !== q.palette[c + 1] || data[o + 2] !== q.palette[c + 2]) bad++;
      }
    }
    console.log(`${name}: ${W}x${H}, ${nFrames} frames -> ${pages} pages (${unique.length} unique), ${gif.length} B, mismatched px: ${bad}`);
    return bad;
  });
}

const rand = (s) => () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296);
let bad = 0;
// noise defeats the dictionary: forces table resets (clear codes) many times
bad += await check("noise 256 colours", 301, 177, 3, (f) => {
  const r = rand(f + 1), d = new Uint8Array(301 * 177 * 4);
  for (let i = 0; i < d.length; i += 4) { d[i] = r() * 256; d[i + 1] = r() * 256; d[i + 2] = r() * 256; d[i + 3] = 255; }
  return d;
}, (fr) => medianCutQuantizer(fr, "#000000", 256));
// moving bar: dirty rectangles + an identical frame (merged)
bad += await check("bar 16-level ramp", 160, 90, 6, (f) => {
  const d = new Uint8Array(160 * 90 * 4), k = Math.min(f, 4);
  for (let y = 0; y < 90; y++) for (let x = 0; x < 160; x++) {
    const o = (y * 160 + x) * 4, on = x >= 20 + k * 25 && x < 40 + k * 25 && y > 30 && y < 60;
    const v = on ? 255 : (x * 255) / 159 * 0.3;
    d[o] = d[o + 1] = d[o + 2] = v; d[o + 3] = 255;
  }
  return d;
}, () => rampQuantizer("#000000", "#ffffff", 16));
// tiny and 2-colour edge cases
bad += await check("1x1 two colours", 1, 1, 2, (f) => Uint8Array.from([f * 255, f * 255, f * 255, 255]), () => rampQuantizer("#000000", "#ffffff", 2));
console.log(bad ? "FAIL" : "OK: all decoded pixels match");
process.exit(bad ? 1 : 0);
