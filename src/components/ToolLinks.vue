<!--
  PeekMarket: second row of the classic mode selector, for the editor and the tools
  (DRAW, TYPE, LINE, ADJUST). Used by ModeSelector and by the recovered BLACK|WHITE / COLOR pages.
-->
<template>
  <div class="tool-links" role="group" aria-label="More tools">
    <button v-for="t in links" :key="t.mode" type="button" :class="['tool-link', { 'is-active': active === t.mode }]" :title="t.title" @click="go(t.mode)">{{ t.label }}</button>
  </div>
</template>

<script>
import { MODE_PATHS } from "src/utils/workspace";

export default {
  name: "ToolLinks",
  props: { active: { type: String, default: "" } },
  data() {
    return {
      links: [
        { mode: "draw", label: "✎ DRAW", title: "Edit text art by hand" },
        { mode: "type", label: "T TYPE", title: "Big lettering from text" },
        { mode: "line", label: "╱ LINE", title: "Line art from edges" },
        { mode: "adjust", label: "◑ ADJUST", title: "Tone, colour and crop of the upload" },
      ],
    };
  },
  methods: {
    go(mode) {
      const path = MODE_PATHS[mode];
      if (this.$route.path !== path) this.$router.push(path);
    },
  },
};
</script>

<style scoped>
.tool-links {
  flex-basis: 100%;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  margin-top: 10px;
}
.tool-link {
  appearance: none;
  height: 26px;
  border: 2px solid #000;
  border-radius: 6px;
  background: #fff;
  color: #000;
  font: 600 11px ui-monospace, Consolas, monospace;
  cursor: pointer;
  padding: 0;
  white-space: nowrap;
}
.tool-link.is-active {
  background: #000;
  color: #00cecb;
}
.tool-link:not(.is-active):hover {
  transform: translateY(-1px);
}
</style>
