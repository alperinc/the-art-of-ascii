// Character sets for the ASCII tool.
//
// Order does not matter for "tone" sets: glyph densities are measured from the actual font
// (see glyphAtlas.js), so any string works as a palette. "binary" sets are sub-cell mosaics:
// each glyph encodes an sx × sy grid of on/off dots, indexed by bit (row-major, top-left = bit 0).

const QUADRANTS = [" ", "▘", "▝", "▀", "▖", "▌", "▞", "▛", "▗", "▚", "▐", "▜", "▄", "▙", "▟", "█"];
const HALF_BLOCKS = [" ", "▀", "▄", "█"];

// Braille: 2 × 4 dots. Unicode dot bits for (col,row): left 1,2,3,7 / right 4,5,6,8.
const BRAILLE_DOT_BITS = [0x01, 0x08, 0x02, 0x10, 0x04, 0x20, 0x40, 0x80]; // row-major (c0,c1) per row
const BRAILLE = Array.from({ length: 256 }, (_, mask) => {
  let code = 0;
  for (let bit = 0; bit < 8; bit++) if (mask & (1 << bit)) code |= BRAILLE_DOT_BITS[bit];
  return String.fromCharCode(0x2800 + code);
});

const PRINTABLE_ASCII = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("");

export const STYLES = {
  "ascii-tone": { label: "ASCII · tone", kind: "tone", chars: " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$" },
  "ascii-shape": { label: "ASCII · shape", kind: "shape", chars: PRINTABLE_ASCII },
  "simple-tone": { label: "Simple", kind: "tone", chars: " .:-=+*#%@" },
  "blocks-tone": { label: "Shade blocks", kind: "tone", chars: " ░▒▓█" },
  quadrants: { label: "Quadrants", kind: "binary", sx: 2, sy: 2, glyphs: QUADRANTS },
  "half-blocks": { label: "Half blocks", kind: "binary", sx: 1, sy: 2, glyphs: HALF_BLOCKS },
  braille: { label: "Braille", kind: "binary", sx: 2, sy: 4, glyphs: BRAILLE },
  "custom-tone": { label: "Custom · tone", kind: "tone", custom: true },
  "custom-shape": { label: "Custom · shape", kind: "shape", custom: true },
};

export const DEFAULT_CUSTOM_CHARS = " ./\\|_-=+#";

// Sub-cell sampling grid used for shape matching (columns × rows inside one character cell).
export const SHAPE_GRID = { sx: 3, sy: 4 };

/** Unique characters of a string, keeping order (handles astral code points). */
export function uniqueChars(str) {
  return [...new Set(Array.from(str || ""))];
}
