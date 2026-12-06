// Animated GIF encoder. Independent implementation of the GIF89a format: global colour table,
// LZW with variable code width (3..12 bits, clear code when the table is full), graphic control
// extensions for frame delays and the NETSCAPE2.0 application extension for looping.
// Pure JS, no DOM: runs in a page, a worker or Node.
//
// Size optimisations: each frame stores only the rectangle that changed since the previous
// frame (disposal "do not dispose"), and frames identical to the previous one are merged into
// its delay.

class ByteWriter {
  constructor(capacity = 1 << 16) {
    this.buf = new Uint8Array(capacity);
    this.n = 0;
  }
  ensure(k) {
    if (this.n + k <= this.buf.length) return;
    let cap = this.buf.length * 2;
    while (cap < this.n + k) cap *= 2;
    const next = new Uint8Array(cap);
    next.set(this.buf.subarray(0, this.n));
    this.buf = next;
  }
  byte(v) {
    this.ensure(1);
    this.buf[this.n++] = v;
  }
  u16(v) {
    this.ensure(2);
    this.buf[this.n++] = v & 0xff;
    this.buf[this.n++] = (v >> 8) & 0xff;
  }
  str(s) {
    for (let i = 0; i < s.length; i++) this.byte(s.charCodeAt(i));
  }
  bytes(arr) {
    this.ensure(arr.length);
    this.buf.set(arr, this.n);
    this.n += arr.length;
  }
  result() {
    return this.buf.slice(0, this.n);
  }
}

const HSIZE = 5003; // prime table size, as in the classic Unix compress hashing
const MAX_CODES = 4096;

/** Writes LZW-compressed image data (minimum code size byte + data sub-blocks + terminator). */
function writeLzw(out, data, minCodeSize) {
  out.byte(minCodeSize);
  const clearCode = 1 << minCodeSize;
  const eoi = clearCode + 1;
  const keys = new Int32Array(HSIZE).fill(-1);
  const codes = new Int16Array(HSIZE);
  let nBits = minCodeSize + 1;
  let maxCode = (1 << nBits) - 1;
  let freeEnt = clearCode + 2;
  let clearFlag = false;
  let acc = 0;
  let accBits = 0;
  const block = new Uint8Array(255);
  let blockLen = 0;
  const pushByte = (b) => {
    block[blockLen++] = b;
    if (blockLen === 255) {
      out.byte(255);
      out.bytes(block);
      blockLen = 0;
    }
  };
  const output = (code) => {
    acc |= code << accBits;
    accBits += nBits;
    while (accBits >= 8) {
      pushByte(acc & 0xff);
      acc >>>= 8;
      accBits -= 8;
    }
    // the decoder widens its codes one entry later than we add them: widen after writing
    if (freeEnt > maxCode || clearFlag) {
      if (clearFlag) {
        nBits = minCodeSize + 1;
        maxCode = (1 << nBits) - 1;
        clearFlag = false;
      } else {
        nBits++;
        maxCode = nBits === 12 ? MAX_CODES : (1 << nBits) - 1;
      }
    }
  };

  output(clearCode);
  let ent = data[0];
  for (let i = 1; i < data.length; i++) {
    const c = data[i];
    const key = (c << 12) | ent;
    let h = (c << 4) ^ ent;
    let found = keys[h] === key;
    if (!found && keys[h] >= 0) {
      const disp = h === 0 ? 1 : HSIZE - h;
      do {
        h -= disp;
        if (h < 0) h += HSIZE;
        if (keys[h] === key) {
          found = true;
          break;
        }
      } while (keys[h] >= 0);
    }
    if (found) {
      ent = codes[h];
      continue;
    }
    output(ent);
    ent = c;
    if (freeEnt < MAX_CODES) {
      codes[h] = freeEnt++;
      keys[h] = key;
    } else {
      keys.fill(-1);
      freeEnt = clearCode + 2;
      clearFlag = true;
      output(clearCode);
    }
  }
  output(ent);
  output(eoi);
  if (accBits > 0) pushByte(acc & 0xff);
  if (blockLen) {
    out.byte(blockLen);
    out.bytes(block.subarray(0, blockLen));
  }
  out.byte(0);
}

export class GifEncoder {
  /**
   * @param palette  Uint8Array of RGB triples, 2..256 colours
   * @param loop     0 = forever, n = repeat n times, -1 = play once (no loop extension)
   */
  constructor(width, height, palette, { loop = 0 } = {}) {
    if (width < 1 || height < 1 || width > 65535 || height > 65535) throw new RangeError("GIF size out of range");
    const colors = Math.max(2, Math.min(256, Math.floor(palette.length / 3)));
    let bits = 1;
    while (1 << bits < colors) bits++;
    this.width = width;
    this.height = height;
    this.minCodeSize = Math.max(2, bits);
    this.prev = null;
    this.lastDelayAt = -1;
    this.frames = 0;
    const w = (this.out = new ByteWriter(width * height));
    w.str("GIF89a");
    w.u16(width);
    w.u16(height);
    w.byte(0x80 | (7 << 4) | (bits - 1)); // global table, 8-bit colour resolution, table size
    w.byte(0); // background colour index
    w.byte(0); // pixel aspect ratio: unspecified
    const table = new Uint8Array((1 << bits) * 3);
    table.set(palette.subarray(0, Math.min(palette.length, table.length)));
    w.bytes(table);
    if (loop >= 0) {
      w.byte(0x21);
      w.byte(0xff);
      w.byte(11);
      w.str("NETSCAPE2.0");
      w.byte(3);
      w.byte(1);
      w.u16(loop);
      w.byte(0);
    }
  }

  /** @param indices Uint8Array width × height of palette indices; delay in 1/100 s */
  addFrame(indices, delay) {
    const { width: W, height: H } = this;
    let x0 = 0;
    let y0 = 0;
    let x1 = W - 1;
    let y1 = H - 1;
    if (this.prev) {
      // bounding box of the pixels that differ from the previous frame
      const p = this.prev;
      y0 = -1;
      for (let y = 0; y < H && y0 < 0; y++) for (let i = y * W, e = i + W; i < e; i++) if (p[i] !== indices[i]) { y0 = y; break; }
      if (y0 < 0) {
        // identical frame: lengthen the previous one instead
        const at = this.lastDelayAt;
        const d = this.out.buf[at] | (this.out.buf[at + 1] << 8);
        const nd = Math.min(65535, d + delay);
        this.out.buf[at] = nd & 0xff;
        this.out.buf[at + 1] = nd >> 8;
        return;
      }
      for (y1 = H - 1; y1 > y0; y1--) {
        let diff = false;
        for (let i = y1 * W, e = i + W; i < e; i++) if (p[i] !== indices[i]) { diff = true; break; }
        if (diff) break;
      }
      x0 = W;
      x1 = -1;
      for (let y = y0; y <= y1; y++) {
        const row = y * W;
        for (let x = 0; x < x0; x++) if (p[row + x] !== indices[row + x]) { x0 = x; break; }
        for (let x = W - 1; x > x1; x--) if (p[row + x] !== indices[row + x]) { x1 = x; break; }
      }
    }
    const w = this.out;
    // graphic control extension: disposal 1 (keep), no transparency
    w.byte(0x21);
    w.byte(0xf9);
    w.byte(4);
    w.byte(1 << 2);
    this.lastDelayAt = w.n;
    w.u16(Math.max(0, Math.min(65535, Math.round(delay))));
    w.byte(0);
    w.byte(0);
    // image descriptor
    const rw = x1 - x0 + 1;
    const rh = y1 - y0 + 1;
    w.byte(0x2c);
    w.u16(x0);
    w.u16(y0);
    w.u16(rw);
    w.u16(rh);
    w.byte(0);
    let data = indices;
    if (rw !== W || rh !== H) {
      data = new Uint8Array(rw * rh);
      for (let y = 0; y < rh; y++) data.set(indices.subarray((y0 + y) * W + x0, (y0 + y) * W + x0 + rw), y * rw);
    }
    writeLzw(w, data, this.minCodeSize);
    this.prev = this.prev || new Uint8Array(W * H);
    this.prev.set(indices);
    this.frames++;
  }

  finish() {
    this.out.byte(0x3b);
    return this.out.result();
  }
}

// ── colour reduction ──────────────────────────────────────────────────────────────────────────

const parseHex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/**
 * Two-colour themes: every pixel is a blend of background and foreground, so a ramp between
 * them is exact up to its step; pixels are indexed by projecting onto the bg→fg segment.
 */
export function rampQuantizer(bgHex, fgHex, levels = 16) {
  const B = parseHex(bgHex);
  const F = parseHex(fgHex);
  const palette = new Uint8Array(levels * 3);
  for (let i = 0; i < levels; i++) for (let k = 0; k < 3; k++) palette[i * 3 + k] = Math.round(B[k] + ((F[k] - B[k]) * i) / (levels - 1));
  const d = [F[0] - B[0], F[1] - B[1], F[2] - B[2]];
  const len2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1;
  const index = (rgba, out) => {
    for (let i = 0, n = out.length; i < n; i++) {
      const o = i * 4;
      const t = ((rgba[o] - B[0]) * d[0] + (rgba[o + 1] - B[1]) * d[1] + (rgba[o + 2] - B[2]) * d[2]) / len2;
      out[i] = t <= 0 ? 0 : t >= 1 ? levels - 1 : Math.round(t * (levels - 1));
    }
    return out;
  };
  return { palette, index };
}

/**
 * Full-colour frames: median cut over pixels sampled from several frames (one global palette
 * keeps colours stable from frame to frame), with the background colour as an exact entry.
 * Pixels are indexed through a 15-bit RGB cache.
 */
export function medianCutQuantizer(frames, bgHex, maxColors = 256, sampleBudget = 120000) {
  const total = frames.reduce((n, f) => n + f.length / 4, 0);
  const stride = Math.max(1, Math.floor(total / sampleBudget));
  const px = [];
  for (const f of frames) for (let i = 0; i < f.length; i += 4 * stride) px.push((f[i] << 16) | (f[i + 1] << 8) | f[i + 2]);
  const ch = (v, c) => (v >> (16 - 8 * c)) & 255;
  let boxes = [Uint32Array.from(px)];
  const target = maxColors - 1;
  while (boxes.length < target) {
    // split the box with the widest channel range (weighted by its population)
    let best = -1;
    let bestScore = 0;
    let bestCh = 0;
    for (let b = 0; b < boxes.length; b++) {
      const box = boxes[b];
      if (box.length < 2) continue;
      const lo = [255, 255, 255];
      const hi = [0, 0, 0];
      for (let i = 0; i < box.length; i++) {
        for (let c = 0; c < 3; c++) {
          const v = ch(box[i], c);
          if (v < lo[c]) lo[c] = v;
          if (v > hi[c]) hi[c] = v;
        }
      }
      for (let c = 0; c < 3; c++) {
        const score = (hi[c] - lo[c]) * Math.sqrt(box.length);
        if (score > bestScore) {
          bestScore = score;
          best = b;
          bestCh = c;
        }
      }
    }
    if (best < 0) break;
    const sorted = boxes[best].sort((a, b) => ch(a, bestCh) - ch(b, bestCh));
    const mid = sorted.length >> 1;
    boxes.splice(best, 1, sorted.slice(0, mid), sorted.slice(mid));
  }
  const colors = boxes
    .filter((b) => b.length)
    .map((box) => {
      const s = [0, 0, 0];
      for (let i = 0; i < box.length; i++) for (let c = 0; c < 3; c++) s[c] += ch(box[i], c);
      return s.map((v) => Math.round(v / box.length));
    });
  colors.unshift(parseHex(bgHex));
  const palette = new Uint8Array(colors.length * 3);
  colors.forEach((c, i) => palette.set(c, i * 3));
  const cache = new Int16Array(32768).fill(-1);
  const nearest = (r, g, b) => {
    let bi = 0;
    let bd = Infinity;
    for (let i = 0; i < colors.length; i++) {
      const c = colors[i];
      const dr = c[0] - r;
      const dg = c[1] - g;
      const db = c[2] - b;
      // weighted RGB distance (green most visible)
      const d = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
      if (d < bd) {
        bd = d;
        bi = i;
      }
    }
    return bi;
  };
  const index = (rgba, out) => {
    for (let i = 0, n = out.length; i < n; i++) {
      const o = i * 4;
      const key = ((rgba[o] >> 3) << 10) | ((rgba[o + 1] >> 3) << 5) | (rgba[o + 2] >> 3);
      let v = cache[key];
      if (v < 0) v = cache[key] = nearest((rgba[o] & ~7) | 4, (rgba[o + 1] & ~7) | 4, (rgba[o + 2] & ~7) | 4);
      out[i] = v;
    }
    return out;
  };
  return { palette, index };
}

/**
 * GIF delays are whole hundredths of a second: distributes the rounding so the loop length
 * stays exact (e.g. 12 fps → 8, 9, 8, 8, 9, 8 … cs).
 */
export function frameDelays(frames, fps) {
  const out = [];
  let emitted = 0;
  for (let i = 1; i <= frames; i++) {
    const t = Math.round((i * 100) / fps);
    out.push(t - emitted);
    emitted = t;
  }
  return out;
}
