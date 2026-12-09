<!--
  PeekMarket ADJUST (new). Tone, colour and framing of the upload (src/utils/adjust.js). Its result
  replaces the upload that every other mode starts from; the raw upload is kept, so adjusting again
  always starts from it (src/utils/workspace.js: setAdjusted).
-->
<template>
  <q-page class="q-pa-none tool-page adjust-page">
    <div class="layout-container">
      <div class="sidebar">
        <q-card flat class="q-pa-md" style="max-height: 100%; overflow-y: auto; width: 100%">
          <div class="logo_img text-h6">
            <a href="/"><q-img src="/assets/logo.png" spinner-color="white" style="max-width: 100%" fit="contain" /></a>
          </div>
          <div class="logo_title">PEEKMARKET</div>
          <ModeSelector active="adjust" />

          <PmStepHead mode="adjust" />
          <CustomButton class="pm-own-upload" :clickAction="triggerFileInput" upperText="PNG, JPG, WEBP:" buttonText="UPLOAD" iconSrc="/assets/icons/up arrow.svg" iconColor="#fff" :isInverted="false" />
          <input type="file" hidden ref="fileInput" accept="image/*" @change="onFileInput" />

          <template v-if="hasImage">
            <PmSection label="Tone" />
            <div class="toolbar_item">
              <CustomButton :clickAction="auto" buttonText="AUTO LEVELS" iconName :isInverted="true" />
            </div>
            <CustomSlider v-model="s.brightness" :simple="true" :min="-100" :max="100" :step="1" :changeAction="schedule" title="BRIGHTNESS:" />
            <CustomSlider v-model="s.contrast" :simple="true" :min="0" :max="200" :step="1" :changeAction="schedule" title="CONTRAST:" :padStart="3" />
            <CustomSlider v-model="s.gamma" :simple="true" :min="20" :max="300" :step="1" :changeAction="schedule" title="GAMMA:" :padStart="3" />
            <CustomSlider v-model="s.black" :simple="true" :min="0" :max="200" :step="1" :changeAction="schedule" title="BLACK POINT:" :padStart="3" />
            <CustomSlider v-model="s.white" :simple="true" :min="55" :max="255" :step="1" :changeAction="schedule" title="WHITE POINT:" :padStart="3" />

            <PmSection label="Color" />
            <CustomSlider v-model="s.saturation" :simple="true" :min="0" :max="200" :step="1" :changeAction="schedule" title="SATURATION:" :padStart="3" />
            <CustomSlider v-model="s.hue" :simple="true" :min="-180" :max="180" :step="1" :changeAction="schedule" title="HUE:" />
            <CustomSlider v-model="s.warmth" :simple="true" :min="-100" :max="100" :step="1" :changeAction="schedule" title="WARMTH:" />

            <PmSection label="Crop & turn" />
            <div class="adjust-row">
              <CustomButton :clickAction="() => turn(-90)" buttonText="↺ LEFT" iconName :isInverted="true" />
              <CustomButton :clickAction="() => turn(90)" buttonText="↻ RIGHT" iconName :isInverted="true" />
              <CustomButton :clickAction="() => flip('flipH')" buttonText="⇋ FLIP" iconName :isInverted="!s.flipH" />
              <CustomButton :clickAction="() => flip('flipV')" buttonText="⇵ FLIP" iconName :isInverted="!s.flipV" />
            </div>
            <div class="toolbar_item">
              <span class="slider_title">FRAME:</span>
              <CustomDropdown v-model="s.aspect" :options="aspectOptions" @change="onAspect" />
            </div>
            <CustomSlider v-model="s.zoom" :simple="true" :min="100" :max="400" :step="1" :changeAction="schedule" title="ZOOM (%):" :padStart="3" />
            <p v-if="cropped" class="adjust-hint">Drag the picture to move the frame.</p>

            <div class="adjust-row adjust-row--2">
              <CustomButton :clickAction="reset" buttonText="RESET ALL" iconName :isInverted="true" />
              <CustomButton :clickAction="noop" buttonText="HOLD: BEFORE" iconName :isInverted="!comparing" class="adjust-compare" @pointerdown="compare(true)" @pointerup="compare(false)" @pointerleave="compare(false)" @pointercancel="compare(false)" />
            </div>
            <div v-if="stats" class="stats">{{ stats }}</div>
          </template>

          <div class="spacer" style="height: 24px"></div>
          <CustomButton class="pm-own-info" :clickAction="openInfoModal" upperText buttonText="INFO" iconName :isInverted="true" style="margin-bottom: 12px" />
          <template v-if="hasImage">
            <PmSection label="Export" />
            <CustomButton :clickAction="downloadPng" upperText="ADJUSTED IMAGE" buttonText="PNG" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" style="margin-bottom: 7px" />
            <CustomButton :clickAction="downloadJpg" buttonText="JPG" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" style="margin-bottom: 16px" />
          </template>
          <PmContinue mode="adjust" />
        </q-card>
      </div>
      <div class="main-content">
        <div ref="stage" :class="['drop-zone', { 'drag-over': dragOver }]" @drop.prevent="onDrop" @dragover.prevent="dragOver = true" @dragleave="dragOver = false">
          <p v-if="!hasImage" class="dragndroptitle">Drag and drop an image here</p>
          <canvas v-show="hasImage" ref="canvas" :class="['stage-canvas adjust-canvas', { 'can-pan': cropped }]" @pointerdown="panStart" @pointermove="panMove" @pointerup="panEnd" @pointercancel="panEnd"></canvas>
        </div>
      </div>
      <TabbedModal :tabs="tabs" v-model="infoModalVisible">
        <template #info>
          <div class="useful-info">
            <p><b>ADJUST</b> prepares the upload for every other mode.</p>
            <ul>
              <li><b>Auto levels</b> stretches the tones so the darkest and lightest 0.5 % reach black and white.</li>
              <li>Black / white point, brightness, contrast and gamma set the tones; saturation, hue and warmth the colours.</li>
              <li>Turn, flip, pick a frame (square, story, wide…) and zoom; drag the picture to move the frame.</li>
              <li>Hold <b>BEFORE</b> to compare with the upload.</li>
            </ul>
            <p>BLACK|WHITE, COLOR, ASCII and the other modes then use the adjusted image. The upload itself is kept: reset brings it back.</p>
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
import { enterMode, setOriginal, rawOriginal, setAdjusted } from "src/utils/workspace";
import { ADJUST_DEFAULTS, ASPECTS, isNeutral, cropRect, renderAdjusted, autoLevels } from "src/utils/adjust";
import { exportFileName, saveBlob } from "src/utils/download";

const PREVIEW_SIDE = 1400;
const OUTPUT_SIDE = 2400;

export default {
  name: "AdjustPage",
  components: { CustomButton, CustomSlider, CustomDropdown, TabbedModal, ModeSelector, PmStepHead, PmSection, PmContinue },
  data() {
    return {
      s: { ...ADJUST_DEFAULTS },
      hasImage: false,
      comparing: false,
      stats: "",
      dragOver: false,
      infoModalVisible: false,
      tabs: [{ name: "info", label: "ADJUST" }],
      aspectOptions: Object.entries(ASPECTS).map(([value, a]) => ({ label: a.label, value })),
    };
  },
  computed: {
    cropped() {
      return this.s.aspect !== "free" || this.s.zoom > 100;
    },
  },
  created() {
    this.source = null;
    this.rawRev = null; // rev of the raw upload being adjusted, "start" for the start image
    this.appliedKey = "";
    this.timer = 0;
    this.pan = null;
  },
  mounted() {
    this.resizeObserver = new ResizeObserver(() => this.source && this.paint());
    this.resizeObserver.observe(this.$refs.stage);
  },
  activated() {
    enterMode("adjust");
    const raw = rawOriginal();
    if (raw) {
      if (raw.rev !== this.rawRev) this.useRaw(raw.canvas, raw.rev);
      else this.$nextTick(() => this.paint());
    } else if (this.rawRev !== "start") {
      const img = new Image();
      img.onload = () => this.useRaw(img, "start");
      img.src = "/start.jpg";
    } else this.$nextTick(() => this.paint());
  },
  beforeRouteLeave(to, from, next) {
    this.apply();
    next();
  },
  beforeUnmount() {
    this.resizeObserver?.disconnect();
    clearTimeout(this.timer);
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
        const rev = setOriginal(img, "adjust", file.name);
        this.useRaw(rawOriginal().canvas, rev);
        URL.revokeObjectURL(url);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        this.$q.notify({ type: "negative", message: "This file could not be read as an image." });
      };
      img.src = url;
    },
    /** A new image to adjust: settings start from neutral. */
    useRaw(img, rev) {
      this.source = markRaw(img);
      this.rawRev = rev;
      this.s = { ...ADJUST_DEFAULTS };
      this.appliedKey = this.key();
      this.hasImage = true;
      this.$nextTick(() => this.paint());
    },
    key() {
      return `${this.rawRev}|${JSON.stringify(this.s)}`;
    },
    /** Hands the result to the other modes (only when something changed since the last time). */
    apply() {
      if (!this.source || this.key() === this.appliedKey) return;
      this.appliedKey = this.key();
      const neutral = isNeutral(this.s);
      if (this.rawRev === "start") {
        if (neutral) return;
        // the start image becomes the upload, so every mode can use its adjusted version
        this.rawRev = setOriginal(this.source, "adjust", "start image");
        this.appliedKey = this.key();
      }
      setAdjusted(neutral ? null : renderAdjusted(this.source, this.s, OUTPUT_SIDE));
    },
    schedule() {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.paint(), 16);
    },
    paint() {
      const stage = this.$refs.stage;
      if (!this.source || !stage.clientWidth || !stage.clientHeight) return;
      const t0 = performance.now();
      const img = renderAdjusted(this.source, this.s, PREVIEW_SIDE, { pixels: !this.comparing });
      const canvas = this.$refs.canvas;
      canvas.width = img.width;
      canvas.height = img.height;
      canvas.getContext("2d").drawImage(img, 0, 0);
      const pad = 30;
      const k = Math.min((stage.clientWidth - pad) / img.width, (stage.clientHeight - pad) / img.height);
      canvas.style.width = `${Math.round(img.width * k)}px`;
      canvas.style.height = `${Math.round(img.height * k)}px`;
      const r = cropRect(this.source, this.s);
      this.stats = `${Math.round(r.w)} × ${Math.round(r.h)} · ${Math.max(1, Math.round(performance.now() - t0))} MS`;
    },
    auto() {
      Object.assign(this.s, autoLevels(this.source));
      this.paint();
    },
    turn(deg) {
      this.s.rotate = (((this.s.rotate + deg) % 360) + 360) % 360;
      this.paint();
    },
    flip(key) {
      this.s[key] = !this.s[key];
      this.paint();
    },
    onAspect() {
      this.s.panX = 0;
      this.s.panY = 0;
      this.paint();
    },
    reset() {
      this.s = { ...ADJUST_DEFAULTS };
      this.paint();
    },
    compare(on) {
      if (this.comparing === on) return;
      this.comparing = on;
      this.paint();
    },
    panStart(e) {
      if (!this.cropped) return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      this.pan = { x: e.clientX, y: e.clientY, px: this.s.panX, py: this.s.panY };
    },
    panMove(e) {
      if (!this.pan) return;
      const r = cropRect(this.source, this.s);
      const box = this.$refs.canvas.getBoundingClientRect();
      // dragging the picture right moves the frame left; pan ±1 = frame at the image edge
      const sx = r.rw > r.w ? ((e.clientX - this.pan.x) * (r.w / box.width)) / ((r.rw - r.w) / 2) : 0;
      const sy = r.rh > r.h ? ((e.clientY - this.pan.y) * (r.h / box.height)) / ((r.rh - r.h) / 2) : 0;
      this.s.panX = Math.max(-1, Math.min(1, this.pan.px - sx));
      this.s.panY = Math.max(-1, Math.min(1, this.pan.py - sy));
      this.schedule();
    },
    panEnd() {
      this.pan = null;
    },
    openInfoModal() {
      this.infoModalVisible = true;
    },
    save(type, ext) {
      renderAdjusted(this.source, this.s, 8192).toBlob(
        (blob) => {
          if (blob) saveBlob(blob, exportFileName("adjusted", ext));
        },
        type,
        0.92,
      );
    },
    downloadPng() {
      this.save("image/png", "png");
    },
    downloadJpg() {
      this.save("image/jpeg", "jpg");
    },
  },
};
</script>

<style src="../css/tool-page.css"></style>
<style>
.adjust-page .adjust-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 7px 10px;
  margin-top: 10px;
}
.adjust-page .adjust-hint {
  margin: 6px 0 0;
  padding-left: 12px;
  font-size: 13px;
  color: #555;
}
.adjust-page .adjust-canvas.can-pan {
  cursor: grab;
  touch-action: none;
}
.adjust-page .adjust-compare {
  user-select: none;
}
</style>
