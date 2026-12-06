<!--
  PeekMarket: shows where a mode's input comes from (src/utils/workspace.js) and lets the user
  switch between the previous mode's result and the original upload.
-->
<template>
  <!-- Pipeline interface: two choice cards, as in the design -->
  <fieldset v-if="from && pipeline" class="pm-input">
    <legend>Input</legend>
    <label :class="{ 'is-on': !modelValue }"><input type="radio" :checked="!modelValue" @change="pick(false)" /> Result of {{ fromNum }} · {{ fromFull }}</label>
    <label :class="{ 'is-on': modelValue }"><input type="radio" :checked="modelValue" @change="pick(true)" /> Original upload</label>
    <div class="pm-trail">{{ trail }}</div>
  </fieldset>
  <div v-else-if="from" class="chain-source">
    <span class="chain-title">INPUT:</span>
    <div class="chain-switch" role="radiogroup" aria-label="Input of this mode">
      <button type="button" role="radio" :aria-checked="!modelValue" :class="['chain-option', { 'is-active': !modelValue }]" @click="pick(false)">{{ fromLabel }} RESULT</button>
      <button type="button" role="radio" :aria-checked="modelValue" :class="['chain-option', { 'is-active': modelValue }]" @click="pick(true)">ORIGINAL</button>
    </div>
    <div class="chain-trail">{{ trail }}</div>
  </div>
</template>

<script>
import { MODE_LABELS, MODE_STEP, chainState } from "src/utils/workspace";

export default {
  name: "ChainSource",
  props: {
    /** mode key the input comes from, or "" when the mode starts from the original */
    from: { type: String, default: "" },
    /** true: use the original upload instead of the previous result */
    modelValue: { type: Boolean, default: false },
  },
  emits: ["update:modelValue", "change"],
  inject: { pmUi: { default: () => () => "classic" } },
  computed: {
    pipeline() {
      return this.pmUi() === "pipeline";
    },
    fromFull() {
      return MODE_LABELS[this.from] || this.from.toUpperCase();
    },
    fromNum() {
      return MODE_STEP[this.from] || "";
    },
    fromLabel() {
      // short names: the switch is one line in a 300 px sidebar
      return { blackwhite: "B/W" }[this.from] || MODE_LABELS[this.from] || this.from.toUpperCase();
    },
    trail() {
      const names = chainState.steps.map((s) => MODE_LABELS[s.mode] || s.mode);
      return [chainState.originalRev ? "UPLOAD" : "START IMAGE", ...names].join(" → ");
    },
  },
  methods: {
    pick(useOriginal) {
      if (useOriginal === this.modelValue) return;
      this.$emit("update:modelValue", useOriginal);
      this.$emit("change", useOriginal);
    },
  },
};
</script>

<style scoped>
.chain-source {
  margin-top: 14px;
}
.chain-title {
  display: block;
  color: #000;
  margin-bottom: 3px;
  font-weight: 600;
  font-size: 18px;
  padding-left: 12px;
}
.chain-switch {
  display: flex;
  border: 3px solid #000;
  border-radius: 7px;
  overflow: hidden;
  height: 34px;
}
.chain-option {
  appearance: none;
  flex: 1;
  border: 0;
  background: #fff;
  color: #000;
  font-family: Space Grotesk, sans-serif;
  font-weight: 600;
  font-size: 13px;
  letter-spacing: 0.02em;
  cursor: pointer;
  padding: 0 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.chain-option + .chain-option {
  border-left: 3px solid #000;
}
.chain-option.is-active {
  background: #000;
  color: #00cecb;
}
.pm-input {
  border: 0;
  padding: 0;
  margin: 12px 0 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-family: "Space Grotesk", sans-serif;
}
.pm-input legend {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 8px;
  padding: 0;
}
.pm-input label {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 2px solid #ccc;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 14px;
  cursor: pointer;
}
.pm-input label.is-on {
  border-color: #111;
  background: #e6fbfa;
}
.pm-input input {
  accent-color: #111;
  margin: 0;
}
.pm-trail {
  font-size: 11px;
  color: #666;
  font-family: ui-monospace, Consolas, monospace;
}
.chain-trail {
  margin-top: 6px;
  padding-left: 12px;
  font-size: 12px;
  color: #666;
  font-family: ui-monospace, Consolas, monospace;
}
</style>
