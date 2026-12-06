<!--
  Recovered from assets/AlterLayout.536fa1a1.js (scope data-v-22b95ded).
  Template decompiled from the compiled render function; see RECOVERY.md.
-->
<template>
  <q-layout>
    <q-page-container>
      <!-- PeekMarket: "Pipeline" interface around the pages; "Classic UI" switches it off (kept in localStorage) -->
      <div :class="{ 'pm-shell': ui === 'pipeline' }">
        <PipelineBar v-if="ui === 'pipeline'" @classic="setUi('classic')" />
        <div class="pm-view">
          <!-- PeekMarket: modes stay alive between visits so their work is kept (src/utils/workspace.js) -->
          <router-view v-slot="{ Component }">
            <keep-alive>
              <component :is="Component" />
            </keep-alive>
          </router-view>
        </div>
      </div>
      <button v-if="ui === 'classic'" type="button" class="pm-classic-toggle" @click="setUi('pipeline')">Pipeline UI</button>
    </q-page-container>
  </q-layout>
</template>

<script>
import { mapState, mapActions } from "vuex";
import { signInWithPopup, auth, provider } from "src/firebase";
import PipelineBar from "components/PipelineBar.vue";
import "src/css/pipeline-shell.css";

const UI_KEY = "peekmarket.ui";

export default {
  name: "MainLayout",
  components: { PipelineBar },
  provide() {
    // read by the settings-card pieces (PmStepHead, PmSection, PmContinue, ChainSource)
    return { pmUi: () => this.ui };
  },
  data() {
    // PeekMarket: interface shell, "pipeline" (default) or "classic"
    return { ui: localStorage.getItem(UI_KEY) === "classic" ? "classic" : "pipeline" };
  },
  computed: {
    ...mapState({
      user: (e) => e.user,
    }),
  },
  methods: {
    setUi(ui) {
      this.ui = ui;
      localStorage.setItem(UI_KEY, ui);
      // pages size their canvases from their container: let them measure the new layout
      this.$nextTick(() => window.dispatchEvent(new Event("resize")));
    },
    ...mapActions({
      fetchUser: "fetchUser",
      decreaseCredits: "decreaseCredits",
      clearUser: "clearUser",
      applyCreditCode: "applyCreditCode",
    }),
    openLoginModal() {
      this.loginModalVisible = true;
    },
    openCreditModal() {
      this.creditModalVisible = true;
    },
    async loginWithGoogle() {
      try {
        const d = (await signInWithPopup(auth, provider)).user;
        (await this.fetchUser(d.uid), (this.loginModalVisible = false));
      } catch (error) {
        (console.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0432\u0445\u043E\u0434\u0430:", error),
          alert("Login failed. Please try again."));
      }
    },
    async logout() {
      try {
        (await auth.signOut(), this.clearUser());
      } catch (error) {
        (console.error("Logout error:", error), alert("Logout failed. Please try again."));
      }
    },
    async applyCode() {
      try {
        const e = await this.$store.dispatch("applyCreditCode", this.creditCode);
        (this.$q.notify({
          color: "grey-8",
          message: "Credits added successfully! " + e,
        }),
          (this.creditModalVisible = false));
      } catch (error) {
        this.$q.notify({
          type: "negative",
          message: error.message,
        });
      }
    },
    buyCredits() {},
  },
  created() {
    auth.onAuthStateChanged((e) => {
      e && this.fetchUser(e.uid);
    });
  },
};
</script>

<style scoped>
.q-toolbar {
  font-family:
    Space Grotesk,
    sans-serif !important;
}
.q-layout {
  min-height: Calc(100vh - 50px);
}
.q-header {
  background-color: #24292e;
  color: #fff;
}
.q-page-container {
  margin-bottom: -50px;
}
.coins {
  color: #b8860b;
  font-weight: 600;
}
.q-toolbar {
  background-color: #000;
}
.q-dialog {
  width: 300px;
}
.q-btn {
  min-height: 10px;
}
.creditmodal .q-card {
  background-color: #000;
  color: #fff;
  min-width: 400px;
  border-radius: 10px;
}
.custom-input .q-field__control,
.custom-input .q-field__label {
  color: #fff;
}
.custom-input .q-field__control--focused .q-field__control-container {
  border-color: #fff !important;
}
.custom-input {
  background-color: #000;
  color: #fff;
  border: 3px solid #616161;
  padding: 8px 12px;
  font-size: 16px;
  border-radius: 10px;
  outline: none;
  width: 100%;
}
.custom-input::placeholder {
  color: #d3d3d3;
}
.custom-input:focus {
  border-color: #fff;
}
.buymore {
  display: flex;
  justify-content: center;
  width: 100%;
  font-weight: 600;
  font-size: 24px;
  color: #000;
  background-color: #fff;
  border-radius: 10px;
}
</style>
