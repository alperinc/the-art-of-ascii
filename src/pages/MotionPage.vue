<!--
  PeekMarket MOTION tool (new, not recovered). Seamlessly looping animations rendered as text,
  halftone dots or dithered pixels, from an image, a line of text or a procedural source.
  Engine: src/utils/motion/* on top of src/utils/ascii/* (see FEATURES.md).
-->
<template>
  <q-page class="q-pa-none tool-page">
    <div class="layout-container">
      <div class="sidebar">
        <q-card flat class="q-pa-md" style="max-height: 100%; overflow-y: auto; width: 100%">
          <div class="logo_img text-h6">
            <a href="/">
              <q-img src="/assets/logo.png" spinner-color="white" style="max-width: 100%" fit="contain" />
            </a>
          </div>
          <div class="logo_title">PEEKMARKET</div>
          <ModeSelector active="motion" />

          <PmStepHead mode="motion" />
          <CustomButton class="pm-own-upload" :clickAction="triggerFileInput" upperText="PNG, JPG, WEBP:" buttonText="UPLOAD" iconSrc="/assets/icons/up arrow.svg" iconColor="#fff" :isInverted="false" />
          <input type="file" hidden ref="fileInput" accept="image/*" @change="onFileInput" />
          <ChainSource :from="chainFrom" v-model="useOriginal" @change="applyInput" />
          <div class="spacer"></div>

          <PmSection label="Animation" />
          <div class="toolbar_item">
            <span class="slider_title">SOURCE:</span>
            <CustomDropdown v-model="sourceKey" :options="sourceOptions" @change="settingsChanged" />
          </div>
          <div v-if="sourceKey === 'text'" class="toolbar_item">
            <span class="slider_title">TEXT:</span>
            <input v-model="text" class="custom-input" maxlength="40" spellcheck="false" @input="textChanged" />
          </div>
          <div v-if="!isGenerator" class="toolbar_item">
            <span class="slider_title">EFFECT:</span>
            <CustomDropdown v-model="effect" :options="effectOptions" @change="settingsChanged" />
          </div>
          <CustomSlider v-model="strength" :simple="true" :min="0" :max="100" :step="1" :changeAction="settingsChanged" title="STRENGTH:" :padStart="3" :show="!isGenerator && effect !== 'still'" />

          <PmSection label="Look" />
          <div class="toolbar_item">
            <span class="slider_title pm-dup">LOOK:</span>
            <CustomDropdown v-model="lookKey" :options="lookOptions" @change="lookChanged" />
          </div>
          <div v-if="look.style && look.style.custom" class="toolbar_item">
            <span class="slider_title">CHARACTERS:</span>
            <input v-model="customChars" class="custom-input" maxlength="128" spellcheck="false" @input="settingsChanged" />
          </div>
          <CustomSlider v-model="cols" :simple="true" :min="20" :max="400" :step="1" :changeAction="settingsChanged" title="COLUMNS:" :padStart="3" :show="!asIs || isGenerator" />
          <div v-if="look.kind !== 'halftone' && !asIs" class="toolbar_item">
            <span class="slider_title">DITHERING:</span>
            <CustomDropdown v-model="dither" :options="ditherOptions" @change="settingsChanged" />
          </div>
          <CustomSlider v-model="brightness" :simple="true" :min="-100" :max="100" :step="1" :changeAction="settingsChanged" title="BRIGHTNESS:" :show="!asIs" />
          <CustomSlider v-model="contrast" :simple="true" :min="0" :max="300" :step="1" :changeAction="settingsChanged" title="CONTRAST:" :padStart="3" :show="!asIs" />
          <CustomSlider v-model="gamma" :simple="true" :min="20" :max="300" :step="1" :changeAction="settingsChanged" title="GAMMA:" :padStart="3" :show="!asIs" />
          <CustomSlider v-model="edge" :simple="true" :min="100" :max="400" :step="1" :changeAction="settingsChanged" title="EDGES:" :padStart="3" :show="look.kind === 'glyph' && look.style.kind === 'shape'" />
          <div v-if="!asIs" class="toolbar_item">
            <span class="slider_title">COLORS:</span>
            <CustomDropdown v-model="themeKey" :options="themeOptions" @change="settingsChanged" />
          </div>
          <div v-if="!asIs" class="toolbar_item">
            <CustomButton :clickAction="toggleInvert" :buttonText="invert ? 'INVERT: ON' : 'INVERT: OFF'" iconName :isInverted="!invert" />
          </div>
          <PmSection label="Timing" />
          <CustomSlider v-model="loopSeconds" :simple="true" :min="1" :max="12" :step="1" :changeAction="timingChanged" title="LOOP (S):" :padStart="2" />
          <CustomSlider v-model="fps" :simple="true" :min="6" :max="30" :step="1" :changeAction="timingChanged" title="FPS:" :padStart="2" />
          <div class="toolbar_item">
            <CustomButton :clickAction="togglePlay" :buttonText="playing ? 'PAUSE' : 'PLAY'" iconName :isInverted="playing" />
          </div>
          <div v-if="stats" class="stats">{{ stats }}</div>

          <div class="spacer" style="height: 32px"></div>
          <CustomButton class="pm-own-info" :clickAction="openInfoModal" upperText buttonText="INFO" iconName :isInverted="true" style="margin-bottom: 12px" />
          <div class="spacer" style="height: 24px"></div>
          <template v-if="ready">
            <PmSection label="Export" />
            <div class="toolbar_item" style="margin-bottom: 7px">
              <span class="slider_title">EXPORT SIZE:</span>
              <CustomDropdown v-model="exportSize" :options="exportSizeOptions" />
            </div>
            <!-- VIDEO's caption is a no-break space so it keeps a line's height and stays level with GIF -->
            <div class="export-grid">
              <CustomButton class="pm-dup" :clickAction="downloadGif" upperText="EXPORT" buttonText="GIF" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" />
              <CustomButton :clickAction="downloadVideo" :upperText="' '" buttonText="VIDEO" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" />
              <CustomButton :clickAction="downloadPng" buttonText="PNG" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" />
              <CustomButton v-if="look.kind === 'glyph'" :clickAction="downloadHtml" buttonText="HTML" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" />
            </div>
            <div v-if="busy" class="stats">{{ busy }}</div>
            <div class="spacer" style="height: 16px"></div>
          </template>
        </q-card>
      </div>
      <div class="main-content">
        <div ref="stage" :class="['drop-zone', { 'drag-over': dragOver }]" :style="{ backgroundColor: theme.bg }" @drop.prevent="onDrop" @dragover.prevent="dragOver = true" @dragleave="dragOver = false">
          <canvas v-show="ready" ref="canvas" class="stage-canvas"></canvas>
          <p v-if="!ready" class="dragndroptitle">Drag and drop an image here</p>
        </div>
      </div>
      <TabbedModal :tabs="tabs" v-model="infoModalVisible">
        <template #info>
          <div class="useful-info">
            <p><b>MOTION</b> makes looping animations in text, halftone dots or pixels.</p>
            <ul>
              <li><b>Source</b>: your image, a line of text, or a procedural animation (plasma, tunnel, torus).</li>
              <li><b>Effects</b> move the image: drift, wave, ripple, a glint of light, breathing brightness, a rolling scanline, or a decode reveal.</li>
              <li>Every loop is seamless: the last frame leads straight back into the first, so GIFs and videos repeat without a jump.</li>
              <li><b>Image · as is</b> animates the picture itself, in its own colours and pixels. It is chosen when you come from COLOR, B&amp;W or another mode's result.</li>
              <li><b>Halftone dots</b> size every dot so that its inked area matches the brightness of its cell.</li>
              <li>For animations, <b>Bayer</b> dithering stays still where the picture is still; error diffusion can shimmer.</li>
            </ul>
            <p>Exports: GIF, video (WebM or MP4, recorded in real time), PNG of the current frame and, for text looks, an HTML page that plays the animation.</p>
          </div>
        </template>
      </TabbedModal>
    </div>
    <div class="copyright">© 2026 PeekMarket</div>
  </q-page>
</template>

<script>
import CustomButton from "components/CustomButton.vue";
import CustomSlider from "components/CustomSlider.vue";
import CustomDropdown from "components/CustomDropdown.vue";
import TabbedModal from "components/TabbedModal.vue";
import ModeSelector from "components/ModeSelector.vue";
import ChainSource from "components/ChainSource.vue";
import PmStepHead from "components/PmStepHead.vue";
import PmSection from "components/PmSection.vue";
import { enterMode, publish, setOriginal, originalInput, nextRev } from "src/utils/workspace";
import { STYLES, SHAPE_GRID, DEFAULT_CUSTOM_CHARS, uniqueChars } from "src/utils/ascii/charsets";
import { buildGlyphAtlas, measureCell, FONT_STACK } from "src/utils/ascii/glyphAtlas";
import { sampleImage, rowsFor } from "src/utils/ascii/sampler";
import { convertToAscii, toInk } from "src/utils/ascii/converter";
import { renderToCanvas } from "src/utils/ascii/render";
import { THEMES, THEME_OPTIONS, isDark } from "src/utils/ascii/themes";
import { EFFECTS, GENERATORS, imageSource, generatorSource } from "src/utils/motion/sources";
import { renderHalftone, renderPixels, renderImage } from "src/utils/motion/halftone";
import { GifEncoder, rampQuantizer, medianCutQuantizer, frameDelays } from "src/utils/motion/gif";
import { recordLoop, toAnimatedHtml, pickVideoType } from "src/utils/motion/exporters";
import { exportFileName, saveBlob, saveText } from "src/utils/download";

const MAX_SOURCE_SIDE = 1600;
const MAX_GIF_FRAMES = 360;
const GENERATOR_ASPECT = 9 / 16; // height / width of procedural frames
const PIXEL_STYLE = { kind: "binary", sx: 1, sy: 1, glyphs: [" ", "█"] };

const LOOKS = {
  // the picture itself (a COLOR or B&W result stays as it is), see renderImage()
  image: { label: "Image · as is", kind: "image" },
  ...Object.fromEntries(Object.entries(STYLES).map(([k, s]) => [`glyph:${k}`, { label: s.label, kind: "glyph", style: s }])),
  dots: { label: "Halftone · dots", kind: "halftone", shape: "circle" },
  squares: { label: "Halftone · squares", kind: "halftone", shape: "square" },
  pixels: { label: "Pixels", kind: "pixels" },
};

const EXPORT_SIZES = {
  w640: { label: "640 px wide", width: 640 },
  w960: { label: "960 px wide", width: 960 },
  w1280: { label: "1280 px wide", width: 1280 },
  square: { label: "1080 × 1080", width: 1080, height: 1080 },
  hd: { label: "1920 × 1080", width: 1920, height: 1080 },
  story: { label: "1080 × 1920", width: 1080, height: 1920 },
};

const nextTask = () => new Promise((r) => setTimeout(r, 0));

/** Image of a line of text, black on white, for the "text" source. */
function textImage(text) {
  const size = 160;
  const font = `700 ${size}px Space Grotesk, Arial, sans-serif`;
  const probe = document.createElement("canvas").getContext("2d");
  probe.font = font;
  const w = Math.ceil(probe.measureText(text).width) + size;
  const h = Math.round(size * 1.6);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, w);
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, h);
  ctx.fillStyle = "#000";
  ctx.font = font;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(text, canvas.width / 2, h / 2);
  return ctx.getImageData(0, 0, canvas.width, h);
}

export default {
  name: "MotionPage",
  components: { CustomButton, CustomSlider, CustomDropdown, TabbedModal, ModeSelector, ChainSource, PmStepHead, PmSection },
  data() {
    return {
      ready: false,
      sourceKey: "image",
      text: "PEEKMARKET",
      effect: "glint",
      strength: 60,
      lookKey: "glyph:ascii-shape",
      customChars: DEFAULT_CUSTOM_CHARS,
      cols: 100,
      dither: "none",
      brightness: 0,
      contrast: 100,
      gamma: 100,
      edge: 150,
      themeKey: "ink",
      chainFrom: "",
      useOriginal: false,
      invert: false,
      loopSeconds: 4,
      fps: 15,
      playing: true,
      exportSize: "w960",
      stats: "",
      busy: "",
      dragOver: false,
      infoModalVisible: false,
      tabs: [{ name: "info", label: "MOTION" }],
      sourceOptions: [
        { label: "Image", value: "image" },
        { label: "Text", value: "text" },
        ...Object.entries(GENERATORS).map(([value, g]) => ({ label: g.label, value })),
      ],
      effectOptions: Object.entries(EFFECTS).map(([value, e]) => ({ label: e.label, value })),
      lookOptions: Object.entries(LOOKS).map(([value, l]) => ({ label: l.label, value })),
      ditherOptions: [
        { label: "None", value: "none" },
        { label: "Bayer 4×4", value: "bayer" },
        { label: "Floyd-Steinberg", value: "fs" },
        { label: "Atkinson", value: "atkinson" },
      ],
      themeOptions: THEME_OPTIONS,
      exportSizeOptions: Object.entries(EXPORT_SIZES).map(([value, s]) => ({ label: s.label, value })),
    };
  },
  computed: {
    theme() {
      // the picture keeps its own colours (and exports with a colour palette)
      if (this.asIs) return THEMES["color-light"];
      return THEMES[this.themeKey];
    },
    look() {
      return LOOKS[this.lookKey];
    },
    asIs() {
      return this.look.kind === "image";
    },
    isGenerator() {
      return Boolean(GENERATORS[this.sourceKey]);
    },
  },
  created() {
    // non-reactive working state (typed arrays and closures must not be proxied)
    this.images = { image: null, text: null };
    this.imageId = 0;
    this.baseCache = { key: "", sample: null };
    this.frameCache = { key: "", fn: null, grid: null };
    this.phase = 0;
    this.raf = 0;
    this.timer = 0;
    this.lastDraw = 0;
    this.t0 = 0;
    this.costs = [];
    this.chain = null; // input handed over by the previous mode (src/utils/workspace.js)
    this.inputKey = "";
  },
  mounted() {
    this.playing = !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    this.resizeObserver = new ResizeObserver(() => this.ready && this.drawPhase(this.phase));
    this.resizeObserver.observe(this.$refs.stage);
    this.images.text = textImage(this.text);
    // the input is loaded in activated() (the page is kept alive between visits)
  },
  activated() {
    this.chain = enterMode("motion");
    this.chainFrom = this.chain ? this.chain.from : "";
    this.applyInput();
    if (this.ready && this.playing) this.startLoop();
  },
  deactivated() {
    this.stopLoop();
    clearTimeout(this.timer);
  },
  beforeRouteLeave(to, from, next) {
    this.publishToWorkspace();
    next();
  },
  beforeUnmount() {
    this.resizeObserver?.disconnect();
    cancelAnimationFrame(this.raf);
    clearTimeout(this.timer);
    this.unmounted = true;
  },
  methods: {
    // ── input ──────────────────────────────────────────────────────────────
    triggerFileInput() {
      this.$refs.fileInput.click();
    },
    onFileInput(e) {
      const file = e.target.files?.[0];
      if (file) this.loadFile(file);
      e.target.value = "";
    },
    onDrop(e) {
      this.dragOver = false;
      const file = [...(e.dataTransfer?.files || [])].find((f) => f.type.startsWith("image/"));
      if (file) {
        this.sourceKey = "image";
        this.loadFile(file);
      } else this.$q.notify({ type: "negative", message: "Please drop a PNG, JPG or WEBP image." });
    },
    loadFile(file) {
      const url = URL.createObjectURL(file);
      this.loadFromUrl(url, (img) => {
        // a new upload restarts the chain of modes from here
        const rev = setOriginal(img, "motion", file.name);
        this.chain = null;
        this.chainFrom = "";
        this.useOriginal = false;
        this.inputKey = `original:${rev}`;
      }).finally(() => URL.revokeObjectURL(url));
    },
    /** Pixels of an image or canvas, reduced once to MAX_SOURCE_SIDE. */
    setImage(img) {
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      const scale = Math.min(1, MAX_SOURCE_SIDE / Math.max(iw, ih));
      const w = Math.max(1, Math.round(iw * scale));
      const h = Math.max(1, Math.round(ih * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, w, h);
      this.images.image = ctx.getImageData(0, 0, w, h);
      this.imageId++;
    },
    /**
     * Loads the previous mode's result, the original upload or the start image. An ASCII result
     * comes as a recipe (its pixels and settings), so the same text art is animated.
     */
    applyInput() {
      const input = !this.useOriginal && this.chain ? this.chain : originalInput();
      const key = input ? input.key : "start";
      if (key === this.inputKey) return; // same input: keep the work as it is
      this.inputKey = key;
      if (!input) {
        this.loadFromUrl("/start.jpg");
        return;
      }
      const recipe = input.recipe;
      // a mode's result (COLOR, B&W, DRAW…) is animated as it is, not turned into text again;
      // the original upload keeps the chosen look
      if (!recipe && input === this.chain && input.from !== "original") this.lookKey = "image";
      if (recipe) {
        const s = recipe.settings;
        Object.assign(this, {
          lookKey: `glyph:${s.styleKey}`,
          cols: s.cols,
          customChars: s.customChars,
          dither: s.dither,
          brightness: s.brightness,
          contrast: s.contrast,
          gamma: s.gamma,
          edge: s.edge,
          themeKey: s.themeKey,
          invert: s.invert,
        });
        this.images.image = recipe.image;
        this.imageId++;
      } else this.setImage(input.canvas());
      this.sourceKey = "image";
      this.settingsChanged();
    },
    publishToWorkspace() {
      if (!this.ready) return;
      const phase = this.phase;
      // the frame on screen, 1280 px wide (used if another mode continues from MOTION)
      const scale = this.scaleForWidth(1280);
      publish("motion", {
        key: nextRev(),
        canvas: () => {
          const c = document.createElement("canvas");
          this.renderInto(c, phase, scale);
          return c;
        },
      });
    },
    loadFromUrl(url, onLoaded) {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          onLoaded?.(img);
          this.setImage(img);
          this.settingsChanged();
          resolve();
        };
        img.onerror = () => {
          this.$q.notify({ type: "negative", message: "This file could not be read as an image." });
          if (!this.images.image) this.settingsChanged(); // still show the other sources
          resolve();
        };
        img.src = url;
      });
    },
    textChanged() {
      this.images.text = textImage(this.text.trim() || " ");
      this.imageId++;
      this.settingsChanged();
    },

    // ── pipeline ───────────────────────────────────────────────────────────
    /** Grid and matcher for the current look. */
    grid() {
      const look = this.look;
      let sx = 1;
      let sy = 1;
      let atlas = null;
      let cellAspect = 1; // halftone and pixel cells are square
      if (look.kind === "glyph") {
        const style = look.style;
        if (style.kind === "binary") ({ sx, sy } = style);
        else {
          if (style.kind === "shape") ({ sx, sy } = SHAPE_GRID);
          atlas = buildGlyphAtlas(uniqueChars(style.custom ? this.customChars || DEFAULT_CUSTOM_CHARS : style.chars), { sx, sy });
        }
        const cell = measureCell(48);
        cellAspect = cell.cw / cell.ch;
      }
      let cols = Math.round(this.cols);
      let rows;
      if (this.asIs && !this.isGenerator) {
        // one cell per picture pixel: B&W and COLOR hand over their pixels enlarged by a whole
        // number, which is undone here (sharp edges, far less work per frame)
        const img = this.images[this.sourceKey];
        const k = this.blockSize(img);
        cols = img.width / k;
        rows = img.height / k;
      } else if (this.isGenerator) rows = Math.max(1, Math.round(cols * cellAspect * GENERATOR_ASPECT));
      else {
        const img = this.images[this.sourceKey];
        rows = rowsFor(cols, img.width, img.height, cellAspect);
      }
      return { cols, rows, sx, sy, atlas, cellAspect };
    },
    /** Largest k (≤ 32) for which the image is made of k × k blocks of one colour; 1 if none. */
    blockSize(img) {
      if (this.blockCache && this.blockCache.id === this.imageId && this.blockCache.img === img) return this.blockCache.k;
      const { data, width: w, height: h } = img;
      const d32 = new Uint32Array(data.buffer, data.byteOffset, w * h);
      let found = 1;
      for (let k = 32; k >= 2 && found === 1; k--) {
        if (w % k || h % k) continue;
        let ok = true;
        for (let y = 0; y < h && ok; y++) {
          const top = (y - (y % k)) * w;
          for (let x = 0; x < w; x++) {
            if (d32[y * w + x] !== d32[top + x - (x % k)]) {
              ok = false;
              break;
            }
          }
        }
        if (ok) found = k;
      }
      this.blockCache = { id: this.imageId, img, k: found };
      return found;
    },
    convertOptions() {
      return {
        dither: this.look.kind === "halftone" ? "none" : this.dither,
        brightness: this.brightness / 100,
        contrast: this.contrast / 100,
        gamma: this.gamma / 100,
        edge: this.edge / 100,
        invert: this.invert,
        darkBackground: isDark(this.theme.bg),
      };
    },
    /** Frame function for the current settings; rebuilt only when an input changes. */
    frameSource() {
      const g = this.grid();
      const opts = this.convertOptions();
      const colorOnly = this.asIs;
      const paperTone = colorOnly ? 1 : opts.darkBackground !== opts.invert ? 0 : 1;
      const key = [this.sourceKey, this.imageId, g.cols, g.rows, g.sx, g.sy, g.cellAspect, this.effect, this.strength, paperTone, colorOnly].join("|");
      if (this.frameCache.key === key) {
        this.frameCache.grid = g;
        return this.frameCache;
      }
      let fn;
      if (this.isGenerator) fn = generatorSource(this.sourceKey, g.cols, g.rows, g.sx, g.sy, g.cellAspect);
      else {
        const img = this.images[this.sourceKey];
        const baseKey = `${this.sourceKey}|${this.imageId}|${g.cols}x${g.rows}|${g.sx}x${g.sy}`;
        if (this.baseCache.key !== baseKey) this.baseCache = { key: baseKey, sample: sampleImage(img, g.cols, g.rows, g.sx, g.sy) };
        fn = imageSource(this.baseCache.sample, this.effect, this.strength / 100, { binAspect: (g.cellAspect * g.sy) / g.sx, paperTone, colorOnly });
      }
      this.frameCache = { key, fn, grid: g };
      return this.frameCache;
    },
    renderOptions() {
      return { colorMode: this.theme.color ? "color" : "mono", fg: this.theme.fg, bg: this.theme.bg };
    },
    /**
     * Draws phase p onto `canvas`. `scale` is the font size (text looks) or the cell size
     * (halftone and pixel looks) in device pixels. Returns the text frame for text looks.
     */
    renderInto(canvas, p, scale) {
      const { fn, grid } = this.frameSource();
      const sample = fn(p);
      const opts = this.convertOptions();
      const look = this.look;
      const ro = this.renderOptions();
      if (look.kind === "glyph") {
        const result = convertToAscii(sample, look.style, grid.atlas, opts);
        renderToCanvas(canvas, result, { ...ro, fontSize: scale });
        return result;
      }
      if (look.kind === "image") {
        renderImage(canvas, sample.cols, sample.rows, sample.rgb, { cell: scale });
        return null;
      }
      if (look.kind === "halftone") {
        renderHalftone(canvas, sample.cols, sample.rows, toInk(sample.tone, opts), { ...ro, shape: look.shape, cell: scale, rgb: sample.rgb });
        return null;
      }
      const bits = convertToAscii(sample, PIXEL_STYLE, null, opts).glyphs;
      renderPixels(canvas, sample.cols, sample.rows, bits, { ...ro, cell: scale, rgb: sample.rgb });
      return null;
    },
    /** Scale (font or cell px) at which the art is `width` px wide. */
    scaleForWidth(width) {
      const { grid } = this.frameSource();
      if (this.look.kind !== "glyph") return width / grid.cols;
      return (width / (grid.cols * measureCell(100).cw)) * 100;
    },
    artSize(scale) {
      const { grid } = this.frameSource();
      if (this.look.kind !== "glyph") return { w: grid.cols * scale, h: grid.rows * scale };
      const cell = measureCell(scale);
      return { w: grid.cols * cell.cw, h: grid.rows * cell.ch };
    },
    drawPhase(p) {
      if (!this.ready || this.unmounted) return;
      const t0 = performance.now();
      const stage = this.$refs.stage;
      if (!stage.clientWidth || !stage.clientHeight) return; // hidden (kept alive in the background)
      const pad = 30;
      const unit = this.artSize(100);
      const fit = Math.min((stage.clientWidth - pad) / unit.w, (stage.clientHeight - pad) / unit.h) * 100;
      const dpr = window.devicePixelRatio || 1;
      const canvas = this.$refs.canvas;
      let scale = Math.max(1, fit) * dpr;
      // whole device pixels per halftone/pixel cell: crisp, no resampling pass
      if (this.look.kind !== "glyph" && scale >= 2) scale = Math.floor(scale);
      this.renderInto(canvas, p, scale);
      // the smallest cell or font (1 device px) can still be too big for the stage (a picture shown
      // pixel for pixel, many columns on a phone): the canvas is then shown smaller, never cropped
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const shrink = Math.min(1, (stage.clientWidth - pad) / w, (stage.clientHeight - pad) / h);
      canvas.style.width = `${w * shrink}px`;
      canvas.style.height = `${h * shrink}px`;
      this.costs.push(performance.now() - t0);
      if (this.costs.length > 30) this.costs.shift();
    },
    updateStats() {
      const { grid } = this.frameCache;
      if (!grid) return;
      const avg = this.costs.reduce((a, b) => a + b, 0) / (this.costs.length || 1);
      this.stats = `${grid.cols} × ${grid.rows} · ${Math.round(this.fps * this.loopSeconds)} FRAMES · ${avg.toFixed(1)} MS/FRAME`;
    },

    // ── playback ───────────────────────────────────────────────────────────
    settingsChanged() {
      if (!this.images.image && !this.images.text) return;
      if (this.sourceKey === "image" && !this.images.image) this.sourceKey = "text";
      this.ready = true;
      this.costs = [];
      // draw the current frame right away (a timer also runs in background tabs, where
      // requestAnimationFrame is paused), then keep animating if playing
      this.scheduleStill();
      if (this.playing) this.startLoop();
    },
    lookChanged() {
      if (this.look.kind === "pixels" && this.dither === "none") this.dither = "bayer";
      this.settingsChanged();
    },
    timingChanged() {
      // keep the current position in the loop when the loop length changes
      this.t0 = performance.now() - this.phase * this.loopSeconds * 1000;
      this.settingsChanged();
    },
    scheduleStill() {
      // a timer, not requestAnimationFrame: keeps the paused frame current in a hidden tab
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.drawPhase(this.phase);
        this.updateStats();
      }, 16);
    },
    startLoop() {
      if (this.raf) return;
      this.t0 = performance.now() - this.phase * this.loopSeconds * 1000;
      this.lastDraw = 0;
      const tick = (now) => {
        this.raf = requestAnimationFrame(tick);
        if (now - this.lastDraw < 1000 / this.fps - 2) return;
        this.lastDraw = now;
        this.phase = (((now - this.t0) / (this.loopSeconds * 1000)) % 1 + 1) % 1;
        this.drawPhase(this.phase);
        if (this.costs.length % 10 === 0) this.updateStats();
      };
      this.raf = requestAnimationFrame(tick);
    },
    stopLoop() {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    },
    togglePlay() {
      this.playing = !this.playing;
      if (this.playing) this.startLoop();
      else {
        this.stopLoop();
        this.scheduleStill();
      }
    },
    toggleInvert() {
      this.invert = !this.invert;
      this.settingsChanged();
    },
    openInfoModal() {
      this.infoModalVisible = true;
    },

    // ── export ─────────────────────────────────────────────────────────────
    frameCount() {
      return Math.max(1, Math.min(MAX_GIF_FRAMES, Math.round(this.fps * this.loopSeconds)));
    },
    /** Renders phase p at the export size; returns a canvas (art centred in a box preset). */
    exportFrame(p, art = document.createElement("canvas"), box = null) {
      const size = EXPORT_SIZES[this.exportSize];
      let scale;
      if (size.height) {
        const unit = this.artSize(100);
        const m = 0.92; // margin around the art inside fixed-size presets
        scale = Math.min((size.width * m) / unit.w, (size.height * m) / unit.h) * 100;
      } else scale = this.scaleForWidth(size.width);
      this.renderInto(art, p, scale);
      if (!size.height) return art;
      const out = box || document.createElement("canvas");
      out.width = size.width;
      out.height = size.height;
      const ctx = out.getContext("2d");
      ctx.fillStyle = this.theme.bg;
      ctx.fillRect(0, 0, size.width, size.height);
      ctx.drawImage(art, Math.round((size.width - art.width) / 2), Math.round((size.height - art.height) / 2));
      return out;
    },
    withExport(label, job) {
      if (this.busy) return;
      const wasPlaying = this.playing;
      if (wasPlaying) this.togglePlay();
      this.busy = label;
      Promise.resolve()
        .then(job)
        .catch((e) => this.$q.notify({ type: "negative", message: e.message || "Export failed." }))
        .finally(() => {
          this.busy = "";
          if (wasPlaying && !this.playing && !this.unmounted) this.togglePlay();
        });
    },
    downloadGif() {
      this.withExport("GIF: preparing…", async () => {
        const n = this.frameCount();
        const art = document.createElement("canvas");
        const box = document.createElement("canvas");
        const read = (p) => {
          const c = this.exportFrame(p, art, box);
          return c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
        };
        const first = read(0);
        const { width, height } = first;
        let quant;
        if (this.theme.color) {
          // one global palette from frames spread over the loop
          const probes = [first.data];
          for (let k = 1; k < 8; k++) probes.push(read(k / 8).data);
          quant = medianCutQuantizer(probes, this.theme.bg, 256);
        } else quant = rampQuantizer(this.theme.bg, this.theme.fg, 16);
        const enc = new GifEncoder(width, height, quant.palette);
        const delays = frameDelays(n, this.fps);
        const indices = new Uint8Array(width * height);
        for (let i = 0; i < n; i++) {
          const frame = i === 0 ? first : read(i / n);
          enc.addFrame(quant.index(frame.data, indices), delays[i]);
          if (i % 4 === 3) {
            this.busy = `GIF: frame ${i + 1} / ${n}`;
            await nextTask();
          }
        }
        const bytes = enc.finish();
        saveBlob(new Blob([bytes], { type: "image/gif" }), exportFileName("motion", "gif"));
        this.$q.notify({ color: "grey-8", message: `GIF saved · ${width}×${height} · ${n} frames · ${(bytes.length / 1024).toFixed(0)} KB` });
      });
    },
    downloadVideo() {
      const type = pickVideoType();
      if (!type) {
        this.$q.notify({ type: "negative", message: "This browser cannot record video from a canvas." });
        return;
      }
      this.withExport("VIDEO: recording…", async () => {
        const art = document.createElement("canvas");
        const target = document.createElement("canvas");
        const size = this.exportFrame(0, art);
        target.width = EXPORT_SIZES[this.exportSize].height ? EXPORT_SIZES[this.exportSize].width : size.width;
        target.height = EXPORT_SIZES[this.exportSize].height || size.height;
        // video encoders want even dimensions
        target.width += target.width % 2;
        target.height += target.height % 2;
        const ctx = target.getContext("2d");
        const drawAt = (p) => {
          const frame = this.exportFrame(p, art);
          ctx.fillStyle = this.theme.bg;
          ctx.fillRect(0, 0, target.width, target.height);
          ctx.drawImage(frame, Math.floor((target.width - frame.width) / 2), Math.floor((target.height - frame.height) / 2));
        };
        const { blob } = await recordLoop(target, drawAt, {
          seconds: this.loopSeconds,
          fps: this.fps,
          onProgress: (p) => (this.busy = `VIDEO: recording ${Math.round(p * 100)} %`),
        });
        const ext = type.startsWith("video/mp4") ? "mp4" : "webm";
        saveBlob(blob, exportFileName("motion", ext));
        this.$q.notify({ color: "grey-8", message: `Video saved · ${target.width}×${target.height} · ${(blob.size / 1024).toFixed(0)} KB` });
      });
    },
    downloadPng() {
      const canvas = this.exportFrame(this.phase);
      canvas.toBlob((blob) => {
        if (blob) saveBlob(blob, exportFileName("motion", "png"));
        else this.$q.notify({ type: "negative", message: "The image is too large to export as PNG." });
      }, "image/png");
    },
    downloadHtml() {
      this.withExport("HTML: building…", () => {
        const n = this.frameCount();
        const frames = [];
        const { fn, grid } = this.frameSource();
        const opts = this.convertOptions();
        for (let i = 0; i < n; i++) frames.push(convertToAscii(fn(i / n), this.look.style, grid.atlas, opts).lines.join("\n"));
        const html = toAnimatedHtml(frames, { fps: this.fps, fg: this.theme.fg, bg: this.theme.bg, fontSize: 12, fontFamily: FONT_STACK, title: "PeekMarket motion" });
        saveText(html, exportFileName("motion", "html"), "text/html");
      });
    },
  },
};
</script>

<style src="../css/tool-page.css"></style>
