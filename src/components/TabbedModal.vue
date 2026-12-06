<!--
  Recovered from assets/dpiUtils.5d265010.js (scope data-v-6bc9565c).
  Template decompiled from the compiled render function; see RECOVERY.md.
-->
<template>
  <q-dialog v-model="innerModalVisible" class="modal-tabs" @click-outside="closeModal">
    <q-card class="modal-info modal">
      <q-card-section class="tab">
        <div class="row items-center justify-between">
          <q-tabs v-model="activeTab" class="text-h6">
            <q-tab v-for="i in tabs" :key="i.name" :name="i.name" :label="i.label" class="custom-tab" />
          </q-tabs>
          <q-btn icon="close" flat round dense @click="closeModal" aria-label="Close" class="close-btn" />
        </div>
      </q-card-section>
      <q-card-section class="tabs">
        <q-tab-panels v-model="activeTab" animated>
          <q-tab-panel v-for="i in tabs" :key="i.name" :name="i.name">
            <slot :name="i.name" />
          </q-tab-panel>
        </q-tab-panels>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script>
export default {
  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
    tabs: {
      type: Array,
      required: true,
    },
  },
  data() {
    return {
      innerModalVisible: this.modelValue,
      activeTab: this.tabs[0]?.name || "",
    };
  },
  watch: {
    innerModalVisible(e) {
      this.$emit("update:modelValue", e);
    },
    modelValue(e) {
      this.innerModalVisible = e;
    },
  },
  methods: {
    closeModal() {
      ((this.innerModalVisible = false), this.$emit("update:modelValue", false));
    },
  },
};
</script>

<style scoped>
.modal-tabs {
  max-width: 80vw;
  max-height: 80vh;
}
.modal .q-card {
  background-color: #000;
  color: #fff;
  min-width: 800px;
  border-radius: 10px;
  position: relative;
  height: 80vh;
}
.q-dialog {
  display: flex;
  justify-content: center;
  align-items: center;
}
.custom-tab {
  color: #fff !important;
}
.close-btn {
  color: #fff;
}
.q-tab-panels .q-tab-panel {
  color: #fff;
  background-color: #000;
  font-size: 24px;
  overflow-y: auto;
  max-height: calc(80vh - 120px);
  scrollbar-width: thin;
  scrollbar-color: #000 transparent;
}
.q-tab-panels .q-tab-panel::-webkit-scrollbar {
  width: 6px;
}
.q-tab-panels .q-tab-panel::-webkit-scrollbar-track {
  background: transparent;
}
.q-tab-panels .q-tab-panel::-webkit-scrollbar-thumb {
  background-color: #000;
  border-radius: 3px;
}
.q-tab-panels .q-tab-panel::-webkit-scrollbar-thumb:hover {
  background-color: #333;
}
.modal-info {
  background-color: #000;
  color: #fff;
}
.q-dialog .q-card {
  background-color: #000;
  max-height: 80vh;
  height: 80vh;
  width: 80vw;
}
.q-dialog__inner {
  align-items: center !important;
  justify-content: center !important;
  position: fixed !important;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}
.q-tab,
.q-tab-panels {
  color: #fff;
}
@media (min-width: 600px) {
  .q-dialog__inner--minimized > div {
    max-width: 80vw !important;
  }
}
.tab {
  position: fixed;
  top: 10vh;
  right: 10vw;
  width: 80vw;
  background-color: #000;
  z-index: 10;
}
.tabs {
  margin-top: 60px;
}
</style>
