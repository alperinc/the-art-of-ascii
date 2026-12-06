// MOTION engine benchmark (DOM-free parts): per-frame cost of every source, loop seams, and GIF
// encoder throughput. Run: node --expose-gc bench/motion-bench.mjs [image]
import fs from "fs";
import sharp from "sharp";
import { sampleImage, rowsFor } from "../src/utils/ascii/sampler.js";
import { EFFECTS, GENERATORS, imageSource, generatorSource } from "../src/utils/motion/sources.js";
import { GifEncoder, rampQuantizer, frameDelays } from "../src/utils/motion/gif.js";

const imgPath = process.argv[2] || "public/start.jpg";
const { data, info } = await sharp(imgPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const img = { data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.length), width: info.width, height: info.height };
const atlasFile = JSON.parse(fs.readFileSync("bench/atlas.json", "utf8"));
const CELL_ASPECT = atlasFile.asciiTone.cellAspect; // measured font cell width / height

const median = (a) => a.sort((x, y) => x - y)[a.length >> 1];
function time(fn, frames = 60) {
  for (let i = 0; i < 5; i++) fn(i / 5); // warm-up
  const t = [];
  for (let i = 0; i < frames; i++) {
    const t0 = performance.now();
    fn(i / frames);
    t.push(performance.now() - t0);
  }
  return +median(t).toFixed(3);
}
function seam(fn) {
  const a = Float32Array.from(fn(0).tone);
  const b = fn(1).tone;
  let d = 0;
  for (let i = 0; i < a.length; i++) d = Math.max(d, Math.abs(a[i] - b[i]));
  return d;
}

const results = { image: `${imgPath} ${info.width}x${info.height}`, sources: [], gif: {} };
for (const [gridName, sx, sy] of [["tone 1x1", 1, 1], ["shape 3x4", 3, 4], ["braille 2x4", 2, 4]]) {
  for (const cols of [100, 200]) {
    const rows = rowsFor(cols, img.width, img.height, CELL_ASPECT);
    const t0 = performance.now();
    const base = sampleImage(img, cols, rows, sx, sy);
    const sampleMs = +(performance.now() - t0).toFixed(2);
    for (const effect of Object.keys(EFFECTS)) {
      const fn = imageSource(base, effect, 0.6, { binAspect: (CELL_ASPECT * sy) / sx, paperTone: 1 });
      results.sources.push({ grid: gridName, cols, rows, source: `image:${effect}`, msPerFrame: time(fn), seam: seam(fn), baseSampleMs: sampleMs });
    }
    for (const key of Object.keys(GENERATORS)) {
      const r = Math.round(cols * CELL_ASPECT * 9 / 16);
      const fn = generatorSource(key, cols, r, sx, sy, CELL_ASPECT);
      results.sources.push({ grid: gridName, cols, rows: r, source: key, msPerFrame: time(fn, 30), seam: seam(fn) });
    }
  }
}

// GIF: 60 frames 960x540 of a moving soft pattern, 16-level ramp
{
  const W = 960, H = 540, n = 60;
  const q = rampQuantizer("#000000", "#ffffff", 16);
  const rgba = new Uint8ClampedArray(W * H * 4);
  const idx = new Uint8Array(W * H);
  const enc = new GifEncoder(W, H, q.palette);
  const delays = frameDelays(n, 15);
  let encodeMs = 0;
  for (let f = 0; f < n; f++) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = 127.5 + 127.5 * Math.sin(x * 0.02 + (f / n) * 2 * Math.PI) * Math.cos(y * 0.03);
      const o = (y * W + x) * 4;
      rgba[o] = rgba[o + 1] = rgba[o + 2] = v;
      rgba[o + 3] = 255;
    }
    const t0 = performance.now();
    enc.addFrame(q.index(rgba, idx), delays[f]);
    encodeMs += performance.now() - t0;
  }
  const bytes = enc.finish();
  results.gif = { frames: n, size: `${W}x${H}`, msPerFrame: +(encodeMs / n).toFixed(1), kb: Math.round(bytes.length / 1024), loopCs: delays.reduce((a, b) => a + b, 0) };
}

fs.writeFileSync("bench/motion-results.json", JSON.stringify(results, null, 1));
const worstSeam = Math.max(...results.sources.map((s) => s.seam));
console.table(results.sources.filter((s) => s.cols === 200).map(({ grid, source, msPerFrame }) => ({ grid, source, msPerFrame })));
console.log("worst seam over all sources:", worstSeam, "| GIF:", results.gif);
