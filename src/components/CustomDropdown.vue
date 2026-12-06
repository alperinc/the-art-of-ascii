<!--
  Recovered from assets/dpiUtils.5d265010.js (scope data-v-0d005a2f).
  Template decompiled from the compiled render function; see RECOVERY.md.
-->
<template>
  <div class="custom-dropdown-container">
    <q-select ref="selectRef" v-model="internalValue" :options="options" dense :menu-props="{ lazy: true, anchor: 'bottom left', self: 'top left', fit: true }" outlined :class="['custom-dropdown', { 'thin-border': thinBorder }]" hide-dropdown-icon popup-content-class="custom-dropdown-popup" option-label="label" option-value="value" emit-value map-options @popup-show="onPopupShow" @popup-hide="onPopupHide">
      <template #append>
        <img src="/assets/icons/down arrow.svg" alt="dropdown" :class="['dropdown-arrow', { rotated: isOpen }]" />
      </template>
      <template #option="i">
        <q-item v-bind="i.itemProps" class="dropdown-option" clickable @click="i.toggleOption(i.opt)" @mouseenter="$emit('option-hover', i.opt.value)" @mouseleave="$emit('option-leave')">
          <q-item-section>
            <q-item-label class="option-text">{{ i.opt.label.toUpperCase() }}</q-item-label>
          </q-item-section>
          <q-item-section v-if="i.opt.value === internalValue" side>
            <q-icon name="lens" size="14px" class="selected-dot" />
          </q-item-section>
        </q-item>
      </template>
      <template #selected>
        <div class="dropdown-selected">
          <span class="selected-text">{{ internalValue ? options.find(o => o.value === internalValue)?.label.toUpperCase() : '' }}</span>
        </div>
      </template>
    </q-select>
  </div>
</template>

<script>
export default {
  name: "CustomDropdown",
  props: {
    modelValue: {
      type: [String, Number],
      default: "",
    },
    options: {
      type: Array,
      required: true,
    },
    thinBorder: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      isOpen: false,
    };
  },
  computed: {
    internalValue: {
      get() {
        return this.modelValue;
      },
      set(e) {
        (this.$emit("update:modelValue", e), this.$emit("change", e));
      },
    },
  },
  mounted() {
    this.$nextTick(() => {
      this.$refs.selectRef &&
        (this.$refs.selectRef.showPopup(),
        this.$nextTick(() => {
          this.$refs.selectRef.hidePopup();
        }));
    });
  },
  methods: {
    onPopupShow() {
      ((this.isOpen = true), this.$emit("popup-show"));
    },
    onPopupHide() {
      ((this.isOpen = false), this.$emit("popup-hide"));
    },
  },
};
</script>

<style scoped>
.custom-dropdown-container {
  width: 100%;
}
.custom-dropdown {
  background-color: #000;
  color: #fff;
  border-radius: 7px;
  overflow: hidden;
  border: none !important;
}
:deep(.custom-dropdown) {
  border: none !important;
}
.custom-dropdown .q-field__control {
  background: #000;
  color: #fff;
  min-height: 34px;
  height: 34px;
  box-shadow: none;
  border: none !important;
}
:deep(.q-field__control:before),
:deep(.q-field__control:after) {
  border: none !important;
}
:deep(.q-field--focused .q-field__control) {
  box-shadow: none !important;
  border: none !important;
}
:deep(.q-field--outlined .q-field__control) {
  border: none !important;
}
:deep(.q-field--outlined .q-field__control:before) {
  border: none !important;
}
.dropdown-selected {
  display: flex;
  align-items: center;
  height: 100%;
}
.selected-text {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: #fff;
}
.rotated {
  transform: rotate(180deg);
  transition: transform 0.3s;
}
.dropdown-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 6px;
  color: #000;
  background: #fff;
  width: 100%;
  text-transform: uppercase;
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 18px;
  font-weight: 600;
  transition:
    background-color 0.2s,
    color 0.2s;
  min-height: 32px !important;
  height: 32px !important;
  line-height: 32px !important;
}
.option-text {
  flex-grow: 1;
}
.selected-dot {
  color: #000;
  margin-left: 8px;
  transition: color 0.2s;
}
.dropdown-option:hover {
  background-color: #000;
  color: #fff;
}
.dropdown-option:hover .option-text,
.dropdown-option:hover .selected-dot {
  color: #fff;
}
:deep(.q-item--active) {
  background-color: #fff !important;
  color: #000 !important;
}
:deep(.custom-dropdown .q-field__control),
:deep(.custom-dropdown .q-field__inner),
:deep(.custom-dropdown .q-field__native) {
  height: 34px !important;
  min-height: 34px !important;
  border: none !important;
}
:deep(.q-field__append) {
  height: auto !important;
}
.thin-border {
  border: none !important;
}
:deep(.custom-dropdown-popup) {
  border: 3px solid #000 !important;
  border-radius: 7px;
  overflow: hidden;
}
.dropdown-arrow {
  height: 24px;
  width: 24px;
  transition: transform 0.3s ease;
  filter: brightness(0) invert(1);
}
.dropdown-arrow.rotated {
  transform: rotate(180deg);
}
</style>
