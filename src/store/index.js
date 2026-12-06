// Recovered from assets/index.e82a8b9d.js (Vuex 4 store). Logic is unchanged;
// identifier names were restored by recovery/tools (see RECOVERY.md).
import { createStore } from "vuex";
import { api } from "boot/axios";
import { FREE_MODE } from "src/config";

// PeekMarket free mode: a guest that may do everything (unlimited credits, batch access).
const freeUser = () => ({ id: 0, uid: "guest", name: "Guest", email: "", credits: Infinity, batch: 1, pngs: 0, feedback: 0, await: 0 });

const store = createStore({
  state: {
    user: FREE_MODE ? freeUser() : null,
    pricingConfig: null,
    batchBlackEnabled: null,
    batchColorEnabled: null,
    watermarkOpacity: null
  },
  mutations: {
    setUser(state, payload) {
      state.user = payload;
    },
    setPricingConfig(state, payload) {
      state.pricingConfig = payload;
    },
    updateCredits(state, payload, silent = false) {
      state.user && (state.user.credits = Number(state.user.credits) + Number(payload));
    },
    refreshCredits(state, payload, silent = false) {
      state.user && (state.user.credits = Number(payload));
    },
    clearUser(state) {
      state.user = null;
    },
    incrementPngsCount(state) {
      state.user && (state.user.pngs = (state.user.pngs || 0) + 1);
    },
    incrementFeedbackCount(state, payload = 0) {
      state.user && (state.user.feedback = (state.user.feedback || 0) + 1, payload > 0 && (state.user.credits = Number(state.user.credits) + payload));
    },
    setBatchBlackEnabled(state, payload) {
      state.batchBlackEnabled = payload;
    },
    setBatchColorEnabled(state, payload) {
      state.batchColorEnabled = payload;
    },
    setWatermarkOpacity(state, payload) {
      state.watermarkOpacity = payload;
    }
  },
  getters: {
    pricingConfig: state => state.pricingConfig,
    isPricingLoaded: state => state.pricingConfig !== null,
    batchBlackEnabled: state => state.batchBlackEnabled,
    batchColorEnabled: state => state.batchColorEnabled,
    watermarkOpacity: state => state.watermarkOpacity,
    getDownloadPrice: state => (type, value = 0) => {
      if (!state.pricingConfig) return 0;
      const r = state.pricingConfig;
      return (type === "png" || type === "jpg") && value > r.sizeThreshold ? r.largeSizePrices[type] || 0 : r.downloadPrices[type] || 0;
    },
    getBatchPrice: state => type => state.pricingConfig && state.pricingConfig.batchPrices[type] || 0,
    getMonochromeBatchPrice: state => type => state.pricingConfig && state.pricingConfig.monochromeBatchPrices[type] || 0,
    calculatePaymentPlan: state => (type, value) => {
      if (!state.pricingConfig) return {
        totalCost: 0,
        paymentPlan: Array(value).fill(0),
        appliedDiscounts: [],
        totalDiscountUsed: 0
      };
      const r = state.pricingConfig.batchPrices[type] || 0,
        s = state.pricingConfig.batchDiscounts[type] || [];
      if (r === 0) return {
        totalCost: 0,
        paymentPlan: Array(value).fill(0),
        appliedDiscounts: [],
        totalDiscountUsed: 0
      };
      const o = s.filter(d => value >= d.files).sort((d, g) => d.files - g.files);
      if (o.length === 0) return {
        totalCost: value * r,
        paymentPlan: Array(value).fill(r),
        appliedDiscounts: [],
        totalDiscountUsed: 0
      };
      const i = new Array(value).fill(r),
        a = [];
      let l = 0,
        u = 0,
        c = 0;
      for (const d of o) {
        const g = d.files,
          m = d.discount,
          y = m - c;
        if (y <= 0) continue;
        const b = Math.floor(y / r),
          O = y % r,
          _ = g,
          E = u;
        for (let x = 0; x < b && _ - 1 - x >= E; x++) i[_ - 1 - x] = 0;
        if (O > 0) {
          const x = _ - 1 - b;
          x >= E && (i[x] = r - O);
        }
        a.push({
          fileNumber: g,
          discount: m,
          additionalDiscount: y,
          reason: `Discount for ${g}+ files: ${m} credits total (${y} additional)`
        }), l += y, c = m, u = g;
      }
      return {
        totalCost: i.reduce((d, g) => d + g, 0),
        paymentPlan: i,
        appliedDiscounts: a,
        totalDiscountUsed: l
      };
    },
    calculateMonochromePaymentPlan: state => (type, value) => {
      if (!state.pricingConfig) return {
        totalCost: 0,
        paymentPlan: Array(value).fill(0),
        appliedDiscounts: [],
        totalDiscountUsed: 0
      };
      const r = state.pricingConfig.monochromeBatchPrices[type] || 0,
        s = state.pricingConfig.monochromeBatchDiscounts[type] || [];
      if (r === 0) return {
        totalCost: 0,
        paymentPlan: Array(value).fill(0),
        appliedDiscounts: [],
        totalDiscountUsed: 0
      };
      const o = s.filter(d => value >= d.files).sort((d, g) => d.files - g.files);
      if (o.length === 0) return {
        totalCost: value * r,
        paymentPlan: Array(value).fill(r),
        appliedDiscounts: [],
        totalDiscountUsed: 0
      };
      const i = new Array(value).fill(r),
        a = [];
      let l = 0,
        u = 0,
        c = 0;
      for (const d of o) {
        const g = d.files,
          m = d.discount,
          y = m - c;
        if (y <= 0) continue;
        const b = Math.floor(y / r),
          O = y % r,
          _ = g,
          E = u;
        for (let x = 0; x < b && _ - 1 - x >= E; x++) i[_ - 1 - x] = 0;
        if (O > 0) {
          const x = _ - 1 - b;
          x >= E && (i[x] = r - O);
        }
        a.push({
          fileNumber: g,
          discount: m,
          additionalDiscount: y,
          reason: `Monochrome discount for ${g}+ files: ${m} credits total (${y} additional)`
        }), l += y, c = m, u = g;
      }
      return {
        totalCost: i.reduce((d, g) => d + g, 0),
        paymentPlan: i,
        appliedDiscounts: a,
        totalDiscountUsed: l
      };
    }
  },
  actions: {
    async fetchPricingConfig({
      commit
    }) {
      try {
        const response = await api.post("/pricing.php", {
          action: "getPricing"
        });
        if (response.data && response.data.status === "success") return commit("setPricingConfig", response.data.config), response.data.config;
        throw new Error(response.data.message || "Failed to fetch pricing config");
      } catch (error) {
        throw console.error("Error fetching pricing config:", error), error;
      }
    },
    async fetchUser({
      commit
    }, {
      uid,
      name,
      email
    }) {
      if (FREE_MODE) return commit("setUser", freeUser()), freeUser();
      if (!uid) return;
      try {
        const response = await api.post("/getusers.php", {
          uid: uid
        });
        if (response.data && response.data.status === "success") return commit("setUser", response.data.user), response.data.user;
        {
          const response2 = await api.post("/users.php", {
            uid: uid,
            name: name,
            email: email,
            action: "createUser"
          });
          if (response2.data && response2.data.status === "success") {
            const response3 = await api.post("/getusers.php", {
              uid: uid
            });
            if (response3.data && response3.data.status === "success") return commit("setUser", response3.data.user), response3.data.user;
            throw new Error("Failed to fetch newly created user");
          } else throw new Error(response2.data.message || "Failed to create new user");
        }
      } catch (error) {
        throw console.error("Fetch or create user error:", error), error;
      }
    },
    async refreshCredits({
      commit,
      state
    }) {
      if (FREE_MODE) return;
      if (!state.user || !state.user.uid) throw new Error("User is not authenticated.");
      try {
        const response = await api.post("/getusers.php", {
          uid: state.user.uid
        });
        if (response.data && response.data.status === "success") commit("refreshCredits", response.data.user.credits);else throw new Error(response.data.message || "Failed to refresh credits");
      } catch (error) {
        throw console.error("Error refreshing credits:", error), error;
      }
    },
    async refreshUser({
      commit,
      state
    }) {
      if (FREE_MODE) return;
      if (!state.user || !state.user.uid) throw new Error("User is not authenticated.");
      try {
        const response = await api.post("/getusers.php", {
          uid: state.user.uid
        });
        if (response.data && response.data.status === "success") commit("setUser", response.data.user);else throw new Error(response.data.message || "Failed to refresh user");
      } catch (error) {
        throw console.error("Error refreshing user:", error), error;
      }
    },
    decreaseCredits({
      commit,
      state
    }, {
      uid,
      awaitTime
    }) {
      if (FREE_MODE) return new Promise(o => setTimeout(o, awaitTime));
      return api.post("/users.php", {
        uid: uid,
        action: "decreaseCredits"
      }).then(s => {
        if (s.data.status === "error") throw new Error(s.data.message);
        return commit("updateCredits", -1), new Promise(o => setTimeout(o, awaitTime));
      });
    },
    clearUser({
      commit
    }) {
      if (FREE_MODE) return;
      commit("clearUser");
    },
    incrementPngs({
      commit
    }, {
      uid
    }) {
      if (FREE_MODE) return Promise.resolve();
      return api.post("/users.php", {
        uid: uid,
        action: "incrementPngs"
      }).then(n => {
        if (n.data.status === "error") throw new Error(n.data.message);
        commit("incrementPngsCount");
      });
    },
    incrementFeedback({
      commit
    }, {
      uid
    }) {
      if (FREE_MODE) return Promise.resolve({ status: "success", firstFeedback: false, creditsAdded: 0 });
      return api.post("/users.php", {
        uid: uid,
        action: "incrementFeedback"
      }).then(n => {
        if (n.data.status === "error") throw new Error(n.data.message);
        const r = n.data.firstFeedback ? n.data.creditsAdded : 0;
        return commit("incrementFeedbackCount", r), n.data;
      });
    },
    applyCreditCode({
      commit,
      state
    }, payload) {
      if (!state.user || !state.user.id) throw new Error("User ID is not available.");
      return api.post("/users.php", {
        id: state.user.id,
        code: payload,
        action: "activateCode"
      }).then(r => {
        if (r.data.status === "error") throw new Error(r.data.message);
        return commit("updateCredits", r.data.credits), r.data.credits;
      });
    },
    async getSetting({
      commit,
      state
    }, payload) {
      try {
        const response = await api.post("/users.php", {
          action: "getSetting",
          settingName: payload
        });
        if (response.data && response.data.status === "success") return response.data.value;
        throw new Error(response.data.message || "Failed to get setting");
      } catch (error) {
        throw console.error("Error getting setting:", error), error;
      }
    },
    async updateUserBatch({
      commit,
      state
    }, {
      uid,
      batchValue
    }) {
      try {
        const response = await api.post("/users.php", {
          action: "updateUserBatch",
          uid: uid,
          batch: batchValue
        });
        if (response.data && response.data.status === "success") return state.user && state.user.uid === uid && (state.user.batch = batchValue), response.data.message;
        throw new Error(response.data.message || "Failed to update user batch");
      } catch (error) {
        throw console.error("Error updating user batch:", error), error;
      }
    },
    async fetchBatchSettings({
      commit,
      dispatch
    }) {
      try {
        const n = await dispatch("getSetting", "batch_black"),
          r = await dispatch("getSetting", "batch_color"),
          s = await dispatch("getSetting", "watermark_opacity");
        commit("setBatchBlackEnabled", n === "1" || n === 1), commit("setBatchColorEnabled", r === "1" || r === 1);
        const o = Number(s) / 10 * 0.5;
        commit("setWatermarkOpacity", o);
      } catch (error) {
        console.error("Error fetching batch settings:", error);
      }
    }
  }
});

// The deployed build exports a plain function (no quasar/wrappers store() call):
// Rollup dropped the {} argument Quasar passes to it, which only happens for a plain function.
export default function () {
  return store;
}
