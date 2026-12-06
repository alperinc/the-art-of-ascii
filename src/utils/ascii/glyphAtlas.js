// Measures glyphs of the font that is actually used for rendering.
//
// Each glyph is rasterised once into a cell (advance width × line height) and reduced to
//   density   – mean ink coverage of the whole cell (0..1)
//   signature – mean coverage of an sx × sy grid of sub-cells (shape descriptor)
// Measuring at runtime keeps tone and shape matching correct for whatever font the browser
// resolves, instead of relying on hand-tuned tables for one specific font.

export const FONT_STACK = 'ui-monospace, "Cascadia Mono", Consolas, "DejaVu Sans Mono", Menlo, monospace';
export const LINE_HEIGHT = 1; // line height in em used by preview and every exporter

const atlasCache = new Map();

/** Cell metrics (advance width and height in px) for a font size. */
export function measureCell(fontSize, fontFamily = FONT_STACK) {
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = `${fontSize}px ${fontFamily}`;
  return { cw: ctx.measureText("M").width, ch: fontSize * LINE_HEIGHT };
}

/**
 * @param {string[]} chars   glyphs to measure
 * @param {{sx:number, sy:number, fontFamily?:string, size?:number}} opts
 */
export function buildGlyphAtlas(chars, { sx, sy, fontFamily = FONT_STACK, size = 48 }) {
  const key = `${fontFamily}|${size}|${sx}x${sy}|${chars.join("")}`;
  const cached = atlasCache.get(key);
  if (cached) return cached;

  const { cw, ch } = measureCell(size, fontFamily);
  const w = Math.max(1, Math.round(cw));
  const h = Math.max(1, Math.round(ch));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.font = `${size}px ${fontFamily}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#000";

  const n = chars.length;
  const dims = sx * sy;
  const signature = new Float32Array(n * dims);
  const density = new Float32Array(n);
  // integer bounds of each sub-cell
  const xb = Array.from({ length: sx + 1 }, (_, i) => Math.round((i * w) / sx));
  const yb = Array.from({ length: sy + 1 }, (_, i) => Math.round((i * h) / sy));

  for (let g = 0; g < n; g++) {
    ctx.clearRect(0, 0, w, h);
    if (chars[g] !== " ") ctx.fillText(chars[g], 0, h / 2);
    const alpha = ctx.getImageData(0, 0, w, h).data;
    let total = 0;
    for (let cy = 0; cy < sy; cy++) {
      for (let cx = 0; cx < sx; cx++) {
        let sum = 0;
        let count = 0;
        for (let y = yb[cy]; y < yb[cy + 1]; y++) {
          for (let x = xb[cx]; x < xb[cx + 1]; x++) {
            sum += alpha[(y * w + x) * 4 + 3];
            count++;
          }
        }
        const v = count ? sum / (count * 255) : 0;
        signature[g * dims + cy * sx + cx] = v;
        total += sum;
      }
    }
    density[g] = total / (w * h * 255);
  }

  const atlas = { chars, sx, sy, dims, signature, density, cellAspect: cw / ch };
  atlasCache.set(key, atlas);
  return atlas;
}
