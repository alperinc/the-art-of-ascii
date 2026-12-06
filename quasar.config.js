/* eslint-env node */
// Quasar CLI (@quasar/app-vite 1.x) configuration.
// Base values were derived from the deployed bundle: boot files (axios, store),
// Notify plugin, Roboto + Material Icons from @quasar/extras, hash router mode.
const fs = require("fs");
const path = require("path");
const { configure } = require("quasar/wrappers");

// --- PeekMarket: environment (.env is optional, see .env.example) ---------------------------
const envFile = path.join(__dirname, ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, "$2");
  }
}
const AUTH_MODE = process.env.AUTH_MODE || "local";
// Free mode (default): no account, no credits, no watermark; FREE_MODE=false restores the original sign-in and credit system.
const FREE_MODE = process.env.FREE_MODE !== "false";
const API_BASE = process.env.API_BASE || "/server";
// The local mock API (server/api.mjs) is mounted on the dev server when API_BASE is a local path.
const useMockApi = API_BASE.startsWith("/");

module.exports = configure(function (/* ctx */) {
  return {
    boot: ["axios", "store"],

    css: ["app.scss"],

    extras: ["roboto-font", "material-icons"],

    build: {
      target: {
        browser: ["es2019", "edge88", "firefox78", "chrome87", "safari13.1"],
        node: "node16",
      },
      // The build output matches vueRouterMode "history" (no reload() in the boot redirect);
      // the router itself still uses createWebHashHistory("/") (see src/router/index.js).
      vueRouterMode: "history",

      env: {
        API_BASE,
        AUTH_MODE,
        FREE_MODE: String(FREE_MODE),
        FEEDBACK_URL: process.env.FEEDBACK_URL || "/server/feedback.php",
        FEEDBACK_TOKEN: process.env.FEEDBACK_TOKEN || "",
        SHOP_URL: process.env.SHOP_URL || "",
      },

      alias: {
        "#auth": path.join(__dirname, "src/auth", FREE_MODE ? "free-auth.js" : AUTH_MODE === "firebase" ? "firebase-auth.js" : "local-auth.js"),
      },

      extendViteConf(viteConf) {
        if (!useMockApi) return;
        viteConf.plugins.push({
          name: "peekmarket-mock-api",
          async configureServer(server) {
            const { apiMiddleware } = await import("./server/api.mjs");
            server.middlewares.use(apiMiddleware());
          },
        });
      },
    },

    devServer: {
      port: 9000,
      open: false,
    },

    framework: {
      config: {},
      plugins: ["Notify"],
    },

    animations: [],
  };
});
