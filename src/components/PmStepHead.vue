<!--
  PeekMarket Pipeline interface: header of a mode's settings card ("ASCII · step 02").
  Shown only inside the Pipeline shell (AlterLayout provides pmUi).
-->
<template>
  <div v-if="pipeline" class="pm-step-head">
    <h2>{{ label }}</h2>
    <span>step {{ num }}</span>
  </div>
</template>

<script>
import { MODE_LABELS, MODE_STEP } from "src/utils/workspace";



export default {
  name: "PmStepHead",
  inject: { pmUi: { default: () => () => "classic" } },
  props: { mode: { type: String, required: true } },
  computed: {
    pipeline() {
      return this.pmUi() === "pipeline";
    },
    label() {
      return MODE_LABELS[this.mode] || this.mode.toUpperCase();
    },
    num() {
      return MODE_STEP[this.mode] || "";
    },
  },
};
</script>

<style scoped>
.pm-step-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 4px;
  font-family: "Space Grotesk", sans-serif;
}
.pm-step-head h2 {
  margin: 0;
  font-size: 20px;
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: 0;
}
.pm-step-head span {
  font-size: 12px;
  color: #555;
}
</style>
