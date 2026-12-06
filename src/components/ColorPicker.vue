<!--
  Recovered from assets/MainPage2.8af4e195.js (scope data-v-6a8f6815).
  Template decompiled from the compiled render function; see RECOVERY.md.
-->
<template>
  <div class="color-picker">
    <div class="color-swatch" :style="{ backgroundColor: modelValue }" @click="openDialog"></div>
    <q-dialog v-model="dialogVisible" class="color-picker-dialog">
      <q-card class="color-picker-card">
        <q-card-section class="dialog-header">
          <div class="dialog-title">SELECT COLOR</div>
          <q-btn flat round dense icon="close" @click="dialogVisible = false" />
        </q-card-section>
        <q-card-section class="dialog-content">
          <div class="content-block">
            <div class="block-title">COLOR WHEEL</div>
            <div class="color-wheel-container">
              <canvas ref="colorWheel" width="180" height="180" @click="pickColor" @mousemove="previewColor" class="color-wheel"></canvas>
              <div class="preview-container">
                <div class="preview-item">
                  <div class="preview-label">HOVER</div>
                  <div class="color-preview" :style="{ backgroundColor: tempColor }"></div>
                </div>
                <div class="preview-item">
                  <div class="preview-label">SELECTED</div>
                  <div class="selected-color-preview" :style="{ backgroundColor: selectedColor }"></div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="recentColors.length > 0" class="content-block">
            <div class="block-title">RECENT COLORS</div>
            <div class="color-grid recent">
              <div v-for="(n, a) in recentColors" :key="'recent-' + a" class="color-option" :style="{ backgroundColor: n }" @click="selectColor(n)"></div>
            </div>
          </div>
          <div class="content-block">
            <div class="block-title">PRESET COLORS</div>
            <div class="color-grid preset">
              <div v-for="(n, a) in presetColors" :key="'preset-' + a" class="color-option" :style="{ backgroundColor: n }" @click="selectColor(n)"></div>
            </div>
          </div>
          <div class="content-block">
            <div class="block-title">HEX COLOR</div>
            <input type="text" v-model="hexInput" placeholder="#000000" maxlength="7" class="hex-input" @input="validateHex" />
          </div>
        </q-card-section>
        <q-card-actions class="dialog-actions">
          <q-btn label="CANCEL" color="white" text-color="black" class="action-btn" @click="dialogVisible = false" />
          <q-btn label="APPLY" color="black" text-color="white" class="action-btn" @click="applyColor" :disable="!isValidHex" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script>
import { useRecentColors } from "src/composables/useRecentColors";

export default {
  props: {
    modelValue: {
      type: String,
      required: true,
    },
  },
  emits: ["update:model-value"],
  setup() {
    const { recentColors, addRecentColor, addRecentColors } = useRecentColors();
    return {
      recentColors: recentColors,
      addRecentColor: addRecentColor,
      addRecentColors: addRecentColors,
    };
  },
  data() {
    return {
      dialogVisible: false,
      hexInput: this.modelValue,
      tempColor: this.modelValue,
      selectedColor: this.modelValue,
      isValidHex: true,
      presetColors: [
        "#FF0000",
        "#00FF00",
        "#0000FF",
        "#FFFF00",
        "#FF00FF",
        "#00FFFF",
        "#FFFFFF",
        "#000000",
        "#C0C0C0",
        "#808080",
        "#800000",
        "#008000",
        "#000080",
        "#808000",
        "#800080",
        "#FFA500",
        "#A52A2A",
        "#FFC0CB",
        "#40E0D0",
        "#FFD700",
        "#ADFF2F",
        "#FF4500",
        "#20B2AA",
        "#9932CC",
        "#FF69B4",
        "#7CFC00",
        "#4169E1",
        "#FFFFE0",
        "#F08080",
        "#98FB98",
        "#87CEEB",
        "#DAA520",
        "#FF6347",
        "#00CED1",
        "#9400D3",
        "#FFB6C1",
        "#32CD32",
        "#4682B4",
        "#F4A460",
        "#BA55D3",
      ],
    };
  },
  watch: {
    modelValue(e) {
      ((this.hexInput = e), (this.tempColor = e), (this.selectedColor = e), this.validateHex(e));
    },
  },
  methods: {
    openDialog() {
      ((this.dialogVisible = true),
        (this.hexInput = this.modelValue),
        (this.tempColor = this.modelValue),
        (this.selectedColor = this.modelValue),
        this.validateHex(this.hexInput),
        this.$nextTick(() => this.drawColorWheel()));
    },
    drawColorWheel() {
      const colorWheelEl = this.$refs.colorWheel,
        ctx = colorWheelEl.getContext("2d"),
        l = colorWheelEl.width / 2,
        imageData = ctx.createImageData(colorWheelEl.width, colorWheelEl.height),
        i = imageData.data;
      for (let s = 0; s < colorWheelEl.width; s++)
        for (let n = 0; n < colorWheelEl.height; n++) {
          const a = s - l,
            c = n - l,
            v = Math.sqrt(a * a + c * c);
          if (v <= l) {
            const h = (((Math.atan2(c, a) * 180) / Math.PI + 360) % 360) / 360,
              k = v / l,
              d = this.hslToRgb(h, k, 0.5),
              r = (n * colorWheelEl.width + s) * 4;
            ((i[r] = d[0]), (i[r + 1] = d[1]), (i[r + 2] = d[2]), (i[r + 3] = 255));
          }
        }
      ctx.putImageData(imageData, 0, 0);
    },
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
    previewColor(e) {
      const colorWheelEl = this.$refs.colorWheel,
        l = colorWheelEl.getBoundingClientRect(),
        o = e.clientX - l.left,
        i = e.clientY - l.top,
        n = colorWheelEl.getContext("2d").getImageData(o, i, 1, 1).data;
      if (n[3] !== 0) {
        const a = `#${(16777216 + (n[0] << 16) + (n[1] << 8) + n[2]).toString(16).slice(1).padStart(6, "0")}`;
        this.tempColor = a;
      }
    },
    pickColor(e) {
      const colorWheelEl = this.$refs.colorWheel,
        l = colorWheelEl.getBoundingClientRect(),
        o = e.clientX - l.left,
        i = e.clientY - l.top,
        n = colorWheelEl.getContext("2d").getImageData(o, i, 1, 1).data;
      if (n[3] !== 0) {
        const a = `#${(16777216 + (n[0] << 16) + (n[1] << 8) + n[2]).toString(16).slice(1).padStart(6, "0")}`;
        ((this.hexInput = a), (this.tempColor = a), (this.selectedColor = a), (this.isValidHex = true));
      }
    },
    selectColor(e) {
      ((this.hexInput = e),
        (this.tempColor = e),
        (this.selectedColor = e),
        (this.isValidHex = true),
        this.applyColor());
    },
    validateHex(e) {
      const t = /^#[0-9A-Fa-f]{6}$/;
      return (
        e.startsWith("#") || ((e = "#" + e), (this.hexInput = e)),
        (this.isValidHex = t.test(e)),
        this.isValidHex && ((this.tempColor = e), (this.selectedColor = e)),
        this.isValidHex
      );
    },
    applyColor() {
      this.isValidHex &&
        (this.$emit("update:model-value", this.hexInput),
        this.addRecentColor(this.hexInput),
        (this.dialogVisible = false));
    },
  },
  mounted() {
    this.dialogVisible && this.drawColorWheel();
  },
};
</script>

<style scoped>
.color-picker {
  display: inline-block;
}
.color-swatch {
  width: 32px;
  height: 32px;
  border: 3px solid #000;
  border-radius: 7px;
  cursor: pointer;
}
.color-picker-card {
  width: 100%;
  max-width: 400px;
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
  padding: 10px 20px;
}
.dialog-title {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.5px;
}
.dialog-content {
  padding: 0 20px;
}
.content-block {
  border: 3px solid #000;
  border-radius: 7px;
  padding: 10px;
  margin-bottom: 10px;
}
.content-block:last-child {
  margin-bottom: 0;
}
.block-title {
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 8px;
  letter-spacing: 0.5px;
}
.color-wheel-container {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.color-wheel {
  border: 3px solid #000;
  border-radius: 50%;
  cursor: crosshair;
  display: block;
}
.preview-container {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.preview-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.preview-label {
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.3px;
}
.color-preview,
.selected-color-preview {
  width: 32px;
  height: 32px;
  border: 3px solid #000;
  border-radius: 3px;
}
.color-grid.recent,
.color-grid.preset {
  display: grid;
  grid-template-columns: repeat(10, 24px);
  gap: 3px;
}
.color-option {
  width: 24px;
  height: 24px;
  border: 2px solid #000;
  border-radius: 3px;
  cursor: pointer;
  transition:
    transform 0.1s,
    box-shadow 0.1s;
}
.color-option:hover {
  transform: scale(1.2);
  box-shadow: 0 2px 6px #0000004d;
  border-width: 3px;
}
.hex-input {
  width: 100%;
  padding: 6px 8px;
  font-size: 14px;
  font-family:
    Space Grotesk,
    sans-serif;
  font-weight: 500;
  border: 3px solid #000;
  border-radius: 7px;
  background-color: #fff;
  color: #000;
  text-transform: uppercase;
}
.hex-input:focus {
  outline: none;
  box-shadow: 0 0 0 2px #0003;
}
.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  padding: 10px 20px;
  background-color: #fff;
  border-radius: 0 0 3px 3px;
}
.action-btn {
  padding: 6px 14px;
  font-size: 18px;
  font-weight: 700;
  font-family:
    Space Grotesk,
    sans-serif;
  border: 3px solid #000;
  border-radius: 7px;
  letter-spacing: 0.3px;
}
</style>
