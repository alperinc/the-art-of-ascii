<!--
  Recovered from assets/dpiUtils.5d265010.js (scope data-v-2325b578).
  Template decompiled from the compiled render function; see RECOVERY.md.
-->
<template>
  <div class="column control_button">
    <div class="narrow-block q-px-sm control_title" :style="{ paddingLeft: '12px', 'font-weight': titleFontWeight, 'font-size': titleFontSize + 'px' }"><span v-if="additionalField > -1 && creditsPosition === 'top'" class="credits_amount">{{ additionalField }}</span> {{ upperText }}</div>
    <div :class="['wide-block', 'row', 'justify-between', 'items-center', { 'inverse-colors': isInverted }]" :style="{ 'border-width': borderWidth + 'px' }" @click="clickAction">
      <span>{{ buttonText }}</span>
      <span v-if="additionalField > -1 && creditsPosition === 'right'" class="credits_amount">{{ additionalField }}</span>
      <i v-if="iconName" class="material-icons icon" :style="{ color: iconColor, transform: customRotation || (rotateIcon ? 'rotate(180deg)' : 'rotate(0deg)') }">{{ iconName }}</i>
      <img v-else-if="iconSrc" :src="iconSrc" :alt="buttonText" :class="['svg-icon', { 'inverted-icon': isInverted }]" :style="{ transform: customRotation || (rotateIcon ? 'rotate(180deg)' : 'rotate(0deg)') }" />
    </div>
  </div>
</template>

<script>
export default {
  props: {
    clickAction: {
      type: Function,
      required: true,
    },
    additionalField: {
      type: Number,
      default: -1,
    },
    creditsPosition: {
      type: String,
      default: "top",
      validator: (e) => ["top", "right"].includes(e),
    },
    borderWidth: {
      type: Number,
      default: 4,
    },
    titleFontSize: {
      type: Number,
      default: 18,
    },
    titleFontWeight: {
      type: Number,
      default: 600,
    },
    upperText: {
      type: String,
      default: " ",
    },
    buttonText: {
      type: String,
      default: "UPLOAD",
    },
    iconSrc: {
      type: String,
      default: "",
    },
    iconName: {
      type: String,
      default: "",
    },
    iconColor: {
      type: String,
      default: "#000000",
    },
    isInverted: {
      type: Boolean,
      default: false,
    },
    rotateIcon: {
      type: Boolean,
      default: false,
    },
    customRotation: {
      type: String,
      default: "",
    },
  },
};
</script>

<style scoped>
.wide-block {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 18px;
  font-weight: 600;
  border: solid black;
  border-radius: 7px;
  padding: 0 6px 0 8px;
  background-color: #000;
  color: #fff;
  line-height: 1;
  margin: 0;
  cursor: pointer;
  transition: all 0.3s ease;
  height: 32px;
}
.wide-block:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 15px #0003;
}
.wide-block:active {
  transform: scale(0.95);
}
.inverse-colors {
  background-color: #fff;
  color: #000;
}
.control_title {
  font-family:
    Space Grotesk,
    sans-serif;
}
.credits_amount {
  background-color: #000;
  color: #fff;
  padding: 0 10px;
  border-radius: 10px;
  line-height: 1;
  height: 18px;
  display: inline-block;
}
.inverse-colors .credits_amount {
  background-color: #000;
  color: #fff;
}
.icon {
  height: 24px;
  width: 10px;
  font-size: 36px;
  line-height: 24px;
  transition:
    fill 0.3s ease,
    transform 0.3s ease;
  fill: currentColor;
}
.svg-icon {
  height: 24px;
  width: 24px;
  padding: 0;
  margin: 0;
  filter: brightness(0) invert(1);
}
.svg-icon.inverted-icon {
  filter: brightness(0) invert(0);
}
</style>
