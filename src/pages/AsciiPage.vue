<!--
  PeekMarket ASCII tool (new, not recovered). Converts an image into text art.
  Engine: src/utils/ascii/* (independent implementation, see FEATURES.md).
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
          <ModeSelector active="ascii" />

          <PmStepHead mode="ascii" />
          <CustomButton class="pm-own-upload" :clickAction="triggerFileInput" upperText="PNG, JPG, WEBP:" buttonText="UPLOAD" iconSrc="/assets/icons/up arrow.svg" iconColor="#fff" :isInverted="false" />
          <input type="file" hidden ref="fileInput" accept="image/*" @change="onFileInput" />
          <ChainSource :from="chainFrom" v-model="useOriginal" @change="applyInput" />
          <div class="spacer"></div>

          <PmSection v-if="hasImage" label="Characters" />
          <CustomSlider v-model="cols" :simple="true" :min="20" :max="400" :step="1" :changeAction="scheduleRender" title="COLUMNS:" :padStart="3" :show="hasImage" />
          <div v-if="hasImage" class="toolbar_item">
            <span class="slider_title">STYLE:</span>
            <CustomDropdown v-model="styleKey" :options="styleOptions" @change="scheduleRender" />
          </div>
          <div v-if="hasImage && currentStyle.custom" class="toolbar_item">
            <span class="slider_title">CHARACTERS:</span>
            <input v-model="customChars" class="custom-input" maxlength="128" spellcheck="false" @input="scheduleRender" />
          </div>
          <div v-if="hasImage" class="toolbar_item">
            <span class="slider_title">DITHERING:</span>
            <CustomDropdown v-model="dither" :options="ditherOptions" @change="scheduleRender" />
          </div>
          <PmSection v-if="hasImage" label="Tone" />
          <CustomSlider v-model="brightness" :simple="true" :min="-100" :max="100" :step="1" :changeAction="scheduleRender" title="BRIGHTNESS:" :show="hasImage" />
          <CustomSlider v-model="contrast" :simple="true" :min="0" :max="300" :step="1" :changeAction="scheduleRender" title="CONTRAST:" :padStart="3" :show="hasImage" />
          <CustomSlider v-model="gamma" :simple="true" :min="20" :max="300" :step="1" :changeAction="scheduleRender" title="GAMMA:" :padStart="3" :show="hasImage" />
          <CustomSlider v-model="edge" :simple="true" :min="100" :max="400" :step="1" :changeAction="scheduleRender" title="EDGES:" :padStart="3" :show="hasImage && currentStyle.kind === 'shape'" />
          <PmSection v-if="hasImage" label="Colors" />
          <div v-if="hasImage" class="toolbar_item">
            <span class="slider_title pm-dup">COLORS:</span>
            <CustomDropdown v-model="themeKey" :options="themeOptions" @change="scheduleRender" />
          </div>
          <div v-if="hasImage" class="toolbar_item">
            <CustomButton :clickAction="toggleInvert" :buttonText="invert ? 'INVERT: ON' : 'INVERT: OFF'" iconName :isInverted="!invert" />
          </div>
          <div v-if="stats" class="stats">{{ stats }}</div>

          <div class="spacer" style="height: 32px"></div>
          <CustomButton class="pm-own-info" :clickAction="openInfoModal" upperText buttonText="INFO" iconName :isInverted="true" style="margin-bottom: 12px" />
          <div class="spacer" style="height: 24px"></div>
          <template v-if="hasImage">
            <PmSection label="Export" />
            <div class="export-grid">
              <CustomButton class="pm-dup" :clickAction="downloadTxt" upperText="EXPORT" buttonText="TXT" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" />
              <CustomButton :clickAction="copyText" upperText="CLIPBOARD" buttonText="COPY" iconName :isInverted="true" />
              <CustomButton :clickAction="downloadHtml" buttonText="HTML" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" />
              <CustomButton :clickAction="downloadSvg" buttonText="SVG" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" />
            </div>
            <CustomButton :clickAction="downloadPng" buttonText="PNG" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" style="margin-bottom: 16px" />
          </template>
          <PmContinue mode="ascii" />
        </q-card>
      </div>
      <div class="main-content">
        <div ref="stage" :class="['drop-zone', { 'drag-over': dragOver }]" :style="{ backgroundColor: theme.bg }" @drop.prevent="onDrop" @dragover.prevent="dragOver = true" @dragleave="dragOver = false">
          <p v-if="!hasImage" class="dragndroptitle">Drag and drop an image here</p>
          <canvas v-show="hasImage" ref="canvas" class="stage-canvas"></canvas>
        </div>
      </div>
      <TabbedModal :tabs="tabs" v-model="infoModalVisible">
        <template #info>
          <div class="useful-info">
            <p><b>ASCII</b> turns an image into text art.</p>
            <ul>
              <li><b>Tone</b> styles pick the character whose measured ink density matches the brightness of each cell.</li>
              <li><b>Shape</b> styles compare a {{ shapeGrid }} pattern of every cell with every character and pick the closest outline. Raise <b>EDGES</b> for crisper contours.</li>
              <li><b>Quadrants, half blocks, braille</b> pack 4, 2 or 8 dots into one character for the most detail per column.</li>
              <li>Dithering spreads the rounding error to neighbouring cells for smoother gradients.</li>
            </ul>
            <p>Exports: TXT, HTML (coloured), SVG (one text row per line) and PNG.</p>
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
import PmContinue from "components/PmContinue.vue";
import { enterMode, publish, setOriginal, originalInput } from "src/utils/workspace";
import { STYLES, SHAPE_GRID, DEFAULT_CUSTOM_CHARS, uniqueChars } from "src/utils/ascii/charsets";
import { buildGlyphAtlas, measureCell } from "src/utils/ascii/glyphAtlas";
import { sampleImage, rowsFor } from "src/utils/ascii/sampler";
import { convertToAscii } from "src/utils/ascii/converter";
import { renderToCanvas, toText, toHtml, toSvg } from "src/utils/ascii/render";
import { exportFileName, saveBlob, saveText } from "src/utils/download";
import { gridFromResult } from "src/utils/grid";
import { THEMES, THEME_OPTIONS, isDark } from "src/utils/ascii/themes";

const MAX_SOURCE_SIDE = 1600; // source is reduced once at load; sampling then box-filters it
const EXPORT_FONT_SIZE = 16;

export default {
  name: "AsciiPage",
  components: { CustomButton, CustomSlider, CustomDropdown, TabbedModal, ModeSelector, ChainSource, PmStepHead, PmSection, PmContinue },
  data() {
    return {
      hasImage: false,
      cols: 120,
      styleKey: "ascii-shape",
      customChars: DEFAULT_CUSTOM_CHARS,
      dither: "none",
      brightness: 0,
      contrast: 100,
      gamma: 100,
      edge: 150,
      themeKey: "paper",
      invert: false,
      chainFrom: "",
      useOriginal: false,
      stats: "",
      dragOver: false,
      infoModalVisible: false,
      tabs: [{ name: "info", label: "ASCII" }],
      shapeGrid: `${SHAPE_GRID.sx}×${SHAPE_GRID.sy}`,
      styleOptions: Object.entries(STYLES).map(([value, s]) => ({ label: s.label, value })),
      ditherOptions: [
        { label: "None", value: "none" },
        { label: "Floyd-Steinberg", value: "fs" },
        { label: "Atkinson", value: "atkinson" },
        { label: "Bayer 4×4", value: "bayer" },
      ],
      themeOptions: THEME_OPTIONS,
    };
  },
  computed: {
    currentStyle() {
      return STYLES[this.styleKey];
    },
    theme() {
      return THEMES[this.themeKey];
    },
  },
  created() {
    // non-reactive working data (large typed arrays must not be proxied)
    this.source = null;
    this.sourceId = 0;
    this.sampleCache = { key: "", sample: null };
    this.result = null;
    this.frame = 0;
    this.chain = null; // input handed over by the previous mode (src/utils/workspace.js)
    this.inputKey = "";
  },
  mounted() {
    this.resizeObserver = new ResizeObserver(() => this.result && this.paint());
    this.resizeObserver.observe(this.$refs.stage);
    // the input is loaded in activated() (the page is kept alive between visits)
  },
  activated() {
    this.chain = enterMode("ascii");
    this.chainFrom = this.chain ? this.chain.from : "";
    this.applyInput();
  },
  beforeRouteLeave(to, from, next) {
    this.publishToWorkspace();
    next();
  },
  beforeUnmount() {
    this.resizeObserver?.disconnect();
    clearTimeout(this.frame);
  },
  methods: {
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
      if (file) this.loadFile(file);
      else this.$q.notify({ type: "negative", message: "Please drop a PNG, JPG or WEBP image." });
    },
    loadFile(file) {
      const url = URL.createObjectURL(file);
      this.loadFromUrl(url, (img) => {
        // a new upload restarts the chain of modes from here
        const rev = setOriginal(img, "ascii", file.name);
        this.chain = null;
        this.chainFrom = "";
        this.useOriginal = false;
        this.inputKey = `original:${rev}`;
      }).finally(() => URL.revokeObjectURL(url));
    },
    /** Loads the previous mode's result, the original upload or the start image. */
    applyInput() {
      const input = !this.useOriginal && this.chain ? this.chain : originalInput();
      const key = input ? input.key : "start";
      if (key === this.inputKey) return; // same input: keep the work as it is
      this.inputKey = key;
      if (input) this.setSource(input.canvas());
      else this.loadFromUrl("/start.jpg");
    },
    publishToWorkspace() {
      if (!this.result || !this.source) return;
      const settings = {
        cols: Math.round(this.cols),
        styleKey: this.styleKey,
        customChars: this.customChars,
        dither: this.dither,
        brightness: this.brightness,
        contrast: this.contrast,
        gamma: this.gamma,
        edge: this.edge,
        themeKey: this.themeKey,
        invert: this.invert,
      };
      const result = this.result;
      const options = this.renderOptions(EXPORT_FONT_SIZE);
      publish("ascii", {
        key: `${this.inputKey}|${JSON.stringify(settings)}`,
        canvas: () => renderToCanvas(document.createElement("canvas"), result, options),
        // MOTION rebuilds exactly this ASCII art from the same pixels and settings
        // DRAW edits exactly these characters
        recipe: { image: this.source, settings, grid: gridFromResult(result) },
      });
    },
    loadFromUrl(url, onLoaded) {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          onLoaded?.(img);
          this.setSource(img);
          resolve();
        };
        img.onerror = () => {
          this.$q.notify({ type: "negative", message: "This file could not be read as an image." });
          resolve();
        };
        img.src = url;
      });
    },
    setSource(img) {
      const iw = img.naturalWidth || img.width; // images and canvases (results of other modes)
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
      this.source = ctx.getImageData(0, 0, w, h);
      this.sourceId++;
      this.hasImage = true;
      this.scheduleRender();
    },
    scheduleRender() {
      // Coalesce bursts of slider events into one conversion. A timer (not requestAnimationFrame)
      // keeps the result current even while the tab is hidden, e.g. before an export.
      if (!this.source || this.frame) return;
      this.frame = setTimeout(() => {
        this.frame = 0;
        this.convert();
      }, 16);
    },
    convert() {
      const t0 = performance.now();
      const style = this.currentStyle;
      let atlas = null;
      let sx = 1;
      let sy = 1;
      if (style.kind === "binary") {
        sx = style.sx;
        sy = style.sy;
      } else {
        const chars = uniqueChars(style.custom ? this.customChars || DEFAULT_CUSTOM_CHARS : style.chars);
        if (style.kind === "shape") ({ sx, sy } = SHAPE_GRID);
        atlas = buildGlyphAtlas(chars, { sx, sy });
      }
      const cell = measureCell(48);
      const cellAspect = cell.cw / cell.ch;
      const cols = Math.round(this.cols);
      const rows = rowsFor(cols, this.source.width, this.source.height, cellAspect);
      // Sampling only depends on the grid; tone, dithering and colour changes reuse it.
      const key = `${this.sourceId}|${cols}x${rows}|${sx}x${sy}`;
      if (this.sampleCache.key !== key) this.sampleCache = { key, sample: sampleImage(this.source, cols, rows, sx, sy) };
      const sample = this.sampleCache.sample;
      this.result = convertToAscii(sample, style, atlas, {
        dither: this.dither,
        brightness: this.brightness / 100,
        contrast: this.contrast / 100,
        gamma: this.gamma / 100,
        edge: this.edge / 100,
        invert: this.invert,
        darkBackground: isDark(this.theme.bg),
      });
      const t1 = performance.now();
      this.paint();
      const t2 = performance.now();
      this.stats = `${cols} × ${rows} · ${Math.round(t1 - t0)} + ${Math.round(t2 - t1)} MS`;
    },
    renderOptions(fontSize) {
      return { fontSize, colorMode: this.theme.color ? "color" : "mono", fg: this.theme.fg, bg: this.theme.bg };
    },
    paint() {
      const stage = this.$refs.stage;
      if (!stage.clientWidth || !stage.clientHeight) return; // hidden (kept alive in the background)
      const { cols, rows } = this.result;
      const cell = measureCell(100);
      const pad = 30;
      // largest font that fits the stage, rendered at device resolution for sharp text
      const fit = Math.min((stage.clientWidth - pad) / (cols * cell.cw), (stage.clientHeight - pad) / (rows * cell.ch)) * 100;
      const cssSize = Math.max(2, fit);
      const dpr = window.devicePixelRatio || 1;
      const canvas = this.$refs.canvas;
      renderToCanvas(canvas, this.result, this.renderOptions(cssSize * dpr));
      canvas.style.width = `${canvas.width / dpr}px`;
      canvas.style.height = `${canvas.height / dpr}px`;
    },
    toggleInvert() {
      this.invert = !this.invert;
      this.scheduleRender();
    },
    openInfoModal() {
      this.infoModalVisible = true;
    },
    downloadTxt() {
      saveText(toText(this.result), exportFileName("ascii", "txt"));
    },
    async copyText() {
      try {
        await navigator.clipboard.writeText(toText(this.result));
        this.$q.notify({ color: "grey-8", message: "ASCII copied to clipboard" });
      } catch {
        this.$q.notify({ type: "negative", message: "Clipboard access was blocked by the browser." });
      }
    },
    downloadHtml() {
      saveText(toHtml(this.result, { ...this.renderOptions(EXPORT_FONT_SIZE), title: "PeekMarket ASCII" }), exportFileName("ascii", "html"), "text/html");
    },
    downloadSvg() {
      saveText(toSvg(this.result, this.renderOptions(EXPORT_FONT_SIZE)), exportFileName("ascii", "svg"), "image/svg+xml");
    },
    downloadPng() {
      const canvas = renderToCanvas(document.createElement("canvas"), this.result, this.renderOptions(EXPORT_FONT_SIZE));
      canvas.toBlob((blob) => {
        if (blob) saveBlob(blob, exportFileName("ascii", "png"));
        else this.$q.notify({ type: "negative", message: "The image is too large to export as PNG." });
      }, "image/png");
    },
  },
};
</script>

<style src="../css/tool-page.css"></style>
