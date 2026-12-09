<!--
  PeekMarket "Floating" interface (dark): the whole window is the workspace and the controls float
  over it in pill groups (design F2 on the design canvas). Top: brand and file, the tools
  (upload, TYPE, LINE, ADJUST), the interface switch. Bottom: the chain SOURCE → B|W / COLOR →
  ASCII → DRAW → MOTION. The page's own settings card floats on the right (src/css/float-shell.css).
  Chain state and navigation come from PipelineBar (extends), only the markup and look differ.
-->
<template>
  <header class="fl-top">
    <div class="fl-brand">
      <img src="/assets/logo.png" alt="PeekMarket logo" class="fl-logo" />
      <span class="fl-name">PeekMarket</span>
      <span class="fl-file" :title="fileTitle">{{ fileTitle }}</span>
    </div>

    <div ref="tools" class="fl-group fl-group--tools" role="toolbar" aria-label="Tools">
      <div class="fl-pill">
        <span class="fl-item">
          <button type="button" class="fl-btn" title="Upload a new image" @click="upload"><svg viewBox="0 0 24 24" aria-hidden="true" v-html="icons.upload"></svg></button>
          <span class="fl-label">Upload</span>
        </span>
        <span v-for="t in toolItems" :key="t.mode" class="fl-item">
          <button type="button" :class="['fl-btn', { 'is-active': current === t.mode }]" :aria-current="current === t.mode ? 'page' : null" :title="t.desc" @click="openTool(t.mode)"><svg viewBox="0 0 24 24" aria-hidden="true" v-html="icons[t.mode]"></svg></button>
          <span class="fl-label">{{ short(t.mode) }}</span>
        </span>
      </div>
    </div>

    <div class="fl-group fl-group--ui" role="group" aria-label="Interface">
      <div class="fl-pill">
        <span class="fl-item">
          <button type="button" class="fl-btn" title="Light interface (cards)" @click="$emit('pipeline')"><svg viewBox="0 0 24 24" aria-hidden="true" v-html="icons.light"></svg></button>
          <span class="fl-label">Light</span>
        </span>
        <span class="fl-item">
          <button type="button" class="fl-btn" title="Back to the classic interface" @click="$emit('classic')"><svg viewBox="0 0 24 24" aria-hidden="true" v-html="icons.classic"></svg></button>
          <span class="fl-label">Classic</span>
        </span>
      </div>
    </div>
  </header>

  <nav ref="pipe" class="fl-chain fl-group" aria-label="Pipeline">
    <div class="fl-pill">
      <span v-for="c in chainItems" :key="c.key" class="fl-item">
        <button type="button" :class="['fl-btn', { 'is-active': c.active, 'is-done': c.done }]" :aria-current="c.active ? 'step' : null" :title="c.title" @click="c.key === 'source' ? upload() : go(c)">
          <span v-if="c.key === 'source'" class="fl-thumb" :style="{ backgroundImage: `url(${sourceThumb})` }"></span>
          <svg v-else viewBox="0 0 24 24" aria-hidden="true" v-html="icons[c.key]"></svg>
        </button>
        <span class="fl-label">{{ c.label }}</span>
      </span>
    </div>
  </nav>
</template>

<script>
import PipelineBar from "components/PipelineBar.vue";

// 24×24 line icons (stroke = currentColor, set in CSS)
const ICONS = {
  upload: '<path d="M12 16V4M7 9l5-5 5 5M5 16v4h14v-4"/>',
  type: '<path d="M5 6h14M12 6v13M9 19h6"/>',
  line: '<path d="M4 20L20 4M4 12h8M12 20v-8"/>',
  adjust: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  classic: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  blackwhite: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" class="fl-fill"/>',
  color: '<circle cx="12" cy="12" r="8"/><circle cx="9" cy="10" r="1.6" class="fl-fill"/><circle cx="14.5" cy="9" r="1.6" class="fl-fill"/><circle cx="15.5" cy="14" r="1.6" class="fl-fill"/>',
  ascii: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 16l2.5-8h1L14 16M8.8 13.5h4.4"/>',
  draw: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  motion: '<path d="M7 5l12 7-12 7z"/>',
};
const SHORT = { blackwhite: "B|W", color: "Color", ascii: "ASCII", draw: "Draw", motion: "Motion", type: "Type", line: "Line", adjust: "Adjust" };

export default {
  name: "FloatBar",
  extends: PipelineBar,
  emits: ["classic", "pipeline"],
  data() {
    return { icons: ICONS };
  },
  computed: {
    fileTitle() {
      if (this.chain.originalName) return this.chain.originalName;
      return this.chain.originalRev ? "upload" : "start image";
    },
    chainItems() {
      const items = [{ key: "source", label: "Source", active: this.current === "adjust", done: false, title: "Upload a new image" }];
      for (const mode of ["blackwhite", "color", "ascii", "draw", "motion"]) {
        const c = this.card(mode);
        items.push({ key: mode, mode, label: SHORT[mode], active: c.active, done: c.inChain && !c.active, title: `${c.label} · ${c.status}` });
      }
      return items;
    },
  },
  methods: {
    short(mode) {
      return SHORT[mode] || mode;
    },
  },
};
</script>

<style scoped>
.fl-top {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 28px 0;
  pointer-events: none;
}
.fl-top > * {
  pointer-events: auto;
}
.fl-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 52px;
  min-width: 0;
}
.fl-logo {
  width: 30px;
  height: 30px;
  object-fit: contain;
}
.fl-name {
  font-weight: 700;
  font-size: 17px;
}
.fl-file {
  font-size: 13px;
  color: var(--fl-muted);
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--fl-pill);
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.fl-group--tools {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}
.fl-pill {
  display: flex;
  gap: 2px;
  padding: 5px;
  background: var(--fl-pill);
  border-radius: 999px;
  box-shadow: var(--fl-shadow);
}
.fl-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.fl-btn {
  appearance: none;
  width: 42px;
  height: 42px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--fl-text);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  transition: background-color 0.15s ease;
}
.fl-btn:hover {
  background: var(--fl-pill-hi);
}
.fl-btn:focus-visible {
  outline: 2px solid var(--fl-accent);
  outline-offset: 2px;
}
.fl-btn svg {
  width: 19px;
  height: 19px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.fl-btn :deep(.fl-fill) {
  fill: currentColor;
}
.fl-btn.is-active {
  background: var(--fl-accent);
  color: var(--fl-on-accent);
}
/* steps already in the chain get a small dot */
.fl-btn.is-done::after {
  content: "";
  position: absolute;
  right: 6px;
  top: 6px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--fl-accent);
  box-shadow: 0 0 0 2px var(--fl-pill);
}
.fl-thumb {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #333 center / cover no-repeat;
}
.fl-btn.is-active .fl-thumb {
  box-shadow: 0 0 0 2px var(--fl-on-accent);
}
.fl-label {
  position: absolute;
  top: calc(100% + 11px);
  font-size: 11px;
  font-weight: 500;
  color: var(--fl-muted);
  white-space: nowrap;
}
.fl-btn.is-active + .fl-label {
  color: var(--fl-text);
  font-weight: 700;
}
.fl-chain {
  position: absolute;
  left: 50%;
  bottom: 40px;
  transform: translateX(-50%);
  z-index: 20;
}

/* phone and narrow tablet: header in the page flow, chain fixed at the bottom */
@media (max-width: 860px) {
  .fl-top {
    position: relative;
    padding: 10px 12px 26px;
    flex-wrap: wrap;
    gap: 8px;
  }
  .fl-brand {
    height: 42px;
    flex: 1 1 auto;
  }
  .fl-name {
    display: none;
  }
  .fl-group--tools {
    position: static;
    transform: none;
    order: 3;
    width: 100%;
    display: flex;
    justify-content: center;
  }
  .fl-btn {
    width: 38px;
    height: 38px;
  }
  .fl-chain {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    transform: none;
    display: flex;
    justify-content: center;
    padding: 8px 8px 26px;
    background: linear-gradient(transparent, var(--fl-ws) 30%);
  }
  .fl-label {
    top: calc(100% + 8px);
    font-size: 10px;
  }
}
</style>
