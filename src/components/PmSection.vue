<!--
  PeekMarket Pipeline interface: section heading inside a settings card.
  Shown only inside the Pipeline shell (AlterLayout provides pmUi).
-->
<template>
  <div v-if="pmUi() === 'pipeline'" class="pm-section" role="heading" aria-level="3">{{ label }}</div>
</template>

<script>
export default {
  name: "PmSection",
  inject: { pmUi: { default: () => () => "classic" } },
  props: { label: { type: String, required: true } },
};
</script>

<style scoped>
.pm-section {
  margin: 22px 0 2px;
  padding-top: 12px;
  border-top: 2px solid #eee;
  font: 700 12px "Space Grotesk", sans-serif;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #00807e;
}
</style>
