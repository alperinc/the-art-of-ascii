// Quasar axios boot file (recovered from assets/index.e82a8b9d.js).
// The base URL now comes from src/config.js: "/server" = local mock API (server/api.mjs).
import { boot } from "quasar/wrappers";
import axios from "axios";
import { API_BASE } from "src/config";

const api = axios.create({ baseURL: API_BASE });

export default boot(({ app }) => {
  app.config.globalProperties.$axios = axios;
  app.config.globalProperties.$api = api;
});

export { api };
