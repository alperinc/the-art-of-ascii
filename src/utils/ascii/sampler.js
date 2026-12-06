// Area-averaging sampler.
//
// Reduces an image to a grid of (cols·sx) × (rows·sy) luminance bins plus one mean RGB colour
// per character cell. Every source pixel contributes to exactly one bin (box filter), so large
// reductions do not alias the way a single scaled drawImage() does.
//
// The hot loop only sums R, G, B per bin; luminance (linear in RGB, so the mean of luminances
// equals the luminance of the mean colour) and cell colours are derived from the bin sums.

/**
 * @param {{data:Uint8ClampedArray,width:number,height:number}} img
 * @returns {{cols,rows,sx,sy,tone:Float32Array,rgb:Uint8ClampedArray}}
 */
export function sampleImage(img, cols, rows, sx = 1, sy = 1) {
  const { data, width: sw, height: sh } = img;
  const W = cols * sx;
  const H = rows * sy;
  const N = W * H;
  const sumR = new Float32Array(N);
  const sumG = new Float32Array(N);
  const sumB = new Float32Array(N);
  const count = new Uint32Array(N);

  const binX = new Int32Array(sw);
  for (let x = 0; x < sw; x++) binX[x] = Math.min(W - 1, Math.floor((x * W) / sw));

  for (let y = 0; y < sh; y++) {
    const rowBin = Math.min(H - 1, Math.floor((y * H) / sh)) * W;
    let p = y * sw * 4;
    for (let x = 0; x < sw; x++, p += 4) {
      const bin = rowBin + binX[x];
      const alpha = data[p + 3];
      if (alpha === 255) {
        sumR[bin] += data[p];
        sumG[bin] += data[p + 1];
        sumB[bin] += data[p + 2];
      } else {
        // composite over white so transparent areas read as paper
        const a = alpha / 255;
        const paper = 255 * (1 - a);
        sumR[bin] += data[p] * a + paper;
        sumG[bin] += data[p + 1] * a + paper;
        sumB[bin] += data[p + 2] * a + paper;
      }
      count[bin]++;
    }
  }

  // Bins that received no pixel (grid finer than the image): nearest source pixel.
  for (let by = 0; by < H; by++) {
    for (let bx = 0; bx < W; bx++) {
      const bin = by * W + bx;
      if (count[bin]) continue;
      const x = Math.min(sw - 1, Math.floor(((bx + 0.5) * sw) / W));
      const y = Math.min(sh - 1, Math.floor(((by + 0.5) * sh) / H));
      const p = (y * sw + x) * 4;
      const a = data[p + 3] / 255;
      const paper = 255 * (1 - a);
      sumR[bin] = data[p] * a + paper;
      sumG[bin] = data[p + 1] * a + paper;
      sumB[bin] = data[p + 2] * a + paper;
      count[bin] = 1;
    }
  }

  const tone = new Float32Array(N);
  const cellR = new Float32Array(cols * rows);
  const cellG = new Float32Array(cols * rows);
  const cellB = new Float32Array(cols * rows);
  const cellN = new Uint32Array(cols * rows);
  for (let by = 0; by < H; by++) {
    const cellRow = ((by / sy) | 0) * cols;
    for (let bx = 0; bx < W; bx++) {
      const bin = by * W + bx;
      const n = count[bin];
      tone[bin] = (0.2126 * sumR[bin] + 0.7152 * sumG[bin] + 0.0722 * sumB[bin]) / (n * 255);
      const cell = cellRow + ((bx / sx) | 0);
      cellR[cell] += sumR[bin];
      cellG[cell] += sumG[bin];
      cellB[cell] += sumB[bin];
      cellN[cell] += n;
    }
  }
  const rgb = new Uint8ClampedArray(cols * rows * 3);
  for (let c = 0; c < cols * rows; c++) {
    rgb[c * 3] = cellR[c] / cellN[c];
    rgb[c * 3 + 1] = cellG[c] / cellN[c];
    rgb[c * 3 + 2] = cellB[c] / cellN[c];
  }
  return { cols, rows, sx, sy, tone, rgb };
}

/** Rows that keep the image aspect ratio for a given cell aspect (cell width / height). */
export function rowsFor(cols, imgW, imgH, cellAspect) {
  return Math.max(1, Math.round((cols * imgH * cellAspect) / imgW));
}
