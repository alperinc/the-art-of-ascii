// Colour themes shared by the ASCII and MOTION tools.

export const THEMES = {
  paper: { label: "Ink on paper", fg: "#000000", bg: "#ffffff" },
  ink: { label: "Paper on ink", fg: "#ffffff", bg: "#000000" },
  terminal: { label: "Terminal green", fg: "#33ff66", bg: "#0b0f0b" },
  amber: { label: "Amber", fg: "#ffb000", bg: "#120c00" },
  "color-dark": { label: "Full colour · dark", fg: "#ffffff", bg: "#000000", color: true },
  "color-light": { label: "Full colour · light", fg: "#000000", bg: "#ffffff", color: true },
};

export const THEME_OPTIONS = Object.entries(THEMES).map(([value, t]) => ({ label: t.label, value }));

/** Relative luminance below mid-grey. */
export function isDark(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) < 128;
}
