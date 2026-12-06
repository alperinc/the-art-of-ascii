<!--
  Recovered from assets/MainPage2.8af4e195.js (scope data-v-244a489e).
  Template decompiled from the compiled render function; see RECOVERY.md.
-->
<template>
  <q-dialog v-model="dialogVisible" class="edit-palettes-dialog" @hide="$emit('close')">
    <q-card class="edit-palettes-card">
      <q-card-section class="dialog-header">
        <div class="dialog-title">EDIT PALETTES</div>
        <q-btn flat round dense icon="close" @click="dialogVisible = false" />
      </q-card-section>
      <q-card-section class="dialog-content">
        <div class="palettes-wrapper">
          <div class="palettes-container">
            <div class="current-colors-section">
              <h3>CURRENT COLORS <span class="color-count">({{ palette.length }})</span></h3>
              <div class="current-colors-list custom-scrollbar">
                <div v-for="(n, a) in palette" :key="a" :class="['current-color-item', { 'is-selected': selectedColorIndex === a }]" @click="selectColorForEdit(a)">
                  <div class="color-selection-container">
                    <span v-if="selectedColorIndex === a" class="color-selection-dot"></span>
                  </div>
                  <div class="color-swatch" :style="{ backgroundColor: n }"></div>
                  <input :value="formatHexDisplay(n)" @input="handleHexInput(a, $event)" @blur="handleHexBlur(a, $event)" class="color-hex-input" maxlength="7" />
                  <q-btn flat round dense icon="close" @click.stop="removeColor(a)" class="remove-btn" />
                </div>
                <div class="add-color-container">
                  <div class="add-color-row">
                    <q-btn flat icon="add" label="ADD COLOR" @click="addColor" class="add-color-btn" no-caps />
                  </div>
                </div>
              </div>
            </div>
            <div class="palettes-divider"></div>
            <div class="preset-palettes-section">
              <h3>PRESET PALETTES</h3>
              <div class="preset-palettes-grid custom-scrollbar">
                <div v-for="(n, a) in presetPalettes" :key="a" class="preset-palette-item" @click="selectPreset(a)">
                  <div class="palette-selection-container">
                    <div v-if="selectedPresetIndex === a" class="selection-dot"></div>
                  </div>
                  <div class="preset-palette-colors">
                    <div v-for="(c, v) in n.colors" :key="v" class="preset-color-swatch" :style="{ backgroundColor: c }"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="import-palette-section">
          <h3>IMPORT PALETTE</h3>
          <input v-model="importText" placeholder="HEX COLORS, COMMA SEPARATED" class="import-input" @keyup.enter="importPalette" />
        </div>
        <div class="color-picker-section">
          <h3>SELECT COLOR</h3>
          <div class="color-picker-container">
            <div class="color-picker-main">
              <canvas ref="colorCanvas" width="340" height="340" @click="pickColor" @mousemove="previewColor" class="color-canvas"></canvas>
              <div class="selected-color-indicator" :style="{ backgroundColor: selectedColor, left: selectedColorX + 'px', top: selectedColorY + 'px' }"></div>
            </div>
            <div class="hue-picker-container">
              <canvas ref="hueCanvas" width="25" height="340" @click="pickHue" class="hue-canvas"></canvas>
              <div class="hue-color-indicator" :style="{ backgroundColor: selectedColor, top: currentHue * 340 + 'px' }"></div>
            </div>
          </div>
        </div>
      </q-card-section>
      <q-card-section class="dialog-footer">
        <div class="undo-button-container">
          <button class="undo-button" @click="undoChanges"> UNDO </button>
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script>
export default {
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    palette: {
      type: Array,
      required: true,
    },
    presetPalettes: {
      type: Array,
      default: () => [],
    },
  },
  emits: ["update:modelValue", "update:palette", "close"],
  data() {
    return {
      importText: "",
      selectedColorIndex: -1,
      selectedPresetIndex: -1,
      currentHue: 0,
      currentSaturation: 1,
      currentLightness: 0.5,
      selectedColor: "#FF0000",
      selectedColorX: 0,
      selectedColorY: 0,
      originalPalette: [],
    };
  },
  mounted() {
    this.$nextTick(() => {
      this.palette &&
        this.palette.length > 0 &&
        (this.setPickerFromColor(this.palette[0]), (this.selectedColorIndex = 0));
    });
  },
  computed: {
    dialogVisible: {
      get() {
        return this.modelValue;
      },
      set(e) {
        this.$emit("update:modelValue", e);
      },
    },
  },
  watch: {
    dialogVisible(e) {
      e &&
        ((this.originalPalette = [...this.palette]),
        this.$nextTick(() => {
          this.selectedColorIndex < 0 && this.palette.length > 0
            ? ((this.selectedColorIndex = 0), this.setPickerFromColor(this.palette[0]))
            : this.palette[this.selectedColorIndex]
              ? this.setPickerFromColor(this.palette[this.selectedColorIndex])
              : (this.drawHuePicker(), this.drawColorPicker());
        }));
    },
    palette: {
      handler(e) {
        if (e && e.length > 0) {
          const t = Math.min(this.selectedColorIndex >= 0 ? this.selectedColorIndex : 0, e.length - 1);
          ((this.selectedColorIndex = t), this.setPickerFromColor(e[t]));
        }
      },
      deep: true,
    },
  },
  methods: {
    selectColorForEdit(e) {
      ((this.selectedColorIndex = e), this.setPickerFromColor(this.palette[e]));
    },
    removeColor(e) {
      const t = [...this.palette];
      (t.splice(e, 1),
        this.$emit("update:palette", t),
        this.selectedColorIndex === e &&
          ((this.selectedColorIndex = Math.min(e, t.length - 1)),
          t[this.selectedColorIndex] && this.setPickerFromColor(t[this.selectedColorIndex])));
    },
    addColor() {
      const e = this.normalizeHex(this.selectedColor),
        t = [...this.palette, e];
      (this.$emit("update:palette", t), (this.selectedColorIndex = t.length - 1), this.setPickerFromColor(e));
    },
    selectPreset(e) {
      this.selectedPresetIndex = e;
      const t = this.presetPalettes[e];
      if (t && t.colors) {
        const l = t.colors.map(this.normalizeHex);
        (this.$emit("update:palette", l),
          l.length > 0 && ((this.selectedColorIndex = 0), this.setPickerFromColor(l[0])));
      }
    },
    handleHexInput(e, t) {
      const { value } = t.target;
      let o = value.toUpperCase().replace(/[^0-9A-F#]/g, "");
      ((o = o.replace(/#/g, "")), o.length > 6 && (o = o.slice(0, 6)));
      const i = o.length ? `#${o}` : "#";
      ((t.target.value = i), o.length === 6 && this.applyHexToPalette(e, `#${o}`));
    },
    handleHexBlur(e, t) {
      const { value } = t.target,
        o = value.toUpperCase().replace(/[^0-9A-F]/g, "");
      if (o.length === 6) {
        const i = `#${o}`;
        (this.applyHexToPalette(e, i), (t.target.value = i));
      } else t.target.value = this.formatHexDisplay(this.palette[e]);
    },
    applyHexToPalette(e, t) {
      const l = this.normalizeHex(t),
        o = [...this.palette];
      ((o[e] = l), this.$emit("update:palette", o), this.selectedColorIndex === e && this.setPickerFromColor(l));
    },
    formatHexDisplay(e) {
      return this.normalizeHex(e);
    },
    isValidHex(e) {
      return /^#[0-9A-Fa-f]{6}$/.test(e);
    },
    importPalette() {
      const e = /#?[0-9a-fA-F]{6}/g,
        l = (this.importText.match(e) || []).map((o) => (o.startsWith("#") ? o : "#" + o)).map(this.normalizeHex);
      l.length > 0 &&
        (this.$emit("update:palette", l),
        (this.importText = ""),
        (this.selectedColorIndex = 0),
        this.setPickerFromColor(l[0]));
    },
    drawColorPicker() {
      const colorCanvasEl = this.$refs.colorCanvas;
      if (!colorCanvasEl) return;
      const ctx = colorCanvasEl.getContext("2d"),
        l = colorCanvasEl.width,
        o = colorCanvasEl.height;
      ctx.clearRect(0, 0, l, o);
      const i = this.currentHue * 360,
        imageData = ctx.createImageData(l, o),
        n = imageData.data;
      for (let a = 0; a < o; a++)
        for (let c = 0; c < l; c++) {
          const v = c / l,
            p = (o - a) / o,
            h = this.hslToRgb(i / 360, v, p),
            k = (a * l + c) * 4;
          ((n[k] = h[0]), (n[k + 1] = h[1]), (n[k + 2] = h[2]), (n[k + 3] = 255));
        }
      ctx.putImageData(imageData, 0, 0);
    },
    drawHuePicker() {
      const hueCanvasEl = this.$refs.hueCanvas;
      if (!hueCanvasEl) return;
      const ctx = hueCanvasEl.getContext("2d"),
        l = hueCanvasEl.width,
        o = hueCanvasEl.height;
      ctx.clearRect(0, 0, l, o);
      for (let i = 0; i < o; i++) {
        const s = (i / o) * 360;
        ((ctx.fillStyle = `hsl(${s}, 100%, 50%)`), ctx.fillRect(0, i, l, 1));
      }
    },
    pickHue(e) {
      const hueCanvasEl = this.$refs.hueCanvas,
        l = hueCanvasEl.getBoundingClientRect(),
        o = this.clamp(e.clientY - l.top, 0, hueCanvasEl.height);
      ((this.currentHue = o / hueCanvasEl.height), this.drawColorPicker());
      const i = this.selectedColorX / this.$refs.colorCanvas.width,
        s = 1 - this.selectedColorY / this.$refs.colorCanvas.height,
        n = this.hslToRgb(this.currentHue, i, s),
        a = "#" + n.map((c) => c.toString(16).padStart(2, "0")).join("");
      ((this.selectedColor = this.normalizeHex(a)),
        this.selectedColorIndex >= 0 && this.applyHexToPalette(this.selectedColorIndex, this.selectedColor));
    },
    pickColor(e) {
      const colorCanvasEl = this.$refs.colorCanvas,
        l = colorCanvasEl.getBoundingClientRect(),
        o = this.clamp(e.clientX - l.left, 0, colorCanvasEl.width),
        i = this.clamp(e.clientY - l.top, 0, colorCanvasEl.height);
      ((this.selectedColorX = o), (this.selectedColorY = i));
      const s = o / colorCanvasEl.width,
        n = 1 - i / colorCanvasEl.height;
      ((this.currentSaturation = s), (this.currentLightness = n));
      const a = this.hslToRgb(this.currentHue, s, n),
        c = "#" + a.map((v) => v.toString(16).padStart(2, "0")).join("");
      ((this.selectedColor = this.normalizeHex(c)),
        this.selectedColorIndex >= 0 && this.applyHexToPalette(this.selectedColorIndex, this.selectedColor));
    },
    previewColor(e) {},
    hslToRgb(e, t, l) {
      let o, i, s;
      if (t === 0) o = i = s = l;
      else {
        const n = (v, p, h) => (
            h < 0 && (h += 1),
            h > 1 && (h -= 1),
            h < 0.16666666666666666
              ? v + (p - v) * 6 * h
              : h < 0.5
                ? p
                : h < 0.6666666666666666
                  ? v + (p - v) * (0.6666666666666666 - h) * 6
                  : v
          ),
          a = l < 0.5 ? l * (1 + t) : l + t - l * t,
          c = 2 * l - a;
        ((o = n(c, a, e + 1 / 3)), (i = n(c, a, e)), (s = n(c, a, e - 1 / 3)));
      }
      return [Math.round(o * 255), Math.round(i * 255), Math.round(s * 255)];
    },
    setPickerFromColor(e) {
      const t = this.normalizeHex(e),
        { r, g, b } = this.hexToRgb(t),
        { h, s, l } = this.rgbToHsl(r, g, b);
      ((this.currentHue = h),
        (this.currentSaturation = s),
        (this.currentLightness = l),
        (this.selectedColor = t),
        this.$nextTick(() => {
          const colorCanvasEl = this.$refs.colorCanvas;
          (colorCanvasEl &&
            ((this.selectedColorX = s * colorCanvasEl.width), (this.selectedColorY = (1 - l) * colorCanvasEl.height)),
            this.drawHuePicker(),
            this.drawColorPicker());
        }));
    },
    normalizeHex(e) {
      if (!e) return "#000000";
      let t = e.toString().trim().toUpperCase();
      return (
        (t = t.replace(/[^0-9A-F#]/g, "")),
        (t = t.replace(/#/g, "")),
        t.length !== 6 && (t = t.padEnd(6, "0")),
        `#${t}`
      );
    },
    hexToRgb(e) {
      const t = this.normalizeHex(e),
        l = parseInt(t.slice(1), 16);
      return {
        r: (l >> 16) & 255,
        g: (l >> 8) & 255,
        b: l & 255,
      };
    },
    rgbToHsl(e, t, l) {
      let o = e / 255,
        i = t / 255,
        s = l / 255;
      const n = Math.max(o, i, s),
        a = Math.min(o, i, s);
      let c, v;
      const p = (n + a) / 2;
      if (n === a) c = v = 0;
      else {
        const h = n - a;
        switch (((v = p > 0.5 ? h / (2 - n - a) : h / (n + a)), n)) {
          case o:
            c = (i - s) / h + (i < s ? 6 : 0);
            break;
          case i:
            c = (s - o) / h + 2;
            break;
          default:
            c = (o - i) / h + 4;
        }
        c /= 6;
      }
      return {
        h: c,
        s: isNaN(v) ? 0 : v,
        l: p,
      };
    },
    clamp(e, t, l) {
      return Math.min(Math.max(e, t), l);
    },
    undoChanges() {
      (this.originalPalette && this.originalPalette.length > 0
        ? (this.$emit("update:palette", [...this.originalPalette]),
          (this.selectedColorIndex = 0),
          this.setPickerFromColor(this.originalPalette[0]))
        : (this.$emit("update:palette", []),
          (this.selectedColorIndex = -1),
          this.drawHuePicker(),
          this.drawColorPicker()),
        (this.selectedPresetIndex = -1));
    },
  },
};
</script>

<style scoped>
h3 {
  line-height: normal;
  padding-left: 20px;
}
.edit-palettes-dialog {
  max-width: 450px;
}
.edit-palettes-card {
  width: 100%;
  max-width: 440px;
  font-family:
    Space Grotesk,
    sans-serif;
  border: 3px solid #000;
  border-radius: 7px;
}
.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0;
  border-bottom: 1px solid #eee;
}
.dialog-title {
  font-size: 18px;
  font-weight: 600;
  color: #000;
  text-align: center;
  flex: 1;
}
.dialog-footer {
  padding: 20px 30px;
  border-top: 1px solid #eee;
}
.undo-button-container {
  display: flex;
  justify-content: center;
}
.undo-button {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  background-color: #000;
  border: 3px solid #000;
  border-radius: 7px;
  padding: 2px 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  height: 40px;
  min-width: 120px;
}
.undo-button:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 15px #0003;
}
.undo-button:active {
  transform: scale(0.95);
}
.dialog-content {
  padding: 0 30px;
}
.palettes-wrapper {
  border: 3px solid #000;
  border-radius: 7px;
  padding: 10px;
  margin-bottom: 12px;
}
.palettes-container {
  display: flex;
}
.current-colors-section {
  width: 49%;
  flex-shrink: 0;
  flex-grow: 0;
  min-width: 0;
  overflow-x: hidden;
}
.preset-palettes-section {
  width: 52%;
  flex-shrink: 0;
  flex-grow: 0;
  min-width: 0;
}
.current-colors-section h3,
.preset-palettes-section h3,
.import-palette-section h3,
.color-picker-section h3 {
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 8px;
  color: #000;
}
.current-colors-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-height: 190px;
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 8px;
}
.current-color-item {
  display: flex;
  align-items: center;
  gap: 3px;
  margin: 0;
  padding: 0;
  height: 27px;
  border-radius: 3px;
}
.color-swatch {
  width: 26px;
  height: 26px;
  border: 3px solid #000;
  border-radius: 3px;
  cursor: pointer;
  flex-shrink: 0;
}
.color-hex-input {
  font-size: 16px;
  font-weight: 600;
  flex: 1;
  min-width: 60px;
  border: 3px solid #000;
  border-radius: 7px;
  padding: 3px 6px;
  background: #fff;
  font-family:
    Space Grotesk,
    sans-serif;
  color: #000;
  height: 26px;
  box-sizing: border-box;
}
.color-hex-input:focus {
  outline: none;
}
.remove-btn {
  width: 16px;
  height: 16px;
  min-width: 16px;
}
.add-color-container {
  margin-top: 8px;
}
.add-color-row {
  display: flex;
  align-items: center;
  gap: 3px;
}
.selected-color-preview {
  width: 30px;
  height: 26px;
  border: 3px solid #000;
  border-radius: 3px;
  flex-shrink: 0;
}
.add-color-btn {
  color: #000;
  border: none;
  background: transparent;
  justify-content: flex-start;
  text-align: left;
  flex: 1;
  padding: 2px 0;
  font-size: 16px;
  font-weight: 600;
  min-height: 20px;
}
.add-color-btn:hover {
  background: rgba(0, 0, 0, 0.05);
}
.preset-palettes-grid {
  display: flex;
  flex-direction: column;
  gap: 3px;
  max-height: 190px;
  overflow-y: auto;
  align-items: center;
  padding-right: 12px;
}
.preset-palette-item {
  cursor: pointer;
  position: relative;
  display: flex;
  align-items: center;
  gap: 3px;
  margin-bottom: 2px;
  max-width: 157px;
}
.preset-palette-item:hover .preset-palette-colors {
  border-color: #999;
}
.preset-palette-colors {
  display: flex;
  height: 26px;
  border-radius: 3px;
  overflow: hidden;
  border: 3px solid #000;
  flex: 1;
  width: 140px;
}
.preset-color-swatch {
  flex: 1;
  height: 100%;
}
.selection-dot {
  width: 8px;
  height: 8px;
  background: #000;
  border-radius: 50%;
  flex-shrink: 0;
}
.import-palette-section {
  margin-bottom: 12px;
}
.import-input {
  width: 100%;
  padding: 6px 8px;
  border: 3px solid #000;
  border-radius: 7px;
  background: #fff;
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: #000;
  height: 32px;
  box-sizing: border-box;
}
.import-input::placeholder {
  color: #000;
  opacity: 1;
  font-family:
    Space Grotesk,
    sans-serif;
  font-weight: 600;
}
.import-input:focus {
  outline: none;
}
.color-picker-section {
  margin-bottom: 8px;
}
.color-picker-container {
  display: flex;
  gap: 12px;
  justify-content: center;
  align-items: flex-start;
}
.color-picker-main {
  position: relative;
}
.color-canvas {
  border: 3px solid #000;
  border-radius: 7px;
  cursor: crosshair;
  width: 340px;
  height: 340px;
}
.selected-color-indicator {
  position: absolute;
  width: 12px;
  height: 12px;
  border: 2px solid #fff;
  border-radius: 50%;
  box-shadow: 0 0 0 1px #000;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.hue-canvas {
  border: 3px solid #000;
  border-radius: 7px;
  cursor: crosshair;
  width: 25px;
  height: 340px;
}
.hue-picker-container {
  position: relative;
}
.hue-color-indicator {
  position: absolute;
  right: 18px !important;
  width: 12px;
  height: 12px;
  border: 2px solid #fff;
  border-radius: 50%;
  box-shadow: 0 0 0 1px #000;
  transform: translateY(-50%);
  pointer-events: none;
}
.hue-color-indicator {
  right: 18px !important;
}
.custom-scrollbar::-webkit-scrollbar {
  width: 10px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #000;
  border-radius: 10px;
  border: 2px solid transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background-color: #333;
}
.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: #000 transparent;
  overflow-x: hidden !important;
}
.color-selection-container {
  width: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
}
.color-selection-dot {
  width: 8px;
  height: 8px;
  background: #000;
  border-radius: 50%;
}
.palette-selection-container {
  width: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
}
.palettes-divider {
  width: 1px;
  background: #ddd;
  margin: 0;
}
</style>
