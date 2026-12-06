// Recovered from assets/MainPage2.8af4e195.js (module-level state shared by every ColorPicker).
import { ref } from "vue";

const recentColors = ref(JSON.parse(localStorage.getItem("recentColors")) || []);

export function useRecentColors() {
  return {
    recentColors,
    addRecentColor: (color) => {
      const updated = [color, ...recentColors.value.filter((c) => c !== color)].slice(0, 20);
      recentColors.value = updated;
      localStorage.setItem("recentColors", JSON.stringify(recentColors.value));
    },
    addRecentColors: (colors) => {
      const updated = [...new Set([...colors, ...recentColors.value])].slice(0, 20);
      recentColors.value = updated;
      localStorage.setItem("recentColors", JSON.stringify(recentColors.value));
    },
  };
}
