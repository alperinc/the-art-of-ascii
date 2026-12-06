<template>
  <router-view />
</template>

<script>
// Recovered from assets/index.e82a8b9d.js
import { defineComponent, onMounted } from "vue";
import { useStore } from "vuex";

export default defineComponent({
  name: "App",
  setup() {
    const store = useStore();
    onMounted(async () => {
      try {
        await store.dispatch("fetchPricingConfig");
      } catch (error) {
        console.error("Failed to load pricing config:", error);
      }
    });
    return {};
  },
});
</script>
