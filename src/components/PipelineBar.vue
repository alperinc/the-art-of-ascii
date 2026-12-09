<!--
  PeekMarket "Pipeline" interface (design 2 of the six explored on the design canvas).
  The chain of modes is the navigation: SOURCE → BLACK|WHITE / COLOR (or TYPE / LINE) → ASCII →
  DRAW (optional) → MOTION. Each card shows whether its step is in the current chain
  (src/utils/workspace.js). The tools TYPE, LINE and ADJUST open from the Tools menu.
  Header (v0.9.1): New upload, Tools, Dark UI, Info (opens the page's own info window; the
  classic interface is reached from the dark one).
-->
<template>
  <header class="pm-top">
    <img src="/assets/logo.png" alt="PeekMarket logo" class="pm-logo" />
    <span class="pm-name">PeekMarket</span>
    <span class="pm-sub">Free · no account</span>
    <span class="pm-actions">
      <button type="button" class="pm-btn" @click="upload">New upload</button>
      <span ref="tools" class="pm-tools">
        <button type="button" :class="['pm-btn pm-btn--ghost', { 'is-open': toolsOpen || toolActive }]" aria-haspopup="menu" :aria-expanded="toolsOpen" @click="toolsOpen = !toolsOpen">Tools ▾</button>
        <span v-if="toolsOpen" class="pm-menu" role="menu">
          <button v-for="t in toolItems" :key="t.mode" type="button" role="menuitem" :class="['pm-menu-item', { 'is-active': current === t.mode }]" @click="openTool(t.mode)">
            <span class="pm-menu-glyph" aria-hidden="true">{{ t.glyph }}</span>
            <span class="pm-text">
              <span class="pm-menu-name">{{ t.label }}</span>
              <span class="pm-menu-desc">{{ t.desc }}</span>
            </span>
          </button>
        </span>
      </span>
      <button type="button" class="pm-btn pm-btn--ghost pm-btn--classic" title="Dark interface with floating tools" @click="$emit('float')">Dark UI</button>
      <button type="button" class="pm-btn pm-btn--ghost" title="About this mode" @click="openInfo">Info</button>
    </span>
  </header>

  <nav ref="pipe" class="pm-pipe" aria-label="Pipeline">
    <button type="button" :class="['pm-card', { 'is-active': current === 'adjust' }]" :aria-current="current === 'adjust' ? 'step' : null" :title="current === 'adjust' ? 'Upload a new image' : 'Upload a new image (adjust it from the Tools menu)'" @click="upload">
      <span class="pm-thumb" :style="sourceThumb ? { backgroundImage: `url(${sourceThumb})` } : null"></span>
      <span class="pm-text">
        <span class="pm-kicker">00 · SOURCE{{ current === "adjust" ? " — ADJUSTING" : "" }}</span>
        <span class="pm-title">{{ chain.originalName || (chain.originalRev ? "upload" : "start image") }}</span>
        <span class="pm-meta">{{ sourceMeta }}</span>
      </span>
    </button>

    <span class="pm-arrow" aria-hidden="true"><svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="#111" stroke-width="2"><path d="M0 7h22M17 1l6 6-6 6" /></svg></span>

    <div class="pm-pair">
      <button v-for="c in prepCards" :key="c.mode" type="button" :class="['pm-card pm-card--half', c.cls]" :aria-current="c.active ? 'step' : null" @click="go(c)">
        <span :class="['pm-thumb pm-thumb--sm', c.thumbCls]" :style="c.thumbStyle">{{ c.glyph }}</span>
        <span class="pm-text">
          <span class="pm-kicker">01 · {{ c.label }}{{ c.active && c.tool ? " — EDITING" : "" }}</span>
          <span class="pm-meta">{{ c.status }}</span>
        </span>
      </button>
    </div>

    <template v-for="c in laterCards" :key="c.mode">
      <span class="pm-arrow" aria-hidden="true"><svg width="26" height="14" viewBox="0 0 26 14" fill="none" :stroke="c.inChain || c.active ? '#111' : '#999'" stroke-width="2" :stroke-dasharray="c.inChain || c.active ? null : '3 3'"><path d="M0 7h22M17 1l6 6-6 6" /></svg></span>
      <button type="button" :class="['pm-card', c.cls]" :aria-current="c.active ? 'step' : null" @click="go(c)">
        <span :class="['pm-thumb', c.thumbCls]" :style="c.thumbStyle">{{ c.glyph }}</span>
        <span class="pm-text">
          <span class="pm-kicker">{{ c.num }} · {{ c.label }}{{ c.active ? " — EDITING" : "" }}</span>
          <span class="pm-title">{{ c.title }}</span>
          <span class="pm-meta">{{ c.status }}</span>
        </span>
      </button>
    </template>
  </nav>
</template>

<script>
import { MODE_LABELS, MODE_PATHS, chainState } from "src/utils/workspace";

const GLYPHS = { blackwhite: "◐", color: "●", ascii: "A#", draw: "✎", motion: "▶", type: "T", line: "╱", adjust: "◑" };
const SHORT = { blackwhite: "B|W", color: "COLOR", ascii: "ASCII", draw: "DRAW", motion: "MOTION", type: "TYPE", line: "LINE", adjust: "ADJUST" };
const TOOL_SOURCES = ["type", "line"];
const TOOL_ITEMS = [
  { mode: "type", label: "TYPE", glyph: "T", desc: "Big lettering from your text" },
  { mode: "line", label: "LINE", glyph: "╱", desc: "Line art from the edges of the upload" },
  { mode: "adjust", label: "ADJUST", glyph: "◑", desc: "Tone, colour and crop of the upload" },
];
const NARROW = "(max-width: 860px)"; // same breakpoint as the phone rules here and in src/css/pipeline-shell.css
const USER_INPUT = ["pointerdown", "touchstart", "wheel", "keydown"];

export default {
  name: "PipelineBar",
  emits: ["float"],
  data() {
    return { toolsOpen: false, toolItems: TOOL_ITEMS };
  },
  computed: {
    chain() {
      return chainState;
    },
    current() {
      const path = this.$route.path;
      return Object.keys(MODE_PATHS).find((m) => MODE_PATHS[m] === path) || "blackwhite";
    },
    toolActive() {
      return TOOL_ITEMS.some((t) => t.mode === this.current);
    },
    sourceMeta() {
      if (!chainState.originalSize) return "click to upload";
      return chainState.originalAdjusted ? `adjusted · ${chainState.originalSize}` : chainState.originalSize;
    },
    /** TYPE or LINE when it is the source of the chain (or on screen); it takes the 01 slot. */
    toolSource() {
      if (TOOL_SOURCES.includes(this.current)) return this.current;
      const first = chainState.steps[0] && chainState.steps[0].mode;
      return TOOL_SOURCES.includes(first) ? first : "";
    },
    sourceThumb() {
      return chainState.originalThumb || "/start.jpg";
    },
    prepCards() {
      if (!this.toolSource) return ["blackwhite", "color"].map((mode) => this.card(mode));
      // the tool, and one way back to the image modes
      return [
        { ...this.card(this.toolSource), tool: true },
        { mode: "blackwhite", label: "B|W · COLOR", status: "back to the image modes", glyph: "◐", cls: { "is-next": true }, thumbCls: { "is-icon": true }, thumbStyle: null },
      ];
    },
    laterCards() {
      return [
        { ...this.card("ascii"), num: "02", title: "Text art" },
        { ...this.card("draw"), num: "03", title: "Edit by hand" },
        { ...this.card("motion"), num: "04", title: "Animate" },
      ];
    },
  },
  watch: {
    current() {
      this.toolsOpen = false;
      this.toTop();
      this.$nextTick(this.revealActive);
    },
  },
  mounted() {
    this.revealActive();
    this.onOutside = (e) => {
      if (this.toolsOpen && this.$refs.tools && !this.$refs.tools.contains(e.target)) this.toolsOpen = false;
    };
    this.onEscape = (e) => {
      if (e.key === "Escape") this.toolsOpen = false;
    };
    document.addEventListener("pointerdown", this.onOutside, true);
    document.addEventListener("keydown", this.onEscape);
  },
  beforeUnmount() {
    document.removeEventListener("pointerdown", this.onOutside, true);
    document.removeEventListener("keydown", this.onEscape);
  },
  methods: {
    toTop() {
      // phone: the whole page scrolls, so a new mode would open at the previous mode's scroll position
      if (!window.matchMedia(NARROW).matches) return;
      window.scrollTo(0, 0);
      // A mode page shown for the first time opens and closes each of its dropdowns once (CustomDropdown,
      // recovered as is); closing focuses the dropdown and the browser scrolls down to it. Undo that for a
      // moment after the change, unless the user has started scrolling, touching or typing.
      // (A scroll listener acts before the next paint; the interval is a fallback for browsers that
      // deliver no scroll event for it.)
      const hold = () => {
        if (window.scrollY) window.scrollTo(0, 0);
      };
      const stop = () => {
        clearTimeout(timer);
        clearInterval(poll);
        window.removeEventListener("scroll", hold);
        USER_INPUT.forEach((t) => window.removeEventListener(t, stop, true));
      };
      const timer = setTimeout(stop, 1500);
      const poll = setInterval(hold, 50);
      window.addEventListener("scroll", hold, { passive: true });
      USER_INPUT.forEach((t) => window.addEventListener(t, stop, { capture: true, passive: true }));
    },
    revealActive() {
      // phone: the cards scroll sideways; keep the step being edited in view (horizontal scroll only)
      const pipe = this.$refs.pipe;
      const card = pipe && pipe.querySelector(".is-active");
      if (!card || pipe.scrollWidth <= pipe.clientWidth) return;
      const left = card.getBoundingClientRect().left - pipe.getBoundingClientRect().left + pipe.scrollLeft;
      pipe.scrollLeft = Math.max(0, left - (pipe.clientWidth - card.offsetWidth) / 2);
    },
    card(mode) {
      const steps = chainState.steps.map((s) => s.mode);
      const active = this.current === mode;
      const inChain = steps.includes(mode);
      const thumb = chainState.thumbs[mode];
      const prev = steps.filter((m) => m !== mode).slice(-1)[0];
      let status;
      const source = mode === "blackwhite" || mode === "color" || mode === "line";
      if (active) status = mode === "type" ? "editing your text" : source ? "editing the upload" : prev ? `editing · from ${SHORT[prev]}` : "editing the upload";
      else if (inChain) status = "done · click to edit";
      else if (mode === "type") status = "starts from text";
      else if (source) status = "uses the upload";
      else if (mode === "draw") status = `optional · edit the ${SHORT[steps[steps.length - 1]] || "upload"} result`;
      else status = `takes the ${SHORT[steps[steps.length - 1]] || "upload"} result`;
      return {
        mode,
        label: MODE_LABELS[mode],
        active,
        inChain,
        status,
        glyph: active || !thumb ? GLYPHS[mode] : "",
        cls: { "is-active": active, "is-done": inChain && !active, "is-next": !inChain && !active },
        thumbCls: { "is-icon": active || !thumb, "is-dark": active },
        thumbStyle: !active && thumb ? { backgroundImage: `url(${thumb})` } : null,
      };
    },
    go(c) {
      const path = MODE_PATHS[c.mode];
      if (this.$route.path !== path) this.$router.push(path);
    },
    openTool(mode) {
      this.toolsOpen = false;
      this.go({ mode });
    },
    upload() {
      // every mode page has its own hidden file input; use the one of the page on screen
      const input = document.querySelector(".pm-view input[type=file]");
      if (input) input.click();
    },
    openInfo() {
      // the page's own INFO button (.pm-own-info, hidden in this interface) opens its info window
      const button = document.querySelector(".pm-view .pm-own-info .wide-block");
      if (button) button.click();
    },
  },
};
</script>

<style scoped>
.pm-top {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 32px 10px;
  flex-wrap: wrap;
}
.pm-logo {
  width: 40px;
  height: 40px;
  object-fit: contain;
}
.pm-name {
  font-weight: 700;
  font-size: 19px;
}
.pm-sub {
  font-size: 13px;
  color: #555;
}
.pm-actions {
  margin-left: auto;
  display: flex;
  gap: 10px;
}
.pm-btn {
  height: 42px;
  padding: 0 18px;
  border: 2px solid #111;
  border-radius: 12px;
  background: #111;
  color: #fff;
  font: 600 15px "Space Grotesk", sans-serif;
  cursor: pointer;
}
.pm-btn--ghost {
  background: #fff;
  color: #111;
}
.pm-btn--ghost.is-open {
  box-shadow: 0 0 0 3px #00cecb;
}
.pm-tools {
  position: relative;
}
.pm-menu {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  z-index: 50;
  width: 300px;
  padding: 6px;
  background: #fff;
  border: 2px solid #111;
  border-radius: 14px;
  box-shadow: 0 8px 0 0 rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.pm-menu-item {
  appearance: none;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  border: 2px solid transparent;
  border-radius: 10px;
  background: #fff;
  color: #111;
  text-align: left;
  cursor: pointer;
  font-family: "Space Grotesk", sans-serif;
}
.pm-menu-item:hover,
.pm-menu-item:focus-visible {
  border-color: #111;
}
.pm-menu-item.is-active {
  background: #e6fbfa;
  border-color: #111;
}
.pm-menu-glyph {
  width: 36px;
  height: 36px;
  flex: none;
  border: 2px solid #111;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  font: 700 16px "JetBrains Mono", ui-monospace, Consolas, monospace;
}
.pm-menu-name {
  font-weight: 700;
  font-size: 15px;
}
.pm-menu-desc {
  font-size: 12px;
  color: #555;
}
.pm-pipe {
  display: flex;
  align-items: stretch;
  padding: 6px 32px 18px;
  flex-wrap: wrap;
  row-gap: 12px;
}
.pm-card {
  appearance: none;
  flex: 1 1 180px;
  min-width: 0;
  text-align: left;
  color: #111;
  background: #fff;
  border: 2px solid #111;
  border-radius: 16px;
  padding: 12px;
  display: flex;
  gap: 12px;
  align-items: center;
  cursor: pointer;
  font-family: "Space Grotesk", sans-serif;
  transition: transform 0.12s ease;
}
.pm-card:hover {
  transform: translateY(-1px);
}
.pm-card.is-active {
  border: 3px solid #00cecb;
  box-shadow: 0 0 0 3px #111;
  flex-grow: 1.3;
}
.pm-card.is-next {
  background: transparent;
  border-style: dashed;
  border-color: #888;
  color: #444;
}
.pm-pair {
  flex: 1 1 200px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}
.pm-card--half {
  flex: 1 1 auto;
  padding: 6px 10px;
  border-radius: 12px;
}
.pm-thumb {
  width: 56px;
  height: 56px;
  flex: none;
  border-radius: 10px;
  border: 2px solid #111;
  box-sizing: border-box;
  background: #fff center / cover no-repeat;
  display: flex;
  align-items: center;
  justify-content: center;
  font: 700 18px "JetBrains Mono", ui-monospace, Consolas, monospace;
}
.pm-thumb--sm {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  font-size: 14px;
}
.pm-thumb.is-icon {
  background: #fff;
}
.pm-card.is-next .pm-thumb {
  border-style: dashed;
  border-color: #888;
}
.pm-thumb.is-dark {
  background: #111;
  color: #00cecb;
  border-color: #111;
}
.pm-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.pm-kicker {
  font-size: 12px;
  font-weight: 700;
  color: #555;
  white-space: nowrap;
}
.pm-card.is-active .pm-kicker {
  color: #00807e;
}
.pm-title {
  font-weight: 700;
  font-size: 17px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pm-meta {
  font-size: 12px;
  color: #555;
  font-family: "JetBrains Mono", ui-monospace, Consolas, monospace;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pm-arrow {
  width: 40px;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
}
/* phone and narrow tablet: compact header, one row of cards that scrolls sideways */
/* narrow phones: the logo stands for the name so the three header buttons fit */
@media (max-width: 420px) {
  .pm-name {
    display: none;
  }
}
@media (max-width: 860px) {
  .pm-top {
    padding: 10px 12px 6px;
    gap: 8px;
    flex-wrap: nowrap;
  }
  .pm-logo {
    width: 30px;
    height: 30px;
  }
  .pm-name {
    font-size: 16px;
  }
  .pm-sub {
    display: none;
  }
  .pm-menu {
    position: fixed;
    left: 12px;
    right: 12px;
    top: 54px;
    width: auto;
  }
  .pm-actions {
    gap: 6px;
  }
  .pm-btn {
    height: 34px;
    padding: 0 10px;
    border-radius: 10px;
    font-size: 13px;
    white-space: nowrap;
  }
  .pm-pipe {
    flex-wrap: nowrap;
    overflow-x: auto;
    scroll-snap-type: x proximity;
    scrollbar-width: none;
    padding: 6px 12px 12px;
  }
  .pm-pipe::-webkit-scrollbar {
    display: none;
  }
  .pm-card {
    flex: 0 0 196px;
    padding: 8px 10px;
    gap: 10px;
    border-radius: 14px;
    scroll-snap-align: center;
  }
  .pm-card.is-active {
    flex: 0 0 214px;
  }
  .pm-card:hover {
    transform: none;
  }
  .pm-pair {
    flex: 0 0 170px;
    gap: 6px;
    scroll-snap-align: center;
  }
  .pm-card--half {
    flex: 1 1 auto;
    padding: 4px 8px;
  }
  .pm-card--half.is-active {
    flex: 1 1 auto;
  }
  .pm-thumb {
    width: 42px;
    height: 42px;
    font-size: 15px;
  }
  .pm-thumb--sm {
    width: 26px;
    height: 26px;
    font-size: 12px;
  }
  .pm-title {
    font-size: 15px;
  }
  .pm-kicker,
  .pm-meta {
    font-size: 11px;
  }
  .pm-arrow {
    width: 24px;
  }
  .pm-arrow svg {
    width: 16px;
  }
}
</style>
