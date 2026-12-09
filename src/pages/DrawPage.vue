<!--
  PeekMarket DRAW (new). Edits text art by hand, character by character: pencil, eraser, line,
  box, text, fill and picker, with undo. Takes the ASCII (or TYPE / LINE) result as a character
  grid (src/utils/grid.js) and hands it on to MOTION.
  Inspired by the drawing tools of ASCII Motion (MIT); independent implementation, see REFERENCES.md.
-->
<template>
  <q-page class="q-pa-none tool-page draw-page">
    <div class="layout-container">
      <div class="sidebar">
        <q-card flat class="q-pa-md" style="max-height: 100%; overflow-y: auto; width: 100%">
          <div class="logo_img text-h6">
            <a href="/"><q-img src="/assets/logo.png" spinner-color="white" style="max-width: 100%" fit="contain" /></a>
          </div>
          <div class="logo_title">PEEKMARKET</div>
          <ModeSelector active="draw" />

          <PmStepHead mode="draw" />
          <CustomButton class="pm-own-upload" :clickAction="triggerFileInput" upperText="PNG, JPG, WEBP:" buttonText="UPLOAD" iconSrc="/assets/icons/up arrow.svg" iconColor="#fff" :isInverted="false" />
          <input type="file" hidden ref="fileInput" accept="image/*" @change="onFileInput" />
          <ChainSource :from="chainFrom" v-model="useOriginal" @change="applyInput" />

          <PmSection label="Tool" />
          <span class="slider_title pm-dup">TOOL:</span>
          <div class="draw-tools" role="radiogroup" aria-label="Drawing tool">
            <button v-for="t in tools" :key="t.key" type="button" role="radio" :aria-checked="tool === t.key" :aria-label="t.label" :title="t.hint" :class="['draw-tool', { 'is-on': tool === t.key }]" @click="setTool(t.key)">
              <span class="draw-tool-icon" aria-hidden="true">{{ t.icon }}</span>{{ t.label }}
            </button>
          </div>
          <p class="draw-hint">{{ currentTool.hint }}</p>

          <template v-if="usesBrush">
            <span class="slider_title">CHARACTER:</span>
            <div class="draw-brush">
              <input v-model="brushInput" class="custom-input draw-brush-input" maxlength="2" spellcheck="false" aria-label="Brush character" @input="onBrushInput" />
              <div class="draw-chips">
                <button v-for="c in brushChips" :key="c" type="button" :class="['draw-chip', { 'is-on': c === brush }]" :title="c === ' ' ? 'space' : c" @click="setBrush(c)">{{ c === " " ? "␣" : c }}</button>
              </div>
            </div>
          </template>
          <div v-if="tool === 'line' || tool === 'box'" class="toolbar_item">
            <span class="slider_title">LINES:</span>
            <CustomDropdown v-model="lineSet" :options="lineSetOptions" />
          </div>
          <div v-if="theme.color && tool !== 'erase'" class="toolbar_item draw-color">
            <span class="slider_title">COLOR:</span>
            <input v-model="brushColor" type="color" aria-label="Brush colour" />
            <span class="draw-color-hex">{{ brushColor.toUpperCase() }}</span>
          </div>

          <div class="draw-row">
            <CustomButton :clickAction="undo" buttonText="UNDO" iconName :isInverted="true" :class="{ 'is-disabled': !undoCount }" />
            <CustomButton :clickAction="redo" buttonText="REDO" iconName :isInverted="true" :class="{ 'is-disabled': !redoCount }" />
          </div>
          <div class="toolbar_item">
            <CustomButton :clickAction="toggleGridLines" :buttonText="gridLines ? 'GRID: ON' : 'GRID: OFF'" iconName :isInverted="!gridLines" />
          </div>

          <PmSection label="Canvas" />
          <div class="toolbar_item">
            <span class="slider_title">COLORS:</span>
            <CustomDropdown v-model="themeKey" :options="themeOptions" @change="onThemeChange" />
          </div>
          <CustomSlider v-model="blankCols" :simple="true" :min="10" :max="240" :step="1" :changeAction="noop" title="NEW COLUMNS:" :padStart="3" />
          <CustomSlider v-model="blankRows" :simple="true" :min="5" :max="120" :step="1" :changeAction="noop" title="NEW ROWS:" :padStart="3" />
          <div class="toolbar_item">
            <CustomButton :clickAction="newBlank" buttonText="NEW BLANK CANVAS" iconName :isInverted="true" />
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
          <PmContinue mode="draw" />
        </q-card>
      </div>
      <div class="main-content">
        <div ref="stage" :class="['drop-zone', { 'drag-over': dragOver }]" :style="{ backgroundColor: theme.bg }" @drop.prevent="onDrop" @dragover.prevent="dragOver = true" @dragleave="dragOver = false">
          <div v-show="grid" class="draw-wrap">
            <canvas ref="canvas" class="stage-canvas draw-canvas" :style="{ cursor: tool === 'text' ? 'text' : 'crosshair' }" @pointerdown="onPointerDown" @pointermove="onPointerMove" @pointerup="onPointerUp" @pointercancel="onPointerUp" @pointerleave="hover = null"></canvas>
            <div v-if="hover && !caret" class="draw-cursor" :style="cellStyle(hover)"></div>
            <div v-if="caret" class="draw-caret" :style="cellStyle(caret)"></div>
            <!-- receives typed text (also soft keyboards, IME and paste) while the Text tool has a caret -->
            <textarea ref="ime" class="draw-ime" :style="caret ? cellStyle(caret) : null" aria-label="Type on the drawing" autocapitalize="off" autocomplete="off" spellcheck="false" @input="onImeInput" @blur="onImeBlur"></textarea>
          </div>
        </div>
      </div>
      <TabbedModal :tabs="tabs" v-model="infoModalVisible">
        <template #info>
          <div class="useful-info">
            <p><b>DRAW</b> edits text art one character at a time.</p>
            <ul>
              <li><b>Pencil</b> draws the chosen character, <b>Eraser</b> clears cells. Drag to draw continuous strokes.</li>
              <li><b>Line</b> and <b>Box</b>: drag from one corner to the other. With a line set, lines pick <code>- | / \</code> (or box-drawing characters) from their direction.</li>
              <li><b>Text</b>: click a cell and type. Enter starts a new line, arrows move, Esc stops.</li>
              <li><b>Fill</b> replaces a connected area of the same character; <b>Pick</b> takes a cell's character (and colour).</li>
              <li>Undo / redo: Ctrl+Z / Ctrl+Y.</li>
            </ul>
            <p>The work comes from ASCII, TYPE or LINE and goes on to MOTION.</p>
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
import ChainSource from "components/ChainSource.vue";
import PmStepHead from "components/PmStepHead.vue";
import PmSection from "components/PmSection.vue";
import PmContinue from "components/PmContinue.vue";
import { enterMode, publish, setOriginal, originalInput, nextRev } from "src/utils/workspace";
import { blankGrid, cloneGrid, imageToGrid, renderGrid, gridToResult, gridRecipe, gridLines, renderOptions, solidRgb, LINE_SETS } from "src/utils/grid";
import { measureCell } from "src/utils/ascii/glyphAtlas";
import { toText, toHtml, toSvg } from "src/utils/ascii/render";
import { THEMES, THEME_OPTIONS } from "src/utils/ascii/themes";
import { exportFileName, saveBlob, saveText } from "src/utils/download";

const EXPORT_FONT_SIZE = 16;
const MAX_UNDO = 60;
const TOOLS = [
  { key: "pencil", label: "Pencil", icon: "✎", hint: "Click or drag to draw the character." },
  { key: "erase", label: "Eraser", icon: "⌫", hint: "Click or drag to clear cells." },
  { key: "line", label: "Line", icon: "╱", hint: "Drag from start to end." },
  { key: "box", label: "Box", icon: "▭", hint: "Drag from one corner to the opposite one." },
  { key: "text", label: "Text", icon: "T", hint: "Click a cell, then type. Enter = new line, Esc = stop." },
  { key: "fill", label: "Fill", icon: "◩", hint: "Click to fill the connected area of the same character." },
  { key: "pick", label: "Pick", icon: "⌖", hint: "Click a cell to take its character and colour." },
];
const COMMON_CHARS = ["#", "@", "*", "+", "=", "-", ":", ".", "█", "▓", "▒", "░", "/", "\\", "|", "o", " "];

export default {
  name: "DrawPage",
  components: { CustomButton, CustomSlider, CustomDropdown, TabbedModal, ModeSelector, ChainSource, PmStepHead, PmSection, PmContinue },
  data() {
    return {
      grid: null, // replaced (not mutated) only when a new grid is loaded; edits bump `version`
      version: 0,
      tool: "pencil",
      brush: "#",
      brushInput: "#",
      brushColor: "#00cecb",
      lineSet: "ascii",
      themeKey: "paper",
      gridLines: true,
      blankCols: 80,
      blankRows: 30,
      hover: null,
      caret: null,
      undoCount: 0,
      redoCount: 0,
      chainFrom: "",
      useOriginal: false,
      stats: "",
      dragOver: false,
      infoModalVisible: false,
      tabs: [{ name: "info", label: "DRAW" }],
      tools: TOOLS,
      themeOptions: THEME_OPTIONS,
      lineSetOptions: [{ label: "Brush character", value: "brush" }, ...Object.entries(LINE_SETS).map(([value, s]) => ({ label: s.label, value }))],
      cellBox: { w: 0, h: 0 },
    };
  },
  computed: {
    theme() {
      return THEMES[this.themeKey];
    },
    currentTool() {
      return TOOLS.find((t) => t.key === this.tool);
    },
    usesBrush() {
      return this.tool === "pencil" || this.tool === "fill" || ((this.tool === "line" || this.tool === "box") && this.lineSet === "brush");
    },
    brushChips() {
      // the most used characters of the drawing first, then common ones
      this.version; // eslint-disable-line no-unused-expressions
      const counts = new Map();
      if (this.grid) for (const c of this.grid.chars) if (c !== " ") counts.set(c, (counts.get(c) || 0) + 1);
      const used = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map((e) => e[0]);
      return [...new Set([...used, ...COMMON_CHARS])].slice(0, 20);
    },
  },
  created() {
    this.chain = null;
    this.inputKey = "";
    this.undoStack = [];
    this.redoStack = [];
    this.stroke = null; // { start, last, base } while the pointer is down
    this.frame = 0;
  },
  mounted() {
    this.resizeObserver = new ResizeObserver(() => this.grid && this.paint());
    this.resizeObserver.observe(this.$refs.stage);
    this.onKey = (e) => this.handleKey(e);
  },
  activated() {
    this.chain = enterMode("draw");
    this.chainFrom = this.chain ? this.chain.from : "";
    this.applyInput();
    window.addEventListener("keydown", this.onKey);
  },
  deactivated() {
    window.removeEventListener("keydown", this.onKey);
    this.caret = null;
  },
  beforeRouteLeave(to, from, next) {
    this.publishToWorkspace();
    next();
  },
  beforeUnmount() {
    this.resizeObserver?.disconnect();
    window.removeEventListener("keydown", this.onKey);
    cancelAnimationFrame(this.frame);
  },
  methods: {
    noop() {},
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
      const img = new Image();
      img.onload = () => {
        const rev = setOriginal(img, "draw", file.name);
        this.chain = null;
        this.chainFrom = "";
        this.useOriginal = false;
        this.inputKey = `original:${rev}`;
        this.setGrid(imageToGrid(img, 100, this.themeKey));
        URL.revokeObjectURL(url);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        this.$q.notify({ type: "negative", message: "This file could not be read as an image." });
      };
      img.src = url;
    },
    /** The previous mode's grid (ASCII, TYPE, LINE), an image converted to text art, or a blank canvas. */
    applyInput() {
      const input = !this.useOriginal && this.chain ? this.chain : originalInput();
      const key = input ? input.key : "blank";
      if (key === this.inputKey) {
        this.$nextTick(() => this.grid && this.paint());
        return;
      }
      this.inputKey = key;
      const recipe = input && input.recipe;
      if (recipe && recipe.grid) {
        if (recipe.settings?.themeKey && THEMES[recipe.settings.themeKey]) this.themeKey = recipe.settings.themeKey;
        this.setGrid(cloneGrid(recipe.grid));
      } else if (input) this.setGrid(imageToGrid(input.canvas(), 100, this.themeKey));
      else this.setGrid(blankGrid(this.blankCols, this.blankRows));
    },
    setGrid(g) {
      this.grid = markRaw(g); // edited in place; not proxied (large arrays), redraws follow `version`
      this.undoStack = [];
      this.redoStack = [];
      this.syncUndo();
      this.caret = null;
      this.version++;
      this.$nextTick(() => this.paint());
    },
    publishToWorkspace() {
      if (!this.grid) return;
      const grid = cloneGrid(this.grid);
      const themeKey = this.themeKey;
      const recipe = gridRecipe(grid, themeKey);
      publish("draw", {
        key: `${this.inputKey}|${nextRev()}`,
        canvas: () => renderGrid(document.createElement("canvas"), grid, themeKey, EXPORT_FONT_SIZE),
        recipe,
      });
    },
    newBlank() {
      this.pushUndo();
      this.grid = markRaw(blankGrid(Math.round(this.blankCols), Math.round(this.blankRows)));
      this.caret = null;
      this.version++;
      this.$nextTick(() => this.paint());
    },
    onThemeChange() {
      // full-colour themes paint per cell: start from the theme's text colour
      if (this.theme.color && this.grid && !this.grid.rgb) this.grid.rgb = solidRgb(this.grid.cols * this.grid.rows, this.theme.fg);
      this.paint();
    },
    setTool(key) {
      this.tool = key;
      if (key !== "text") this.caret = null;
    },
    setBrush(c) {
      this.brush = c;
      this.brushInput = c;
    },
    onBrushInput() {
      const chars = Array.from(this.brushInput);
      if (chars.length) this.brush = chars[chars.length - 1];
      this.brushInput = this.brush;
    },
    toggleGridLines() {
      this.gridLines = !this.gridLines;
      this.paint();
    },

    // ---- drawing -------------------------------------------------------------------------
    cellAt(e) {
      const r = this.$refs.canvas.getBoundingClientRect();
      const { cols, rows } = this.grid;
      const x = Math.floor(((e.clientX - r.left) / r.width) * cols);
      const y = Math.floor(((e.clientY - r.top) / r.height) * rows);
      return { x: Math.max(0, Math.min(cols - 1, x)), y: Math.max(0, Math.min(rows - 1, y)) };
    },
    cellStyle(c) {
      return { left: `${c.x * this.cellBox.w}px`, top: `${c.y * this.cellBox.h}px`, width: `${this.cellBox.w}px`, height: `${this.cellBox.h}px` };
    },
    setCell(x, y, ch, g = this.grid) {
      if (x < 0 || y < 0 || x >= g.cols || y >= g.rows) return;
      const i = y * g.cols + x;
      g.chars[i] = ch;
      if (g.rgb && this.theme.color && ch !== " ") {
        const v = parseInt(this.brushColor.slice(1), 16);
        g.rgb[i * 3] = v >> 16;
        g.rgb[i * 3 + 1] = (v >> 8) & 255;
        g.rgb[i * 3 + 2] = v & 255;
      }
    },
    onPointerDown(e) {
      if (!this.grid || e.button > 0) return;
      const c = this.cellAt(e);
      if (this.tool === "pick") return this.pick(c);
      if (this.tool === "text") {
        this.pushUndo();
        this.caret = { ...c, startX: c.x };
        this.$nextTick(() => this.$refs.ime?.focus({ preventScroll: true }));
        e.preventDefault(); // keep the focus in the text field
        return;
      }
      if (this.tool === "fill") {
        this.pushUndo();
        this.fill(c);
        return this.changed();
      }
      e.currentTarget.setPointerCapture?.(e.pointerId);
      this.pushUndo();
      this.stroke = { start: c, last: c, base: this.tool === "line" || this.tool === "box" ? cloneGrid(this.grid) : null };
      this.applyStroke(c);
    },
    onPointerMove(e) {
      if (!this.grid) return;
      const c = this.cellAt(e);
      if (!this.hover || this.hover.x !== c.x || this.hover.y !== c.y) this.hover = c;
      if (!this.stroke) return;
      if (c.x === this.stroke.last.x && c.y === this.stroke.last.y) return;
      this.applyStroke(c);
    },
    onPointerUp() {
      if (!this.stroke) return;
      this.stroke = null;
      this.version++;
    },
    applyStroke(c) {
      const s = this.stroke;
      if (this.tool === "pencil" || this.tool === "erase") {
        const ch = this.tool === "erase" ? " " : this.brush;
        this.walk(s.last, c, (x, y) => this.setCell(x, y, ch));
      } else {
        // shapes are redrawn from the state before the drag
        const g = this.grid;
        g.chars = s.base.chars.slice();
        if (s.base.rgb) g.rgb = s.base.rgb.slice();
        if (this.tool === "line") this.drawLine(s.start, c);
        else this.drawBox(s.start, c);
      }
      s.last = c;
      this.changed();
    },
    /** Cells of the straight line a → b (Bresenham). */
    walk(a, b, fn) {
      let x = a.x;
      let y = a.y;
      const dx = Math.abs(b.x - x);
      const dy = -Math.abs(b.y - y);
      const sx = x < b.x ? 1 : -1;
      const sy = y < b.y ? 1 : -1;
      let err = dx + dy;
      for (;;) {
        fn(x, y);
        if (x === b.x && y === b.y) break;
        const e2 = 2 * err;
        if (e2 >= dy) {
          err += dy;
          x += sx;
        }
        if (e2 <= dx) {
          err += dx;
          y += sy;
        }
      }
    },
    drawLine(a, b) {
      let ch = this.brush;
      if (this.lineSet !== "brush") {
        const set = LINE_SETS[this.lineSet];
        // direction as seen on screen: cells are about twice as tall as wide
        const { cw, ch: chh } = measureCell(100);
        const ang = (Math.atan2((b.y - a.y) * chh, (b.x - a.x) * cw) * 180) / Math.PI;
        const t = ((ang % 180) + 180) % 180; // 0..180, y down
        if (t < 22.5 || t >= 157.5) ch = set.h;
        else if (t < 67.5) ch = set.down;
        else if (t < 112.5) ch = set.v;
        else ch = set.up;
      }
      this.walk(a, b, (x, y) => this.setCell(x, y, ch));
    },
    drawBox(a, b) {
      const x0 = Math.min(a.x, b.x);
      const x1 = Math.max(a.x, b.x);
      const y0 = Math.min(a.y, b.y);
      const y1 = Math.max(a.y, b.y);
      const set = this.lineSet === "brush" ? null : LINE_SETS[this.lineSet];
      const h = set ? set.h : this.brush;
      const v = set ? set.v : this.brush;
      for (let x = x0; x <= x1; x++) {
        this.setCell(x, y0, h);
        this.setCell(x, y1, h);
      }
      for (let y = y0; y <= y1; y++) {
        this.setCell(x0, y, v);
        this.setCell(x1, y, v);
      }
      if (set && x1 > x0 && y1 > y0) {
        this.setCell(x0, y0, set.tl);
        this.setCell(x1, y0, set.tr);
        this.setCell(x0, y1, set.bl);
        this.setCell(x1, y1, set.br);
      }
    },
    fill(c) {
      const g = this.grid;
      const target = g.chars[c.y * g.cols + c.x];
      if (target === this.brush && !(g.rgb && this.theme.color)) return;
      const seen = new Uint8Array(g.cols * g.rows);
      const stack = [c.y * g.cols + c.x];
      while (stack.length) {
        const i = stack.pop();
        if (seen[i] || g.chars[i] !== target) continue;
        seen[i] = 1;
        const x = i % g.cols;
        const y = (i - x) / g.cols;
        this.setCell(x, y, this.brush);
        if (x > 0) stack.push(i - 1);
        if (x < g.cols - 1) stack.push(i + 1);
        if (y > 0) stack.push(i - g.cols);
        if (y < g.rows - 1) stack.push(i + g.cols);
      }
    },
    pick(c) {
      const g = this.grid;
      const i = c.y * g.cols + c.x;
      this.setBrush(g.chars[i]);
      if (g.rgb) this.brushColor = `#${[0, 1, 2].map((k) => g.rgb[i * 3 + k].toString(16).padStart(2, "0")).join("")}`;
      this.tool = "pencil";
    },
    typeText(text) {
      const g = this.grid;
      for (const ch of Array.from(text)) {
        const c = this.caret;
        if (!c) return;
        if (ch === "\n") this.caret = { x: c.startX, y: Math.min(g.rows - 1, c.y + 1), startX: c.startX };
        else if (ch !== "\r") {
          this.setCell(c.x, c.y, ch === "\t" ? " " : ch);
          this.caret = { ...c, x: Math.min(g.cols - 1, c.x + 1) };
        }
      }
      this.changed();
    },
    onImeInput(e) {
      const text = e.target.value;
      e.target.value = "";
      if (text && this.caret) this.typeText(text);
    },
    onImeBlur() {
      // leaving the field (e.g. clicking a sidebar control) ends typing
      setTimeout(() => {
        if (document.activeElement !== this.$refs.ime && this.tool !== "text") this.caret = null;
      }, 0);
    },
    handleKey(e) {
      const tag = e.target && e.target.tagName;
      const fromIme = e.target === this.$refs.ime;
      if (!fromIme && (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT")) return;
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        const k = e.key.toLowerCase();
        if (k === "z" && !e.shiftKey) {
          e.preventDefault();
          return this.undo();
        }
        if (k === "y" || (k === "z" && e.shiftKey)) {
          e.preventDefault();
          return this.redo();
        }
        return;
      }
      const c = this.caret;
      if (!c || !this.grid) return;
      const g = this.grid;
      if (e.key === "Escape") this.caret = null;
      else if (e.key === "Enter") this.caret = { x: c.startX, y: Math.min(g.rows - 1, c.y + 1), startX: c.startX };
      else if (e.key === "Backspace") {
        const x = Math.max(0, c.x - 1);
        this.setCell(x, c.y, " ");
        this.caret = { ...c, x };
        this.changed();
      } else if (e.key.startsWith("Arrow")) {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        this.caret = { ...c, x: Math.max(0, Math.min(g.cols - 1, c.x + d[0])), y: Math.max(0, Math.min(g.rows - 1, c.y + d[1])) };
      } else if (Array.from(e.key).length === 1) {
        if (fromIme) return; // arrives as an input event
        this.typeText(e.key);
      } else return;
      e.preventDefault();
    },

    // ---- undo ----------------------------------------------------------------------------
    snapshot() {
      return cloneGrid(this.grid);
    },
    pushUndo() {
      if (!this.grid) return;
      this.undoStack.push(this.snapshot());
      if (this.undoStack.length > MAX_UNDO) this.undoStack.shift();
      this.redoStack = [];
      this.syncUndo();
    },
    restore(g) {
      this.grid = markRaw(g);
      this.caret = null;
      this.changed();
      this.version++;
    },
    undo() {
      if (!this.undoStack.length) return;
      this.redoStack.push(this.snapshot());
      this.restore(this.undoStack.pop());
      this.syncUndo();
    },
    redo() {
      if (!this.redoStack.length) return;
      this.undoStack.push(this.snapshot());
      this.restore(this.redoStack.pop());
      this.syncUndo();
    },
    syncUndo() {
      this.undoCount = this.undoStack.length;
      this.redoCount = this.redoStack.length;
    },

    // ---- display -------------------------------------------------------------------------
    changed() {
      if (this.frame) return;
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.paint();
      });
      // rAF does not run in hidden tabs; make sure the canvas still updates
      setTimeout(() => {
        if (this.frame) {
          cancelAnimationFrame(this.frame);
          this.frame = 0;
          this.paint();
        }
      }, 100);
    },
    paint() {
      const stage = this.$refs.stage;
      if (!this.grid || !stage.clientWidth || !stage.clientHeight) return;
      const t0 = performance.now();
      const { cols, rows } = this.grid;
      const cell = measureCell(100);
      const pad = 30;
      const fit = Math.min((stage.clientWidth - pad) / (cols * cell.cw), (stage.clientHeight - pad) / (rows * cell.ch)) * 100;
      const cssSize = Math.max(2, fit);
      const dpr = window.devicePixelRatio || 1;
      const canvas = this.$refs.canvas;
      renderGrid(canvas, this.grid, this.themeKey, cssSize * dpr);
      const cssW = canvas.width / dpr;
      const cssH = canvas.height / dpr;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      this.cellBox = { w: cssW / cols, h: cssH / rows };
      if (this.gridLines && cssW / cols >= 4) this.drawGridLines(canvas, cols, rows);
      this.stats = `${cols} × ${rows} · ${Math.max(1, Math.round(performance.now() - t0))} MS`;
    },
    drawGridLines(canvas, cols, rows) {
      const ctx = canvas.getContext("2d");
      const w = canvas.width / cols;
      const h = canvas.height / rows;
      ctx.save();
      ctx.strokeStyle = this.theme.color || this.theme.bg !== "#ffffff" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 1; x < cols; x++) {
        const px = Math.round(x * w) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, canvas.height);
      }
      for (let y = 1; y < rows; y++) {
        const py = Math.round(y * h) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(canvas.width, py);
      }
      ctx.stroke();
      ctx.restore();
    },

    // ---- export --------------------------------------------------------------------------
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
      saveText(gridLines(this.grid).join("\n"), exportFileName("draw", "txt"));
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
      saveText(toHtml(this.result(), { ...this.exportOptions(), title: "PeekMarket DRAW" }), exportFileName("draw", "html"), "text/html");
    },
    downloadSvg() {
      saveText(toSvg(this.result(), this.exportOptions()), exportFileName("draw", "svg"), "image/svg+xml");
    },
    downloadPng() {
      renderGrid(document.createElement("canvas"), this.grid, this.themeKey, EXPORT_FONT_SIZE).toBlob((blob) => {
        if (blob) saveBlob(blob, exportFileName("draw", "png"));
        else this.$q.notify({ type: "negative", message: "The drawing is too large to export as PNG." });
      }, "image/png");
    },
  },
};
</script>

<style src="../css/tool-page.css"></style>
<style>
.draw-page .draw-wrap {
  position: relative;
  line-height: 0;
}
.draw-page .draw-canvas {
  touch-action: none;
}
.draw-page .draw-cursor,
.draw-page .draw-caret {
  position: absolute;
  pointer-events: none;
  box-sizing: border-box;
}
.draw-page .draw-ime {
  position: absolute;
  opacity: 0;
  border: 0;
  padding: 0;
  margin: 0;
  resize: none;
  overflow: hidden;
  font-size: 16px; /* no zoom-on-focus in mobile Safari */
  pointer-events: none;
  left: 0;
  top: 0;
  width: 1px;
  height: 1px;
}
.draw-page .draw-cursor {
  outline: 2px solid #00cecb;
  outline-offset: -1px;
}
.draw-page .draw-caret {
  background: rgba(0, 206, 203, 0.35);
  border-left: 2px solid #00cecb;
  animation: draw-blink 1s steps(2) infinite;
}
@keyframes draw-blink {
  50% {
    background: transparent;
  }
}
.draw-page .draw-tools {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}
.draw-page .draw-tool {
  appearance: none;
  border: 3px solid #000;
  border-radius: 7px;
  background: #fff;
  color: #000;
  font: 600 12px Space Grotesk, sans-serif;
  padding: 4px 0 3px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  cursor: pointer;
}
.draw-page .draw-tool-icon {
  font: 700 16px ui-monospace, Consolas, monospace;
  line-height: 1.1;
}
.draw-page .draw-tool.is-on {
  background: #000;
  color: #00cecb;
}
.draw-page .draw-hint {
  margin: 6px 0 4px;
  padding-left: 12px;
  font-size: 13px;
  color: #555;
}
.draw-page .draw-brush {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.draw-page .draw-brush-input {
  width: 64px;
  text-align: center;
  font-size: 22px;
}
.draw-page .draw-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.draw-page .draw-chip {
  appearance: none;
  width: 30px;
  height: 30px;
  border: 2px solid #000;
  border-radius: 6px;
  background: #fff;
  font: 600 14px/1 ui-monospace, Consolas, monospace;
  cursor: pointer;
  padding: 0;
  /* block and shade characters come from a fallback font taller than the line: centre them and keep them inside */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.draw-page .draw-chip.is-on {
  background: #000;
  color: #00cecb;
}
.draw-page .draw-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 10px;
}
.draw-page .is-disabled {
  opacity: 0.4;
}
.draw-page .draw-color {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.draw-page .draw-color input[type="color"] {
  width: 48px;
  height: 32px;
  border: 3px solid #000;
  border-radius: 7px;
  padding: 0;
  background: #fff;
  cursor: pointer;
}
.draw-page .draw-color-hex {
  font: 13px ui-monospace, Consolas, monospace;
}
</style>
