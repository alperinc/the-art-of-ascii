<!--
  PeekMarket TYPE (new). Big lettering made of characters, from any installed font
  (src/utils/lettering.js). A source mode: it starts a chain and hands its grid to DRAW or MOTION.
-->
<template>
  <q-page class="q-pa-none tool-page type-page">
    <div class="layout-container">
      <div class="sidebar">
        <q-card flat class="q-pa-md" style="max-height: 100%; overflow-y: auto; width: 100%">
          <div class="logo_img text-h6">
            <a href="/"><q-img src="/assets/logo.png" spinner-color="white" style="max-width: 100%" fit="contain" /></a>
          </div>
          <div class="logo_title">PEEKMARKET</div>
          <ModeSelector active="type" />

          <PmStepHead mode="type" />
          <!-- an upload made here goes to BLACK|WHITE (TYPE itself does not use images) -->
          <input type="file" hidden ref="fileInput" accept="image/*" @change="onFileInput" />

          <PmSection label="Text" />
          <span class="slider_title pm-dup">TEXT:</span>
          <textarea v-model="text" class="custom-input type-text" rows="3" spellcheck="false" aria-label="Text to letter" @input="schedule"></textarea>

          <PmSection label="Letters" />
          <div class="toolbar_item">
            <span class="slider_title">FONT:</span>
            <CustomDropdown v-model="fontKey" :options="fontOptions" @change="schedule" />
          </div>
          <div class="toolbar_item">
            <CustomButton :clickAction="toggleBold" :buttonText="bold ? 'BOLD: ON' : 'BOLD: OFF'" iconName :isInverted="!bold" />
          </div>
          <CustomSlider v-model="rowsPerLine" :simple="true" :min="3" :max="24" :step="1" :changeAction="schedule" title="SIZE (ROWS):" :padStart="2" />
          <CustomSlider v-model="spacing" :simple="true" :min="-1" :max="6" :step="1" :changeAction="schedule" title="SPACING:" :padStart="1" />
          <div class="toolbar_item">
            <span class="slider_title">ALIGN:</span>
            <CustomDropdown v-model="align" :options="alignOptions" @change="schedule" />
          </div>

          <PmSection label="Style" />
          <div class="toolbar_item">
            <span class="slider_title pm-dup">STYLE:</span>
            <CustomDropdown v-model="style" :options="styleOptions" @change="schedule" />
          </div>
          <div v-if="usesFill" class="toolbar_item">
            <span class="slider_title">CHARACTER:</span>
            <input v-model="fill" class="custom-input type-fill" maxlength="2" spellcheck="false" aria-label="Fill character" @input="onFillInput" />
          </div>
          <div class="toolbar_item">
            <span class="slider_title">FRAME:</span>
            <CustomDropdown v-model="frameKey" :options="frameOptions" @change="schedule" />
          </div>
          <CustomSlider v-model="padding" :simple="true" :min="0" :max="6" :step="1" :changeAction="schedule" title="PADDING:" :padStart="1" />
          <div class="toolbar_item">
            <span class="slider_title">COLORS:</span>
            <CustomDropdown v-model="themeKey" :options="themeOptions" @change="paint" />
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
          <PmContinue mode="type" />
        </q-card>
      </div>
      <div class="main-content">
        <div ref="stage" class="drop-zone" :style="{ backgroundColor: theme.bg }">
          <canvas v-show="grid" ref="canvas" class="stage-canvas"></canvas>
        </div>
      </div>
      <TabbedModal :tabs="tabs" v-model="infoModalVisible">
        <template #info>
          <div class="useful-info">
            <p><b>TYPE</b> letters your text with characters.</p>
            <ul>
              <li>Any font on your computer works: the text is drawn with it and every character cell takes the matching character.</li>
              <li><b>Solid</b>, <b>Outline</b> and <b>Shadow</b> use one character of your choice; the block, braille and shape styles show finer detail.</li>
              <li>A frame and padding make a ready banner for a README, a terminal or a message.</li>
            </ul>
            <p>Continue to DRAW to touch it up, or to MOTION to animate it.</p>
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
import { enterMode, publish, setOriginal } from "src/utils/workspace";
import { renderGrid, gridToResult, gridRecipe, gridLines, renderOptions, LINE_SETS } from "src/utils/grid";
import { letter, TYPE_FONTS, TYPE_STYLES } from "src/utils/lettering";
import { measureCell } from "src/utils/ascii/glyphAtlas";
import { toText, toHtml, toSvg } from "src/utils/ascii/render";
import { THEMES, THEME_OPTIONS } from "src/utils/ascii/themes";
import { exportFileName, saveBlob, saveText } from "src/utils/download";

const EXPORT_FONT_SIZE = 16;

export default {
  name: "TypePage",
  components: { CustomButton, CustomSlider, CustomDropdown, TabbedModal, ModeSelector, PmStepHead, PmSection, PmContinue },
  data() {
    return {
      grid: null,
      text: "PEEK\nMARKET",
      fontKey: "grotesk",
      bold: true,
      rowsPerLine: 8,
      spacing: 0,
      align: "center",
      style: "solid",
      fill: "#",
      frameKey: "none",
      padding: 1,
      themeKey: "paper",
      stats: "",
      infoModalVisible: false,
      tabs: [{ name: "info", label: "TYPE" }],
      fontOptions: Object.entries(TYPE_FONTS).map(([value, f]) => ({ label: f.label, value })),
      styleOptions: Object.entries(TYPE_STYLES).map(([value, s]) => ({ label: s.label, value })),
      frameOptions: [{ label: "None", value: "none" }, ...Object.entries(LINE_SETS).map(([value, s]) => ({ label: s.label, value }))],
      alignOptions: [
        { label: "Left", value: "left" },
        { label: "Center", value: "center" },
        { label: "Right", value: "right" },
      ],
      themeOptions: THEME_OPTIONS,
    };
  },
  computed: {
    theme() {
      return THEMES[this.themeKey];
    },
    usesFill() {
      return TYPE_STYLES[this.style].fill;
    },
  },
  created() {
    this.timer = 0;
    this.rev = 0;
  },
  mounted() {
    this.resizeObserver = new ResizeObserver(() => this.grid && this.paint());
    this.resizeObserver.observe(this.$refs.stage);
    // web fonts must be loaded before they can be drawn on a canvas
    const fonts = document.fonts;
    if (fonts && fonts.load) Promise.all([fonts.load('700 40px "Space Grotesk"'), fonts.load('400 40px "Space Grotesk"')]).catch(() => {}).finally(() => this.render());
    else this.render();
  },
  activated() {
    enterMode("type");
    this.$nextTick(() => this.grid && this.paint());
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
    onFileInput(e) {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        setOriginal(img, "blackwhite", file.name);
        URL.revokeObjectURL(url);
        this.$router.push("/");
      };
      img.src = url;
    },
    schedule() {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.render(), 30);
    },
    toggleBold() {
      this.bold = !this.bold;
      this.schedule();
    },
    onFillInput() {
      const chars = Array.from(this.fill);
      this.fill = chars.length ? chars[chars.length - 1] : "";
      if (this.fill) this.schedule();
    },
    render() {
      const t0 = performance.now();
      const g = letter(this.text, {
        fontKey: this.fontKey,
        bold: this.bold,
        rowsPerLine: Math.round(this.rowsPerLine),
        spacing: Math.round(this.spacing),
        align: this.align,
        style: this.style,
        fill: this.fill || "#",
        frameKey: this.frameKey,
        padding: Math.round(this.padding),
      });
      this.grid = markRaw(g);
      this.rev++;
      this.paint();
      this.stats = `${g.cols} × ${g.rows} · ${Math.max(1, Math.round(performance.now() - t0))} MS`;
    },
    paint() {
      const stage = this.$refs.stage;
      if (!this.grid || !stage.clientWidth || !stage.clientHeight) return;
      const { cols, rows } = this.grid;
      const cell = measureCell(100);
      const pad = 30;
      // largest font that fits, but not more than 28 px: short words should not become huge
      const fit = Math.min((stage.clientWidth - pad) / (cols * cell.cw), (stage.clientHeight - pad) / (rows * cell.ch)) * 100;
      const cssSize = Math.max(2, Math.min(28, fit));
      const dpr = window.devicePixelRatio || 1;
      const canvas = this.$refs.canvas;
      renderGrid(canvas, this.grid, this.themeKey, cssSize * dpr);
      canvas.style.width = `${canvas.width / dpr}px`;
      canvas.style.height = `${canvas.height / dpr}px`;
    },
    publishToWorkspace() {
      if (!this.grid) return;
      const grid = this.grid;
      const themeKey = this.themeKey;
      publish("type", {
        key: `${this.rev}|${themeKey}`,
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
      saveText(gridLines(this.grid).join("\n"), exportFileName("type", "txt"));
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
      saveText(toHtml(this.result(), { ...this.exportOptions(), title: "PeekMarket TYPE" }), exportFileName("type", "html"), "text/html");
    },
    downloadSvg() {
      saveText(toSvg(this.result(), this.exportOptions()), exportFileName("type", "svg"), "image/svg+xml");
    },
    downloadPng() {
      renderGrid(document.createElement("canvas"), this.grid, this.themeKey, EXPORT_FONT_SIZE).toBlob((blob) => {
        if (blob) saveBlob(blob, exportFileName("type", "png"));
      }, "image/png");
    },
  },
};
</script>

<style src="../css/tool-page.css"></style>
<style>
.type-page .type-text {
  resize: vertical;
  min-height: 72px;
  font-size: 16px;
  line-height: 1.3;
}
.type-page .type-fill {
  width: 64px;
  text-align: center;
  font-size: 22px;
}
</style>
