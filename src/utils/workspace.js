// PeekMarket workspace: carries one piece of work from mode to mode.
//
// The chain is a list of steps, one per mode visited since the image was last replaced:
//   upload → BLACK|WHITE → ASCII → MOTION
// Each step takes the OUTPUT of the step before it as its input. BLACK|WHITE and COLOR are the
// image-preparation modes: entering one of them restarts the chain from the original upload.
// Entering a mode that is already in the chain goes back to that step (later steps are dropped),
// so its input is the same as before and its work is kept.
//
// Pages publish their output when they are left (beforeRouteLeave) and read their input when they
// are shown (activated). Pages are kept alive between visits (keep-alive in AlterLayout), so
// their settings survive; an input is only reloaded when its key changes.
//
// Only the labels live in reactive state; canvases and pixel data are kept raw.

import { reactive, markRaw } from "vue";

export const MODE_LABELS = {
  blackwhite: "BLACK|WHITE",
  color: "COLOR",
  ascii: "ASCII",
  draw: "DRAW",
  motion: "MOTION",
  type: "TYPE",
  line: "LINE",
  adjust: "ADJUST",
};
/** Route of every mode page. */
export const MODE_PATHS = { blackwhite: "/", color: "/color", ascii: "/ascii", draw: "/draw", motion: "/motion", type: "/type", line: "/line", adjust: "/adjust" };
/** Step number shown on cards and settings headers (00 = the upload itself). */
export const MODE_STEP = { adjust: "00", blackwhite: "01", color: "01", type: "01", line: "01", ascii: "02", draw: "03", motion: "04" };
// Modes that start a new chain: the image-preparation modes, the tools that make their own text
// art (TYPE from text, LINE from the upload) and ADJUST, which edits the upload itself.
const SOURCE_MODES = new Set(["blackwhite", "color", "type", "line", "adjust"]);

let rev = 0;
let original = null; // { canvas, raw, rev, rawRev, name, size, thumb, adjusted }
const steps = []; // { mode, output: { key, from, canvas(), recipe } | null }

/** Reactive view for the UI (chain bar). */
export const chainState = reactive({ steps: [], originalRev: 0, originalName: "", originalSize: "", originalThumb: "", originalAdjusted: false, thumbs: {} });

function sync() {
  chainState.steps = steps.map((s) => ({ mode: s.mode, hasOutput: Boolean(s.output) }));
  chainState.originalRev = original ? original.rev : 0;
  chainState.originalName = original ? original.name : "";
  chainState.originalSize = original ? original.size : "";
  chainState.originalThumb = original ? original.thumb : "";
  chainState.originalAdjusted = Boolean(original && original.adjusted);
  // thumbnails only for steps still in the chain
  for (const mode of Object.keys(chainState.thumbs)) if (!steps.some((s) => s.mode === mode && s.output)) delete chainState.thumbs[mode];
}

/** Small JPEG data URL of a drawable, for the pipeline cards. */
export function thumbnail(source, side = 112) {
  const w0 = source.naturalWidth || source.width;
  const h0 = source.naturalHeight || source.height;
  if (!w0 || !h0) return "";
  const s = Math.min(1, side / Math.max(w0, h0)) * 2; // 2× for sharp cards on hi-dpi screens
  const c = opaqueCopy(source, { scale: s });
  return c.toDataURL("image/jpeg", 0.8);
}

/** Opaque copy of a drawable (transparent pixels become white), scaled by `scale`. */
export function opaqueCopy(source, { scale = 1, smooth = true, maxSide = Infinity } = {}) {
  const w0 = source.naturalWidth || source.width;
  const h0 = source.naturalHeight || source.height;
  const s = Math.min(scale, maxSide / Math.max(w0, h0));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w0 * s));
  canvas.height = Math.max(1, Math.round(h0 * s));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = smooth;
  if (smooth) ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** A new upload (file input or drop) in any mode: it becomes the original and restarts the chain at `mode`. */
export function setOriginal(image, mode, name = "") {
  const canvas = opaqueCopy(image, { maxSide: 4096 });
  const size = `${image.naturalWidth || image.width} × ${image.naturalHeight || image.height}`;
  const r = ++rev;
  original = markRaw({ canvas, raw: canvas, rev: r, rawRev: r, name, size, thumb: thumbnail(canvas), adjusted: false });
  chainState.thumbs = {};
  steps.length = 0;
  steps.push({ mode, output: null });
  sync();
  return original.rev;
}

/** The original upload as an input, or null when nothing was uploaded yet. */
export function originalInput() {
  return original ? { key: `original:${original.rev}`, from: "original", canvas: () => original.canvas, recipe: null } : null;
}

export function originalRev() {
  return original ? original.rev : 0;
}

/** The upload before ADJUST changed it: { canvas, rev, name }, or null. */
export function rawOriginal() {
  return original ? { canvas: original.raw, rev: original.rawRev, name: original.name } : null;
}

/**
 * ADJUST's result replaces the upload every mode starts from (`null` restores the raw upload).
 * The raw upload is kept, so adjusting again always starts from it.
 */
export function setAdjusted(canvas) {
  if (!original) return 0;
  const next = canvas || original.raw;
  if (next === original.canvas) return original.rev;
  original.canvas = next;
  original.adjusted = Boolean(canvas);
  original.rev = ++rev;
  original.size = `${next.width} × ${next.height}`;
  original.thumb = thumbnail(next);
  sync();
  return original.rev;
}

/**
 * Called when `mode` is shown. Returns the output of the previous step, or null when the mode
 * starts from the original (image-preparation modes, or nothing before it in the chain).
 */
export function enterMode(mode) {
  let input = null;
  if (SOURCE_MODES.has(mode)) {
    steps.length = 0;
    steps.push({ mode, output: null });
  } else {
    const at = steps.findIndex((s) => s.mode === mode);
    if (at >= 0) steps.length = at + 1;
    else steps.push({ mode, output: null });
    const i = steps.length - 1;
    input = i > 0 ? steps[i - 1].output : null;
  }
  sync();
  return input;
}

/**
 * Called when `mode` is left. `canvas` is a function so that expensive renders happen only when
 * a later mode asks for them. `recipe` carries what is needed to rebuild the same work exactly
 * (ASCII → MOTION). `key` must change whenever the output changes.
 */
export function publish(mode, { key, canvas, recipe = null }) {
  const step = steps.find((s) => s.mode === mode);
  if (!step) return;
  let cached = null;
  step.output = markRaw({
    key: `${mode}:${key}`,
    from: mode,
    canvas: () => cached || (cached = canvas()),
    recipe,
  });
  sync();
  // thumbnail for the pipeline card, made after the page change so leaving stays instant
  const out = step.output;
  setTimeout(() => {
    if (step.output !== out) return;
    try {
      chainState.thumbs[mode] = thumbnail(out.canvas());
    } catch {
      /* no thumbnail */
    }
  }, 50);
}

/** Unique id for anything a page loads (keys of published outputs). */
export function nextRev() {
  return ++rev;
}

/** Content fingerprint of a canvas (FNV-1a over its pixels): a stable key for published outputs. */
export function fingerprint(canvas) {
  const { width, height } = canvas;
  if (!width || !height) return "empty";
  const data = canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, width, height).data;
  const words = new Uint32Array(data.buffer, data.byteOffset, data.byteLength >> 2);
  let h = 0x811c9dc5;
  for (let i = 0; i < words.length; i++) h = Math.imul(h ^ words[i], 0x01000193);
  return `${width}x${height}:${(h >>> 0).toString(36)}`;
}
