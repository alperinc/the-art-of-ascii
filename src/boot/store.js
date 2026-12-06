// Recovered from assets/store.c82db518.js
import { boot } from "quasar/wrappers";
import store from "../store";

export default boot(({ app }) => {
  const vuexStore = store();
  app.use(vuexStore);
});
