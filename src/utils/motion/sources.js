// Frame sources for the MOTION tool. Pure functions, no DOM.
//
// A source maps a loop phase p ∈ [0, 1) to a sample shaped like the ASCII sampler's output
// ({cols, rows, sx, sy, tone, rgb}), so every look of the ASCII engine (tone, shape, mosaics,
// dithering) and the halftone looks work on animated frames unchanged.
//
// Seamless loops: time enters only as whole multiples of 2πp, or through events that are fully
// off screen at p = 0 and p = 1, so frame(0) === frame(1) and exported GIF/WebM loops have no
// visible seam.
//
// Image effects resample a base sample that is computed once per grid (box filtered from the
// source image), so a frame costs one pass over the bins, not a new pass over the image.

const TAU = Math.PI * 2;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const clampI = (v, max) => (v < 0 ? 0 : v > max ? max : v);

/** Integer hash → [0, 1). */
function hash(a, b = 0) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

export const EFFECTS = {
  still: { label: "Still" },
  drift: { label: "Drift" },
  wave: { label: "Wave" },
  ripple: { label: "Ripple" },
  glint: { label: "Glint" },
  breathe: { label: "Breathe" },
  scan: { label: "Scanline" },
  decode: { label: "Decode" },
};

/** Bilinear read of a W×H grid at bin coordinates (u, v), centres at +0.5. */
function bilinear(src, W, H, u, v, wrapX) {
  u -= 0.5;
  v -= 0.5;
  let x0 = Math.floor(u);
  let y0 = Math.floor(v);
  const fx = u - x0;
  const fy = v - y0;
  let x1 = x0 + 1;
  let y1 = y0 + 1;
  if (wrapX) {
    x0 = ((x0 % W) + W) % W;
    x1 = ((x1 % W) + W) % W;
  } else {
    x0 = clampI(x0, W - 1);
    x1 = clampI(x1, W - 1);
  }
  y0 = clampI(y0, H - 1);
  y1 = clampI(y1, H - 1);
  const a = src[y0 * W + x0];
  const b = src[y0 * W + x1];
  const c = src[y1 * W + x0];
  const d = src[y1 * W + x1];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/**
 * Animated view of a still sample.
 * @param base       sample from sampleImage()
 * @param effect     key of EFFECTS
 * @param strength   0..1
 * @param opts       { binAspect: physical bin width / height, paperTone: tone that leaves a cell blank,
 *                     colorOnly: the look draws only the cell colours ("Image · as is"), so the tones are
 *                     skipped and every effect, scan and decode included, shows in the colours }
 * @returns {(p:number) => object} frame function; the returned sample object is reused
 */
export function imageSource(base, effect, strength, { binAspect = 1, paperTone = 1, colorOnly = false } = {}) {
  const { cols, rows, sx, sy } = base;
  const W = cols * sx;
  const H = rows * sy;
  const tone = new Float32Array(W * H);
  const rgb = new Uint8ClampedArray(cols * rows * 3);
  const out = { cols, rows, sx, sy, tone, rgb };
  const s = clamp01(strength);
  const src = base.tone;
  const srcRgb = base.rgb;

  // Geometric effects: every bin reads the base at a displaced position; cell colours follow
  // the displacement of the cell centre.
  const displace = (map, wrapX) => {
    const uv = [0, 0];
    for (let y = 0; y < H && !colorOnly; y++) {
      for (let x = 0; x < W; x++) {
        map(x + 0.5, y + 0.5, uv);
        tone[y * W + x] = bilinear(src, W, H, uv[0], uv[1], wrapX);
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        map((c + 0.5) * sx, (r + 0.5) * sy, uv);
        let cx = Math.floor(uv[0] / sx);
        cx = wrapX ? ((cx % cols) + cols) % cols : clampI(cx, cols - 1);
        const cy = clampI(Math.floor(uv[1] / sy), rows - 1);
        const o = (r * cols + c) * 3;
        const i = (cy * cols + cx) * 3;
        rgb[o] = srcRgb[i];
        rgb[o + 1] = srcRgb[i + 1];
        rgb[o + 2] = srcRgb[i + 2];
      }
    }
  };

  // Tonal effects: tone' = tone + gain(x, y)·(1 − tone) + offset; colours follow per cell.
  const lighten = (gainAt) => {
    for (let y = 0; y < H && !colorOnly; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const g = gainAt(x + 0.5, y + 0.5);
        tone[i] = g ? clamp01(src[i] + (g > 0 ? g * (1 - src[i]) : g * src[i])) : src[i];
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const g = gainAt((c + 0.5) * sx, (r + 0.5) * sy);
        const o = (r * cols + c) * 3;
        for (let k = 0; k < 3; k++) {
          const v = srcRgb[o + k];
          rgb[o + k] = g > 0 ? v + g * (255 - v) : v + g * v;
        }
      }
    }
  };

  const cellRand = new Float32Array(cols * rows);
  for (let i = 0; i < cellRand.length; i++) cellRand[i] = hash(i, 7);

  switch (effect) {
    case "drift": {
      const passes = Math.max(1, Math.round(1 + s * 2)); // whole widths per loop
      return (p) => {
        const shift = p * passes * W;
        displace((cx, cy, uv) => {
          uv[0] = cx + shift;
          uv[1] = cy;
        }, true);
        return out;
      };
    }
    case "wave": {
      const amp = s * 0.05 * W;
      return (p) => {
        displace((cx, cy, uv) => {
          uv[0] = cx + amp * Math.sin(TAU * ((cy / H) * 2 + p));
          uv[1] = cy;
        });
        return out;
      };
    }
    case "ripple": {
      const amp = s * 0.035 * H;
      const lambda = H / 5;
      return (p) => {
        displace((cx, cy, uv) => {
          const dx = (cx - W / 2) * binAspect;
          const dy = cy - H / 2;
          const r = Math.hypot(dx, dy) || 1;
          const off = amp * Math.sin(TAU * (r / lambda - p)) * Math.min(1, r / lambda);
          uv[0] = cx + ((dx / r) * off) / binAspect;
          uv[1] = cy + (dy / r) * off;
        });
        return out;
      };
    }
    case "glint": {
      // a diagonal band of light crosses once per loop; off screen at p = 0 and p = 1
      const span = W * binAspect + H;
      const half = span * 0.08;
      const gain = 0.35 + 0.6 * s;
      return (p) => {
        const pos = -half + p * (span + 2 * half);
        lighten((cx, cy) => {
          const d = Math.abs(cx * binAspect + cy - pos);
          return d < half ? gain * (1 - d / half) : 0;
        });
        return out;
      };
    }
    case "breathe": {
      return (p) => {
        const g = 0.45 * s * Math.sin(TAU * p);
        lighten(() => g);
        return out;
      };
    }
    case "scan": {
      // a bright rolling band with horizontal jitter; enters above the top, leaves below
      const band = Math.max(2, H * 0.14);
      const amp = s * 0.03 * W;
      return (p) => {
        const y0 = -band + p * (H + band);
        if (colorOnly) {
          // colours only: rows outside the band are the picture unchanged; only the band is shifted and lit
          const lift = 0.25 + 0.4 * s;
          for (let r = 0; r < rows; r++) {
            const cy = (r + 0.5) * sy;
            const t = (cy - y0) / band;
            const row = r * cols * 3;
            if (t <= 0 || t >= 1) {
              rgb.set(srcRgb.subarray(row, row + cols * 3), row);
              continue;
            }
            const w = Math.sin(Math.PI * t);
            const g = lift * w;
            const shift = (w * amp * Math.sin(cy * 1.7 + TAU * p * 9)) / sx;
            for (let c = 0; c < cols; c++) {
              const cx = clampI(Math.floor(c + 0.5 + shift), cols - 1);
              const o = row + c * 3;
              const i = row + cx * 3;
              for (let k = 0; k < 3; k++) rgb[o + k] = srcRgb[i + k] + g * (255 - srcRgb[i + k]);
            }
          }
          return out;
        }
        displace((cx, cy, uv) => {
          const t = (cy - y0) / band;
          const w = t > 0 && t < 1 ? Math.sin(Math.PI * t) : 0;
          uv[0] = cx + w * amp * Math.sin(cy * 1.7 + TAU * p * 9);
          uv[1] = cy;
        });
        const lift = 0.25 + 0.4 * s;
        for (let y = 0; y < H; y++) {
          const t = (y + 0.5 - y0) / band;
          if (t <= 0 || t >= 1) continue;
          const g = lift * Math.sin(Math.PI * t);
          for (let x = 0; x < W; x++) tone[y * W + x] += g * (1 - tone[y * W + x]);
        }
        return out;
      };
    }
    case "decode": {
      // cells resolve in random order (in 0–40 %, hold, out 75–100 %), scrambling just before
      const scramble = 0.06 + 0.2 * s;
      return (p) => {
        const v = p < 0.4 ? p / 0.4 : p < 0.75 ? 1 : 1 - (p - 0.75) / 0.25;
        const tick = Math.floor(p * 48);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const ci = r * cols + c;
            const q = cellRand[ci] * (1 - scramble); // so that v = 1 reveals every cell
            const state = q < v - scramble ? 2 : q < v ? 1 : 0;
            const noise = state === 1 ? 0.15 + 0.85 * hash(ci, tick) : 0;
            const o = ci * 3;
            if (colorOnly) {
              // revealed: the picture; resolving: grey noise; not yet: paper
              const v8 = state === 1 ? 255 * (paperTone > 0.5 ? 1 - noise : noise) : 255 * paperTone;
              for (let k = 0; k < 3; k++) rgb[o + k] = state === 2 ? srcRgb[o + k] : v8;
              continue;
            }
            for (let yy = r * sy; yy < (r + 1) * sy; yy++) {
              for (let xx = c * sx; xx < (c + 1) * sx; xx++) {
                const i = yy * W + xx;
                tone[i] = state === 2 ? src[i] : state === 1 ? (paperTone > 0.5 ? 1 - noise : noise) : paperTone;
              }
            }
            rgb[o] = srcRgb[o];
            rgb[o + 1] = srcRgb[o + 1];
            rgb[o + 2] = srcRgb[o + 2];
          }
        }
        return out;
      };
    }
    default:
      tone.set(src);
      rgb.set(srcRgb);
      return () => out;
  }
}

// ── procedural sources ────────────────────────────────────────────────────────────────────────

// Glyph size, dot size and pixel density already carry the shading, so the colour ramps start at
// a saturated mid tone instead of black (a dark colour on a small glyph would shade twice).
export const GENERATORS = {
  plasma: { label: "Plasma", gradient: ["#6a2bd9", "#c2289b", "#ff5a5f", "#ffc94d", "#fffbe6"] },
  tunnel: { label: "Tunnel", gradient: ["#0b6e8a", "#00a6a4", "#00cecb", "#c8fffe"] },
  torus: { label: "Torus", gradient: ["#8a4513", "#c96a1b", "#ff9a3c", "#ffd08a", "#fff4e0"] },
};

/** 256-entry RGB lookup for a list of hex stops. */
export function gradientLut(stops) {
  const rgb = stops.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const lut = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const t = (i / 255) * (rgb.length - 1);
    const j = Math.min(rgb.length - 2, Math.floor(t));
    const f = t - j;
    for (let k = 0; k < 3; k++) lut[i * 3 + k] = rgb[j][k] + (rgb[j + 1][k] - rgb[j][k]) * f;
  }
  return lut;
}

/**
 * Procedural animation sampled on the bin grid.
 * @param key         key of GENERATORS
 * @param cellAspect  character cell width / height (1 for square halftone cells)
 */
export function generatorSource(key, cols, rows, sx, sy, cellAspect) {
  const W = cols * sx;
  const H = rows * sy;
  const N = W * H;
  const tone = new Float32Array(N);
  const rgb = new Uint8ClampedArray(cols * rows * 3);
  const out = { cols, rows, sx, sy, tone, rgb };
  const lut = gradientLut(GENERATORS[key].gradient);

  // physical coordinates, Y in [-1, 1] (down), X scaled by the true picture aspect
  const scale = 2 / rows;
  const X = new Float32Array(N);
  const Y = new Float32Array(N);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      X[y * W + x] = (((x + 0.5) / sx) * cellAspect - (cols * cellAspect) / 2) * scale;
      Y[y * W + x] = ((y + 0.5) / sy - rows / 2) * scale;
    }
  }

  const colorize = () => {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let sum = 0;
        for (let yy = r * sy; yy < (r + 1) * sy; yy++) for (let xx = c * sx; xx < (c + 1) * sx; xx++) sum += tone[yy * W + xx];
        const li = Math.round((sum / (sx * sy)) * 255) * 3;
        const o = (r * cols + c) * 3;
        rgb[o] = lut[li];
        rgb[o + 1] = lut[li + 1];
        rgb[o + 2] = lut[li + 2];
      }
    }
    return out;
  };

  if (key === "plasma") {
    const R = Float32Array.from(X, (x, i) => Math.hypot(x, Y[i]));
    return (p) => {
      const a = TAU * p;
      for (let i = 0; i < N; i++) {
        const x = X[i];
        const y = Y[i];
        const v = Math.sin(3 * x + a) + Math.sin(3.5 * y - a) + Math.sin(2.2 * (x + y) + 2 * a) + Math.sin(5 * R[i] - a);
        const t = (v + 4) / 8;
        tone[i] = t * t * (3 - 2 * t);
      }
      return colorize();
    };
  }

  if (key === "tunnel") {
    const depth = new Float32Array(N);
    const ang = new Float32Array(N);
    const fog = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const r = Math.hypot(X[i], Y[i]) + 1e-4;
      depth[i] = 0.45 / r;
      ang[i] = Math.atan2(Y[i], X[i]) / TAU;
      fog[i] = clamp01(r * 1.4);
    }
    return (p) => {
      for (let i = 0; i < N; i++) {
        // one turn and two texture periods of travel per loop
        const u = Math.sin(TAU * (ang[i] * 8 + p));
        const v = Math.sin(TAU * (depth[i] * 2 + 2 * p));
        tone[i] = (0.5 + 0.5 * u * v) * fog[i];
      }
      return colorize();
    };
  }

  // torus: ray marched signed distance field, rotated about two axes (1 and 2 turns per loop)
  const R1 = 1;
  const R2 = 0.42;
  const bound = R1 + R2 + 0.02;
  const camZ = -3.3;
  const focal = 1.45;
  return (p) => {
    const A = TAU * p;
    const B = TAU * p * 2;
    const ca = Math.cos(A);
    const sa = Math.sin(A);
    const cb = Math.cos(B);
    const sb = Math.sin(B);
    // object-space transform: rotate world vectors by Rx(-A) then Rz(-B)
    const toObj = (x, y, z, o) => {
      const y1 = y * ca + z * sa;
      const z1 = -y * sa + z * ca;
      o[0] = x * cb + y1 * sb;
      o[1] = -x * sb + y1 * cb;
      o[2] = z1;
    };
    const ro = [0, 0, 0];
    const rd = [0, 0, 0];
    const L = [0, 0, 0];
    toObj(0, 0, camZ, ro);
    toObj(-0.45, 0.65, -0.6, L);
    const ll = Math.hypot(L[0], L[1], L[2]);
    L[0] /= ll;
    L[1] /= ll;
    L[2] /= ll;
    const oo = ro[0] * ro[0] + ro[1] * ro[1] + ro[2] * ro[2];
    for (let i = 0; i < N; i++) {
      const dx = X[i];
      const dy = -Y[i];
      const inv = 1 / Math.hypot(dx, dy, focal);
      toObj(dx * inv, dy * inv, focal * inv, rd);
      // bounding sphere: skip rays that miss, start marching at the entry point
      const b = ro[0] * rd[0] + ro[1] * rd[1] + ro[2] * rd[2];
      const disc = b * b - (oo - bound * bound);
      if (disc <= 0) {
        tone[i] = 0;
        continue;
      }
      let t = -b - Math.sqrt(disc);
      const tMax = -b + Math.sqrt(disc);
      let hit = false;
      let px = 0;
      let py = 0;
      let pz = 0;
      for (let k = 0; k < 48 && t < tMax; k++) {
        px = ro[0] + rd[0] * t;
        py = ro[1] + rd[1] * t;
        pz = ro[2] + rd[2] * t;
        const q = Math.hypot(px, pz) - R1;
        const d = Math.hypot(q, py) - R2;
        if (d < 1e-3) {
          hit = true;
          break;
        }
        t += d;
      }
      if (!hit) {
        tone[i] = 0;
        continue;
      }
      // analytic normal: from the nearest point of the core circle to the surface point
      const k = Math.hypot(px, pz) || 1;
      let nx = px - (R1 * px) / k;
      let ny = py;
      let nz = pz - (R1 * pz) / k;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl;
      ny /= nl;
      nz /= nl;
      const diff = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
      // Blinn specular with the half vector between light and view
      let hx = L[0] - rd[0];
      let hy = L[1] - rd[1];
      let hz = L[2] - rd[2];
      const hl = Math.hypot(hx, hy, hz) || 1;
      hx /= hl;
      hy /= hl;
      hz /= hl;
      const spec = Math.pow(Math.max(0, nx * hx + ny * hy + nz * hz), 24);
      tone[i] = clamp01(0.1 + 0.72 * diff + 0.35 * spec);
    }
    return colorize();
  };
}
