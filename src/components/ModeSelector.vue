<!--
  Mode selector of the PeekMarket tool pages (ASCII, MOTION). Same look as the selector in the
  recovered black-and-white and colour pages, which keep their own copy of it.
-->
<template>
  <div class="mode-selector">
    <button type="button" class="mode-button mode-button--bw" @click="go('/')">
      <div class="mode-button-half mode-button-half--black"><span>BLACK</span></div>
      <div class="mode-button-half mode-button-half--white"><span>WHITE</span></div>
    </button>
    <button type="button" class="mode-button mode-button--color" @click="go('/color')">COLOR</button>
    <span class="mode-break"></span>
    <button type="button" :class="['mode-button mode-button--mono', { 'is-active': active === 'ascii' }]" @click="go('/ascii')">A# ASCII</button>
    <button type="button" :class="['mode-button mode-button--mono', { 'is-active': active === 'motion' }]" @click="go('/motion')">▶ MOTION</button>
    <ToolLinks :active="active" />
  </div>
</template>

<script>
import ToolLinks from "components/ToolLinks.vue";

export default {
  name: "ModeSelector",
  components: { ToolLinks },
  props: {
    active: { type: String, default: "" },
  },
  methods: {
    go(path) {
      if (this.$route.path !== path) this.$router.push(path);
    },
  },
};
</script>

<style scoped>
.mode-selector {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  row-gap: 0;
  width: 100%;
  margin: 16px 0 24px;
}
.mode-button {
  appearance: none;
  border: 3px solid #000;
  outline: none;
  background: transparent;
  display: flex;
  border-radius: 7px;
  font-weight: 600;
  font-size: 18px;
  color: #000;
  cursor: pointer;
  padding: 0;
  transition: transform 0.15s ease;
  overflow: hidden;
  height: 32px;
  font-family: Space Grotesk, sans-serif;
}
.mode-button--bw {
  flex: 1.3;
}
.mode-button--color {
  flex: 0.7;
  background: linear-gradient(90deg, #ff6b6b, #ffd93d, #6bcf7f, #4d9de0, #e15f41);
  align-items: center;
  justify-content: center;
}
.mode-break {
  flex-basis: 100%;
  height: 0;
}
/* PeekMarket: the current mode is marked the same way on every page */
.mode-button.is-active {
  box-shadow: 0 0 0 3px #00cecb;
}
.mode-button--mono {
  flex: 1;
  margin-top: 10px;
  align-items: center;
  justify-content: center;
  font-family: ui-monospace, Consolas, monospace;
}
.mode-button--mono.is-active {
  background: #000;
  color: #00cecb;
}
.mode-button-half {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}
.mode-button-half--black {
  background: #000;
  color: #fff;
  justify-content: flex-end;
}
.mode-button-half--white {
  background: #fff;
  color: #000;
  justify-content: flex-start;
}
.mode-button span {
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
}
.mode-button:not(.is-active):hover {
  transform: translateY(-1px);
}
</style>
