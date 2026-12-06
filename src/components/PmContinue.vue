<!--
  PeekMarket Pipeline interface: "Continue to <next mode>" at the bottom of a settings card, with an
  optional second way on ("or DRAW"). The page publishes its output when it is left
  (beforeRouteLeave), so the next mode starts from this result (src/utils/workspace.js).
  Shown only inside the Pipeline shell.
-->
<template>
  <div v-if="pipeline && next" class="pm-continue">
    <button type="button" @click="go(next)">
      Continue to {{ label(next) }}
      <svg width="18" height="12" viewBox="0 0 26 14" fill="none" stroke="#111" stroke-width="2.4" aria-hidden="true"><path d="M0 7h22M17 1l6 6-6 6" /></svg>
    </button>
    <button v-if="alt" type="button" class="pm-continue-alt" @click="go(alt)">or {{ altText }}</button>
  </div>
</template>

<script>
import { MODE_LABELS, MODE_PATHS } from "src/utils/workspace";

// [main next step, optional second one]
const NEXT = {
  adjust: ["blackwhite", "color"],
  blackwhite: ["ascii"],
  color: ["ascii"],
  ascii: ["motion", "draw"],
  draw: ["motion"],
  type: ["draw", "motion"],
  line: ["draw", "motion"],
};
const ALT_TEXT = { draw: "edit by hand in DRAW", motion: "animate it in MOTION", color: "continue to COLOR" };

export default {
  name: "PmContinue",
  inject: { pmUi: { default: () => () => "classic" } },
  props: { mode: { type: String, required: true } },
  computed: {
    pipeline() {
      return this.pmUi() === "pipeline";
    },
    next() {
      return (NEXT[this.mode] || [])[0] || "";
    },
    alt() {
      return (NEXT[this.mode] || [])[1] || "";
    },
    altText() {
      return ALT_TEXT[this.alt] || MODE_LABELS[this.alt];
    },
  },
  methods: {
    label(mode) {
      return MODE_LABELS[mode];
    },
    go(mode) {
      this.$router.push(MODE_PATHS[mode]);
    },
  },
};
</script>

<style scoped>
.pm-continue {
  position: sticky;
  bottom: -20px;
  margin: 16px -20px -20px;
  padding: 12px 20px 16px;
  background: linear-gradient(rgba(255, 255, 255, 0), #fff 14px);
  z-index: 2;
}
.pm-continue button {
  appearance: none;
  width: 100%;
  height: 48px;
  border-radius: 12px;
  background: #00cecb;
  border: 2px solid #111;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #111;
  font: 700 16px "Space Grotesk", sans-serif;
  cursor: pointer;
}
.pm-continue button.pm-continue-alt {
  height: 30px;
  margin-top: 4px;
  background: transparent;
  border: 0;
  font: 600 13px "Space Grotesk", sans-serif;
  text-decoration: underline;
  text-underline-offset: 3px;
}
@media (max-width: 860px) {
  /* phone: the settings card is 16 px padded and the page itself scrolls */
  .pm-continue {
    bottom: -4px;
    margin: 16px -16px -16px;
    padding: 12px 16px 12px;
    border-radius: 0 0 18px 18px;
  }
}
.pm-continue button:hover {
  filter: brightness(0.95);
}
</style>
