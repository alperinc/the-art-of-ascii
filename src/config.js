// PeekMarket runtime configuration. Values are injected at build time by quasar.config.js
// (build.env) from environment variables / .env; see .env.example.
export const API_BASE = process.env.API_BASE || "/server";
export const FEEDBACK_URL = process.env.FEEDBACK_URL || "/server/feedback.php";
export const FEEDBACK_TOKEN = process.env.FEEDBACK_TOKEN || "";
export const AUTH_MODE = process.env.AUTH_MODE || "local";
// Used when the "project_page" setting cannot be loaded.
export const FALLBACK_SHOP_URL = process.env.SHOP_URL || "https://example.com/peekmarket";
// Free mode (default): everything is open to everyone, no sign-in, no credits, no watermark.
// Set FREE_MODE=false to bring back the recovered account and credit system.
export const FREE_MODE = process.env.FREE_MODE !== "false";
