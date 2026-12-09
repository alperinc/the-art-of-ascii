<!--
  PeekMarket LINE (new). Line art from the edges of the upload, drawn with - | / \ characters
  (src/utils/lineart.js). A source mode: it starts from the upload and hands its grid to DRAW or MOTION.
  The idea of edge-following character art is also in ASCII Motion's line-art mode (MIT); this is an
  independent implementation (structure tensor per cell instead of character convolution).
-->
<template>
  <q-page class="q-pa-none tool-page line-page">
    <div class="layout-container">
      <div class="sidebar">
        <q-card flat class="q-pa-md" style="max-height: 100%; overflow-y: auto; width: 100%">
          <div class="logo_img text-h6">
            <a href="/"><q-img src="/assets/logo.png" spinner-color="white" style="max-width: 100%" fit="contain" /></a>
          </div>
          <div class="logo_title">PEEKMARKET</div>
          <ModeSelector active="line" />

          <PmStepHead mode="line" />
          <CustomButton class="pm-own-upload" :clickAction="triggerFileInput" upperText="PNG, JPG, WEBP:" buttonText="UPLOAD" iconSrc="/assets/icons/up arrow.svg" iconColor="#fff" :isInverted="false" />
          <input type="file" hidden ref="fileInput" accept="image/*" @change="onFileInput" />

          <PmSection v-if="hasImage" label="Lines" />
          <CustomSlider v-model="cols" :simple="true" :min="40" :max="300" :step="1" :changeAction="schedule" title="COLUMNS:" :padStart="3" :show="hasImage" />
          <CustomSlider v-model="amount" :simple="true" :min="2" :max="60" :step="1" :changeAction="schedule" title="LINES (%):" :padStart="2" :show="hasImage" />
          <CustomSlider v-model="detail" :simple="true" :min="0" :max="4" :step="1" :changeAction="schedule" title="SMOOTHING:" :padStart="1" :show="hasImage" />
          <div v-if="hasImage" class="toolbar_item">
            <CustomButton :clickAction="toggleThin" :buttonText="thin ? 'THIN LINES: ON' : 'THIN LINES: OFF'" iconName :isInverted="!thin" />
          </div>
          <div v-if="hasImage" class="toolbar_item">
            <span class="slider_title">CHARACTERS:</span>
            <CustomDropdown v-model="charset" :options="charsetOptions" @change="schedule" />
          </div>

          <PmSection v-if="hasImage" label="Fill" />
          <div v-if="hasImage" class="toolbar_item">
            <span class="slider_title">SHADING:</span>
            <CustomDropdown v-model="shading" :options="shadingOptions" @change="schedule" />
          </div>
          <div v-if="hasImage" class="toolbar_item">
            <span class="slider_title">COLORS:</span>
            <CustomDropdown v-model="themeKey" :options="themeOptions" @change="schedule" />
          </div>
          <div v-if="stats" class="stats">{{ stats }}</div>

          <div class="spacer" style="height: 24px"></div>
          <CustomButton class="pm-own-info" :clickAction="openInfoModal" upperText buttonText="INFO" iconName :isInverted="true" style="margin-bottom: 12px" />
          <template v-if="grid">
            <PmSection label="Export" />
            <div class="export-grid">
              <CustomButton class="pm-dup" :clickAction="downloadTxt" upperText="EXPORT" buttonText="TXT" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" />
              <CustomButton :clickAction="copyText" upperText="CLIPBOARD" buttonText="COPY" iconName :isInverted="true" />
              <CustomButton :clickAction="downloadHtml" buttonText="HTML" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" />
              <CustomButton :clickAction="downloadSvg" buttonText="SVG" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" />
            </div>
            <CustomButton :clickAction="downloadPng" buttonText="PNG" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" style="margin-bottom: 16px" />
          </template>
          <PmContinue mode="line" />
        </q-card>
      </div>
      <div class="main-content">
        <div ref="stage" :class="['drop-zone', { 'drag-over': dragOver }]" :style="{ backgroundColor: theme.bg }" @drop.prevent="onDrop" @dragover.prevent="dragOver = true" @dragleave="dragOver = false">
          <p v-if="!hasImage" class="dragndroptitle">Drag and drop an image here</p>
          <canvas v-show="grid" ref="canvas" class="stage-canvas"></canvas>
        </div>
      </div>
      <TabbedModal :tabs="tabs" v-model="infoModalVisible">
        <template #info>
          <div class="useful-info">
            <p><b>LINE</b> draws the outlines of an image with <code>- | / \ _</code>.</p>
            <ul>
              <li>Every cell finds the main direction of the edges inside it and takes the matching character.</li>
              <li><b>LINES</b> sets how many cells (in %) become lines; <b>SMOOTHING</b> ignores fine texture; <b>THIN LINES</b> keeps one cell across each edge.</li>
              <li><b>SHADING</b> fills the rest with light tone characters.</li>
            </ul>
            <p>Works best on drawings, logos and photos with clear shapes. Continue to DRAW to clean it up.</p>
          </div>
        </template>
      </TabbedModal>
    </div>
    <div class="copyright">© 2026 PeekMarket</div>
  </q-page>
</template>

<script>
import { markRaw } from "vue";
import CustomButton from "components/CustomButton.vue";
import CustomSlider from "components/CustomSlider.vue";
import CustomDropdown from "components/CustomDropdown.vue";
import TabbedModal from "components/TabbedModal.vue";
import ModeSelector from "components/ModeSelector.vue";
import PmStepHead from "components/PmStepHead.vue";
import PmSection from "components/PmSection.vue";
import PmContinue from "components/PmContinue.vue";
import { enterMode, publish, setOriginal, originalInput } from "src/utils/workspace";
import { renderGrid, gridToResult, gridRecipe, gridLines, renderOptions } from "src/utils/grid";
import { lineArt, LINE_CHARSETS, SHADING } from "src/utils/lineart";
import { measureCell } from "src/utils/ascii/glyphAtlas";
import { rowsFor } from "src/utils/ascii/sampler";
import { toText, toHtml, toSvg } from "src/utils/ascii/render";
import { THEMES, THEME_OPTIONS, isDark } from "src/utils/ascii/themes";
import { exportFileName, saveBlob, saveText } from "src/utils/download";

const EXPORT_FONT_SIZE = 16;

export default {
  name: "LinePage",
  components: { CustomButton, CustomSlider, CustomDropdown, TabbedModal, ModeSelector, PmStepHead, PmSection, PmContinue },
  data() {
    return {
      grid: null,
      hasImage: false,
      cols: 120,
      amount: 18,
      detail: 1,
      thin: true,
      charset: "ascii",
      shading: "none",
      themeKey: "paper",
      stats: "",
      dragOver: false,
      infoModalVisible: false,
      tabs: [{ name: "info", label: "LINE" }],
      charsetOptions: Object.entries(LINE_CHARSETS).map(([value, s]) => ({ label: s.label, value })),
      shadingOptions: Object.entries(SHADING).map(([value, s]) => ({ label: s.label, value })),
      themeOptions: THEME_OPTIONS,
    };
  },
  computed: {
    theme() {
      return THEMES[this.themeKey];
    },
  },
  created() {
    this.source = null;
    this.inputKey = "";
    this.timer = 0;
    this.rev = 0;
  },
  mounted() {
    this.resizeObserver = new ResizeObserver(() => this.grid && this.paint());
    this.resizeObserver.observe(this.$refs.stage);
  },
  activated() {
    enterMode("line");
    const input = originalInput();
    const key = input ? input.key : "start";
    if (key !== this.inputKey) {
      this.inputKey = key;
      if (input) this.setSource(input.canvas());
      else this.loadUrl("/start.jpg");
    } else this.$nextTick(() => this.grid && this.paint());
  },
  beforeRouteLeave(to, from, next) {
    this.publishToWorkspace();
    next();
  },
  beforeUnmount() {
    this.resizeObserver?.disconnect();
    clearTimeout(this.timer);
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
      this.loadUrl(url, (img) => {
        const rev = setOriginal(img, "line", file.name);
        this.inputKey = `original:${rev}`;
      }).finally(() => URL.revokeObjectURL(url));
    },
    loadUrl(url, onLoaded) {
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
      this.source = markRaw(img);
      this.hasImage = true;
      this.render();
    },
    schedule() {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.render(), 16);
    },
    toggleThin() {
      this.thin = !this.thin;
      this.schedule();
    },
    render() {
      if (!this.source) return;
      const t0 = performance.now();
      const cell = measureCell(48);
      const cols = Math.round(this.cols);
      const w = this.source.naturalWidth || this.source.width;
      const h = this.source.naturalHeight || this.source.height;
      const rows = rowsFor(cols, w, h, cell.cw / cell.ch);
      const g = lineArt(this.source, {
        cols,
        rows,
        detail: this.detail,
        amount: this.amount,
        thin: this.thin,
        charset: this.charset,
        shading: this.shading,
        darkBackground: isDark(this.theme.bg),
      });
      this.grid = markRaw(g);
      this.rev++;
      const t1 = performance.now();
      this.paint();
      this.stats = `${cols} × ${rows} · ${Math.round(t1 - t0)} + ${Math.round(performance.now() - t1)} MS`;
    },
    paint() {
      const stage = this.$refs.stage;
      if (!this.grid || !stage.clientWidth || !stage.clientHeight) return;
      const { cols, rows } = this.grid;
      const cell = measureCell(100);
      const pad = 30;
      const fit = Math.min((stage.clientWidth - pad) / (cols * cell.cw), (stage.clientHeight - pad) / (rows * cell.ch)) * 100;
      const dpr = window.devicePixelRatio || 1;
      const canvas = this.$refs.canvas;
      renderGrid(canvas, this.grid, this.themeKey, Math.max(2, fit) * dpr);
      canvas.style.width = `${canvas.width / dpr}px`;
      canvas.style.height = `${canvas.height / dpr}px`;
    },
    publishToWorkspace() {
      if (!this.grid) return;
      const grid = this.grid;
      const themeKey = this.themeKey;
      publish("line", {
        key: `${this.inputKey}|${this.rev}|${themeKey}`,
        canvas: () => renderGrid(document.createElement("canvas"), grid, themeKey, EXPORT_FONT_SIZE),
        recipe: gridRecipe(grid, themeKey),
      });
    },
    result() {
      return gridToResult(this.grid, this.theme.fg);
    },
    exportOptions() {
      return renderOptions(this.themeKey, EXPORT_FONT_SIZE);
    },
    openInfoModal() {
      this.infoModalVisible = true;
    },
    downloadTxt() {
      saveText(gridLines(this.grid).join("\n"), exportFileName("line", "txt"));
    },
    async copyText() {
      try {
        await navigator.clipboard.writeText(toText(this.result()));
        this.$q.notify({ color: "grey-8", message: "Text copied to clipboard" });
      } catch {
        this.$q.notify({ type: "negative", message: "Clipboard access was blocked by the browser." });
      }
    },
    downloadHtml() {
      saveText(toHtml(this.result(), { ...this.exportOptions(), title: "PeekMarket LINE" }), exportFileName("line", "html"), "text/html");
    },
    downloadSvg() {
      saveText(toSvg(this.result(), this.exportOptions()), exportFileName("line", "svg"), "image/svg+xml");
    },
    downloadPng() {
      renderGrid(document.createElement("canvas"), this.grid, this.themeKey, EXPORT_FONT_SIZE).toBlob((blob) => {
        if (blob) saveBlob(blob, exportFileName("line", "png"));
      }, "image/png");
    },
  },
};
</script>

<style src="../css/tool-page.css"></style>
