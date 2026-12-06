<!--
  Recovered from assets/dpiUtils.5d265010.js (scope data-v-33976a9c).
  Template decompiled from the compiled render function; see RECOVERY.md.
-->
<template>
  <div v-if="show" class="toolbar_item">
    <span v-if="!hidetitle" class="slider_title">{{ title }}</span>
    <q-item :class="['slider_item', { 'compact-padding': compactPadding, 'thin-border': thinBorder }]" :style="{ borderWidth: borderWidth + 'px' }">
      <q-slider v-model="localModel" :min="simple ? min : Math.log(min)" :max="simple ? max : Math.log(max)" :step="step" color="black" @change="handleChange" :thumb-color="thumbColor" :track-color="trackColor" :track-size="trackSize" @touchstart="onTouchStart" @touchend="onTouchEnd" @mousedown="onTouchStart" @mouseup="onTouchEnd">
        <template #thumb-label="{value: i}">
          <div :class="['custom-thumb', thumbClass]">{{ thumbDisplayValue(i) }}</div>
        </template>
      </q-slider>
      <span>{{ formattedValue + addedValue }}</span>
    </q-item>
  </div>
</template>

<script>
export default {
  props: {
    modelValue: {
      type: Number,
      required: true,
    },
    min: {
      type: Number,
      default: 1,
    },
    hidetitle: {
      type: Boolean,
      default: false,
    },
    max: {
      type: Number,
      default: 10,
    },
    step: {
      type: Number,
      default: 0.01,
    },
    title: {
      type: String,
      default: "SIZE",
    },
    thumbColor: {
      type: String,
      default: "black",
    },
    trackColor: {
      type: String,
      default: "grey-4",
    },
    trackSize: {
      type: String,
      default: "4px",
    },
    thumbSize: {
      type: Number,
      default: 27,
    },
    show: {
      type: Boolean,
      default: true,
    },
    changeAction: {
      type: Function,
      required: true,
    },
    simple: {
      type: Boolean,
      default: false,
    },
    multiplier: {
      type: Number,
      default: 1,
    },
    padStart: {
      type: Number,
      default: 2,
    },
    addedValue: {
      type: String,
      default: "",
    },
    compactPadding: {
      type: Boolean,
      default: false,
    },
    thinBorder: {
      type: Boolean,
      default: false,
    },
    displayScale: {
      type: Number,
      default: 1,
    },
    displayDecimals: {
      type: Number,
      default: 0,
    },
    borderWidth: {
      type: Number,
      default: 4,
    },
  },
  data() {
    return {
      localModel: this.modelValue,
      thumbClass: "",
    };
  },
  computed: {
    formattedValue() {
      if (this.simple) {
        const l = this.localModel * this.displayScale;
        return this.displayScale !== 1
          ? l >= 1
            ? String(Math.round(l))
            : l.toFixed(1)
          : Math.round(this.localModel * this.multiplier)
              .toString()
              .padStart(this.padStart, "0");
      }
      return Math.round((this.localModel - Math.log(this.min)) * 10 * this.multiplier)
        .toString()
        .padStart(2, "0");
    },
  },
  watch: {
    modelValue(e) {
      this.localModel = e;
    },
    localModel(e) {
      (this.$emit("update:modelValue", e), this.handleInput());
    },
  },
  methods: {
    thumbDisplayValue(e) {
      if (this.simple) {
        const l = e * this.displayScale;
        return this.displayScale !== 1
          ? l >= 1
            ? String(Math.round(l))
            : l.toFixed(1)
          : Math.round(e * this.multiplier);
      }
      return Math.round((e - Math.log(this.min)) * 10 * this.multiplier);
    },
    handleInput() {
      this.changeAction(this.localModel);
    },
    handleChange() {
      this.changeAction(this.localModel);
    },
    onTouchStart() {
      this.thumbClass = "thumb-active";
    },
    onTouchEnd() {
      this.thumbClass = "";
    },
  },
};
</script>

<style scoped>
.toolbar_item {
  width: 100%;
}
.slider_item {
  font-family:
    Space Grotesk,
    sans-serif;
  border: solid #000000;
  padding: 0 0 0 10px;
  height: 32px;
  min-height: 32px;
  border-radius: 7px;
}
.slider_item.dynamic-border {
  border-width: 4px;
}
.slider_title {
  font-family:
    Space Grotesk,
    sans-serif;
  color: #000;
  margin-bottom: 3px;
  font-weight: 600;
  font-size: 18px;
  padding-left: 12px;
}
.slider_item span {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 22px;
  line-height: 1.15;
  color: #000;
  padding: 0 0 0 10px;
  font-weight: 600;
}
.q-slider {
  justify-content: center;
  max-width: 180px;
  padding: 0;
}
.q-item span {
  padding: 0 12px 0 0;
  width: 60px;
  display: flex;
  justify-content: right;
}
.compact-padding span {
  padding-right: 8px;
  font-size: 21px;
}
.thin-border {
  border-width: 3px !important;
}
</style>
