<!--
  Recovered from assets/MainPage2.8af4e195.js (scope data-v-44d7d312).
  Template decompiled from the compiled render function; see RECOVERY.md.
-->
<template>
  <q-page class="q-pa-none" @drop="handleDrop" @dragover.prevent @dragenter.prevent @dragleave.prevent role="main">
    <div v-if="user && !freeMode" class="floating-credits">
      <div class="credits-window">
        <div class="credits-label">CREDITS</div>
        <div class="credits-amount">{{ user.credits }}</div>
      </div>
    </div>
    <div class="layout-container">
      <div class="sidebar">
        <div v-if="isLoadingUser" class="loading-overlay">
          <div class="loading-content">
            <div class="loading-spinner"></div>
            <div class="loading-text">Loading...</div>
          </div>
        </div>
        <q-card flat :class="['q-pa-md scroll', { 'loading-blur': isLoadingUser }]">
          <header class="logo_img">
            <a href="/" aria-label="Go to homepage">
              <q-img src="/assets/logo.png" alt="PeekMarket Logo" fit="contain" spinner-color="white" :class="{ 'rotate-image': isRotating }" @click="isRotating = !isRotating" />
            </a>
          </header>
          <div class="logo_title"> PEE<span @click="isRotating = !isRotating" aria-label="Rotate logo">K</span><span @click="openSloganUrl" class="slogan-link">MARKET</span></div>
          <section class="mode-selector" aria-label="Processing Mode Selection">
            <button type="button" :class="['mode-button mode-button--bw', { 'is-active': currentMode === 'blackwhite' }]" @click="switchMode('blackwhite')">
              <div class="mode-button-half mode-button-half--black">
                <span>BLACK</span>
              </div>
              <div class="mode-button-half mode-button-half--white">
                <span>WHITE</span>
              </div>
            </button>
            <button type="button" :class="['mode-button mode-button--color', { 'is-active': currentMode === 'color' }]" @click="switchMode('color')"> COLOR </button>
            <span class="mode-break"></span>
            <button type="button" class="mode-button mode-button--ascii" @click="switchMode('ascii')">A# ASCII</button>
            <button type="button" class="mode-button mode-button--ascii" @click="switchMode('motion')">▶ MOTION</button>
            <ToolLinks />
          </section>
          <PmStepHead mode="color" />
          <section class="upload-section" aria-label="File Upload">
            <CustomButton :clickAction="triggerFileInput" upperText="PNG, JPG, WEBP:" buttonText="UPLOAD" iconSrc="/assets/icons/up arrow.svg" iconColor="#fff" class="upload-button pm-own-upload" aria-label="Upload image file" />
            <div class="toggle-container">
              <div v-if="showTooltip" class="tooltip" :style="tooltipStyle">{{ autoGeneratePalette ? 'Colors will be extracted from uploaded image and palette will be regenerated' : 'Palette will remain unchanged regardless of uploaded image' }}</div>
              <div ref="toggleButton" :class="['palette-mode-toggle', { active: autoGeneratePalette }]" @click="togglePaletteMode" @mouseenter="showTooltip = true; updateTooltipPosition()" @mouseleave="showTooltip = false"></div>
            </div>
          </section>
          <CustomButton v-if="shouldShowBatch && user && userDataLoaded && hasBatchAccess" :clickAction="openBatchProcessor" upperText="MULTIPLE FILES:" buttonText="BATCH PROCESS" iconSrc="/assets/icons/folder.svg" iconColor="#fff" />
          <div class="spacer" style="width: 100%; height: 30px; min-height: 30px"></div>
          <CustomButton v-if="shouldShowBatch && user && userDataLoaded && !hasBatchAccess" :clickAction="openBatchAccessModal" upperText="MULTIPLE FILES:" buttonText="BATCH (EARLY ACCESS)" iconSrc="/assets/icons/folder.svg" iconColor="#000" :isInverted="true" :borderWidth="3" />
          <input ref="fileInput" type="file" accept="image/*" hidden="" @change="handleFileInput" />
          <PmSection v-if="originalImage" label="Adjust" />
          <CustomSlider v-model="logResolution" :min="minResolution" :max="maxResolution" :step=".01" track-size="3px" :changeAction="resizeAndBinarizeImage" title="SIZE:" :show="!!originalImage" :borderWidth="3" />
          <template v-if="originalImage">
            <span class="slider_title">DITHERING METHOD:</span>
            <div ref="ditheringContainer" class="dropdown-with-preview-container">
              <CustomDropdown v-model="selectedDitheringMethod" :options="ditheringOptions" class="dithering-dropdown" @change="onDitherMethodChange" @popup-show="onDitheringDropdownOpen" @popup-hide="onDitheringDropdownClose" @option-hover="onDitheringMethodHover" @option-leave="onDitheringMethodLeave" :thinBorder="true" />
              <div v-if="ditherPreviewVisible && PREVIEW_MODE !== 'no-preview'" class="preview-box">
                <canvas ref="ditherPreviewCanvas" class="preview-canvas"></canvas>
              </div>
            </div>
          </template>
          <CustomSlider v-if="selectedDitheringMethod === 'Floyd-Steinberg'" :multiplier="100" simple v-model="ditherFactors.floydsteinberg" :min=".1" :max="1" :step=".01" track-size="3px" :changeAction="resizeAndBinarizeImage" title="FLOYD-STEINBERG FACTOR:" :thinBorder="true" :borderWidth="3" />
          <CustomSlider v-if="selectedDitheringMethod === 'Atkinson'" :multiplier="100" simple v-model="ditherFactors.atkinson" :min=".1" :max="1" :step=".01" track-size="3px" :changeAction="resizeAndBinarizeImage" title="ATKINSON FACTOR:" :thinBorder="true" :borderWidth="3" />
          <CustomSlider v-if="selectedDitheringMethod === 'Jarvis-Judice-Ninke'" :multiplier="100" simple v-model="ditherFactors.jarvisjudiceninke" :min=".1" :max="1" :step=".01" track-size="3px" :changeAction="resizeAndBinarizeImage" title="JARVIS FACTOR:" :thinBorder="true" :borderWidth="3" />
          <CustomSlider v-if="selectedDitheringMethod === 'Stucki'" :multiplier="100" simple v-model="ditherFactors.stucki" :min=".1" :max="1" :step=".01" track-size="3px" :changeAction="resizeAndBinarizeImage" title="STUCKI FACTOR:" :thinBorder="true" :borderWidth="3" />
          <CustomSlider v-if="selectedDitheringMethod === 'Stretch'" simple v-model="ditherFactors.stretch" :min="-100" :max="100" :step="1" track-size="3px" :changeAction="resizeAndBinarizeImage" title="STRETCH FACTOR:" :thinBorder="true" :borderWidth="3" />
          <CustomSlider v-model="blurAmount" simple :min="0" :max="10" :step=".1" track-size="3px" :changeAction="resizeAndBinarizeImage" title="BLUR:" :show="!!originalImage" :thinBorder="true" :borderWidth="3" />
          <template v-if="originalImage">
            <div style="height: 30px"></div>
            <PmSection label="Palette" />
            <span class="slider_title">PALETTE METHOD:</span>
            <div ref="paletteContainer" class="dropdown-with-preview-container">
              <CustomDropdown v-model="selectedPaletteMethod" :options="paletteOptions" class="palette-method-dropdown" @change="onPaletteMethodChange" @popup-show="onPaletteDropdownOpen" @popup-hide="onPaletteDropdownClose" @option-hover="onPaletteMethodHover" @option-leave="onPaletteMethodLeave" :thinBorder="true" />
              <div v-if="palettePreviewVisible" class="preview-box">
                <canvas ref="palettePreviewCanvas" class="preview-canvas"></canvas>
              </div>
            </div>
            <CustomButton :clickAction="toggleEditPalettes" buttonText="EDIT PALETTES" iconName="tune" :isInverted="false" style="margin-top: 10px" />
            <div class="palette-controls q-mb-sm"></div>
            <div class="preset-palettes-section q-mb-sm">
              <div v-if="selectedPresetIndex !== -1" class="selected-preset-palette q-mb-sm" @click="togglePresetPalettes">
                <div class="preset-palette-colors">
                  <div v-for="(r, u) in presetPalettes[selectedPresetIndex].colors" :key="u" class="preset-color-swatch" :style="{ backgroundColor: r }"></div>
                </div>
              </div>
              <q-slide-transition>
                <div v-show="showPresetPalettes" class="preset-palettes-grid">
                  <div v-for="(r, u) in presetPalettes" :key="u" :class="['preset-palette-item', { selected: selectedPresetIndex === u }]" @click="selectPreset(u)">
                    <div class="preset-palette-name">{{ r.name }}</div>
                    <div class="preset-palette-colors">
                      <div v-for="(w, x) in r.colors" :key="x" class="preset-color-swatch" :style="{ backgroundColor: w }"></div>
                    </div>
                  </div>
                </div>
              </q-slide-transition>
            </div>
            <div class="color-list">
              <div v-for="(r, u) in palette" :key="u" class="color-item">
                <ColorPicker :model-value="r" @update:model-value="updateColor(u, $event)" />
                <CustomSlider v-model="thresholds[u]" simple :min="0" :max="100" :step="1" track-size="3px" :display-scale=".1" :display-decimals="1" :hidetitle="true" :changeAction="resizeAndBinarizeImage" :title="`THRESHOLD ${u + 1}:`" :compactPadding="true" :thinBorder="true" :borderWidth="3" />
                <q-btn flat dense color="black" @click="removeColor(u)" class="remove-color-btn">
                  <img src="/assets/icons/close.svg" alt="remove" class="close-icon" />
                </q-btn>
              </div>
            </div>
            <q-btn flat dense color="black" @click="addColor" class="add-color-btn">
              <img src="/assets/icons/plus.svg" alt="add" class="plus-icon" />
              <span>Add Color</span>
            </q-btn>
          </template>
          <div style="height: 30px"></div>
          <PmSection label="Export" />
          <div v-if="user && originalImage" class="size-control-section">
            <div class="dpi-toggle-container">
              <div v-if="showDpiTooltip" class="dpi-tooltip" :style="dpiTooltipStyle">{{ highDpi ? 'High DPI (300) - For printing, larger file size' : 'Standard DPI (72) - For web, smaller file size' }}</div>
              <div ref="dpiToggleButton" :class="['dpi-toggle', { active: highDpi }]" @click="toggleDpi" @mouseenter="showDpiTooltip = true; updateDpiTooltipPosition()" @mouseleave="showDpiTooltip = false">
                <div :class="['dpi-toggle-slider', { active: highDpi }]"></div>
              </div>
              <span class="dpi-value">{{ highDpi ? '300' : '72' }}</span>
            </div>
            <CustomSlider v-model="pngSize" simple :min="1e3" :max="1e4" :step="1e3" :multiplier=".001" track-size="3px" title="PNG/JPG SIZE:" added-value="K" :pad-start="1" :changeAction="r => pngSize = r" :show="true" :thinBorder="true" :borderWidth="3" />
          </div>
          <section v-if="user" class="download-buttons-row" aria-label="Download Options">
            <CustomButton :clickAction="downloadForCoins" :upperText="svgUpperText" buttonText="SVG" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" :titleFontSize="12" :titleFontWeight="700" :borderWidth="3" :class="['download-button', { 'pm-free': freeMode }]" aria-label="Download SVG format" />
            <CustomButton :clickAction="downloadRasterImage" :upperText="pngUpperText" buttonText="PNG" iconSrc="/assets/icons/down arrow.svg" :iconColor="isAboveThreshold ? '#fff' : '#000'" :titleFontSize="12" :titleFontWeight="700" :borderWidth="3" :isInverted="!isAboveThreshold" :class="['download-button', { 'text-pulse': pngTextAnimating, 'pm-free': freeMode }]" aria-label="Download PNG format" />
            <CustomButton :clickAction="downloadJpegImage" :upperText="jpgUpperText" buttonText="JPG" iconSrc="/assets/icons/down arrow.svg" :iconColor="isAboveThreshold ? '#fff' : '#000'" :titleFontSize="12" :titleFontWeight="700" :borderWidth="3" :isInverted="!isAboveThreshold" :class="['download-button', { 'text-pulse': jpgTextAnimating, 'pm-free': freeMode }]" aria-label="Download JPEG format" />
          </section>
          <div v-if="!user">
            <CustomButton :clickAction="openLoginModal" upperText="LOG IN FOR SVG/PNG/JPG" buttonText="SVG" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" :titleFontSize="12" :titleFontWeight="700" :borderWidth="3" isInverted style="margin-bottom: 7px" />
          </div>
          <div v-if="user && !freeMode" class="credits-section">
            <CustomButton :clickAction="openCreditModal" buttonText="ADD CREDITS" :additionalField="Number(user.credits) || 0" creditsPosition="right" :borderWidth="3" :titleFontSize="12" :titleFontWeight="700" class="q-mb-xs credits-button" />
          </div>
          <div class="navigation-section">
            <CustomButton v-if="!user" :clickAction="goToGumroad" buttonText="SHOP" :borderWidth="3" isInverted class="q-mb-xs" />
            <div class="row q-gutter-xs">
              <CustomButton :clickAction="openInfoModal" buttonText="INFO" :borderWidth="3" isInverted class="col pm-own-info" />
              <CustomButton :clickAction="openGuides" buttonText="GUIDES" :borderWidth="3" isInverted class="col" />
              <CustomButton :clickAction="openFeedbackModal" buttonText="BUG?" :borderWidth="3" isInverted class="col" />
            </div>
            <template v-if="!freeMode">
              <CustomButton v-if="user" :clickAction="logout" buttonText="LOG OUT" :borderWidth="3" iconSrc="/assets/icons/down arrow.svg" iconColor="#000" customRotation="rotate(-90deg)" isInverted />
              <CustomButton v-else :clickAction="openLoginModal" buttonText="LOG IN" :borderWidth="3" iconSrc="/assets/icons/down arrow.svg" iconColor="#000" customRotation="rotate(90deg)" isInverted />
            </template>
          </div>
          <PmContinue mode="color" />
        </q-card>
      </div>
      <div class="main-content">
        <div class="drop-zone" @drop.prevent="onDrop" @dragover.prevent>
          <p v-if="!displayImage || firstImage" class="dragndroptitle"> Drag and drop an image here </p>
          <canvas v-show="shouldShowImage" ref="canvas"></canvas>
          <div v-if="!user && displayImage" class="watermark" ref="watermark" :style="watermarkStyle"> Login to remove watermark </div>
          <div v-if="!user && displayImage" class="watermark-protection" ref="watermarkProtection"> Login to remove watermark </div>
        </div>
      </div>
      <q-dialog class="modal-loading modal" v-model="isLoading">
        <q-card class="q-pa-md">
          <div class="text-h6">Creating your SVG...</div>
          <q-linear-progress indeterminate color="primary" />
        </q-card>
      </q-dialog>
      <q-dialog class="modal-login" v-model="loginModalVisible">
        <q-card>
          <q-card-section>
            <div class="text-h6">Login with Google</div>
          </q-card-section>
          <q-card-section>
            <q-btn label="Enter with Google" color="black" @click="loginWithGoogle" />
          </q-card-section>
        </q-card>
      </q-dialog>
      <TabbedModal :tabs="tabs" v-model="infoModalVisible">
        <template #info>
          <div class="useful-info" v-html="tabsContent.info"></div>
        </template>
        <template #overview>
          <div class="useful-info" v-html="tabsContent.overview"></div>
        </template>
        <template #promotion>
          <div class="useful-info" v-html="tabsContent.promotion"></div>
        </template>
        <template #termofuse>
          <div class="term-of-use" v-html="tabsContent.termofuse"></div>
        </template>
        <template #policy>
          <div class="privacy-policy" v-html="tabsContent.policy"></div>
        </template>
      </TabbedModal>
      <FeedbackModal v-model="feedbackModalVisible" />
      <EditPalettesModal v-model="editPalettesModalVisible" :palette="[...palette]" :preset-palettes="presetPalettes" @update:palette="updatePalette" @close="editPalettesModalVisible = false" />
      <BatchProcessor ref="batchProcessor" v-model="batchProcessorVisible" :user="user" :current-settings="{ palette: palette, thresholds: thresholds, selectedDitheringMethod: selectedDitheringMethod, ditherFactors: ditherFactors, blurAmount: blurAmount, pngSize: pngSize, resolution: resolution, highDpi: highDpi }" :decrease-credits="decreaseCredits" :main-page-instance="this" :process-file-for-batch="processFileForBatch" @process-complete="handleBatchProcessComplete" />
      <q-dialog class="modal-credits modal" v-model="creditModalVisible">
        <q-card>
          <q-card-section class="q-pa-none">
            <div class="row items-center justify-between">
              <div class="text-h6 q-pa-md">Add credits</div>
              <q-btn style="margin-top: -28px; border-radius: 50%" flat dense icon="close" @click="closeCreditModal" aria-label="Close" />
            </div>
          </q-card-section>
          <q-card-section>
            <input type="text" v-model="creditCode" placeholder="Enter your code" class="custom-input" />
          </q-card-section>
          <q-card-actions align="right">
            <q-btn label="Submit" color="black" size="24" @click="applyCode" />
          </q-card-actions>
          <q-card-section>
            <a href="#" class="buymore" @click="buyCredits">Buy more credits</a>
          </q-card-section>
        </q-card>
      </q-dialog>
      <q-dialog class="modal-batch-access modal" v-model="batchAccessModalVisible">
        <q-card>
          <q-card-section class="q-pa-none">
            <div class="row items-center justify-between">
              <div class="text-h6 q-pa-md">Batch Processing (Early Access)</div>
              <q-btn style="margin-top: -28px; border-radius: 50%" flat dense icon="close" @click="closeBatchAccessModal" aria-label="Close" />
            </div>
          </q-card-section>
          <q-card-section>
            <p style="margin-bottom: 8px">Early access to batch processing</p>
            <p style="margin-top: 0"> Don't have a code? Find it on the <a :href="projectSocialLink" target="_blank" rel="noopener noreferrer" class="project-link">project page</a>. </p>
          </q-card-section>
          <q-card-section>
            <input type="text" v-model="batchCode" placeholder="Enter your code" class="custom-input" />
          </q-card-section>
          <q-card-actions align="right">
            <q-btn label="Submit" color="black" size="24" @click="applyBatchCode" />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </div>
    <footer class="copyright"> © 2026 PeekMarket</footer>
    <div class="sr-only">
      <h2>PeekMarket Features</h2>
      <ul>
        <li> Advanced dithering algorithms including Floyd-Steinberg, Atkinson, and Stretch </li>
        <li> Automatic palette generation from uploaded images using K-Means clustering </li>
        <li>Batch processing capabilities for multiple images</li>
        <li> Multiple output formats: SVG, PNG, JPEG with customizable DPI settings </li>
        <li>Professional image processing tools for pixel art creation</li>
        <li>Color palette editing and management</li>
        <li>Image cropping and resizing functionality</li>
        <li>High-quality bitmap conversion with customizable resolution</li>
      </ul>
      <h3>Supported Image Formats</h3>
      <p> Upload PNG, JPG, WEBP images for processing. Export to SVG vector format, PNG bitmap, or JPEG compressed format. </p>
      <h3>Processing Modes</h3>
      <p> Choose between color mode for full-color processing or black and white mode for monochrome bitmap conversion. </p>
    </div>
  </q-page>
</template>

<script>
import ImageTracer from "imagetracerjs";
import CustomButton from "components/CustomButton.vue";
import PmStepHead from "components/PmStepHead.vue";
import ToolLinks from "components/ToolLinks.vue";
import PmSection from "components/PmSection.vue";
import PmContinue from "components/PmContinue.vue";
import CustomSlider from "components/CustomSlider.vue";
import TabbedModal from "components/TabbedModal.vue";
import CustomDropdown from "components/CustomDropdown.vue";
import ColorPicker from "components/ColorPicker.vue";
import EditPalettesModal from "components/EditPalettesModal.vue";
import BatchProcessor from "components/BatchProcessor.vue";
import FeedbackModal from "components/FeedbackModal.vue";
import { mapState, mapGetters, mapActions } from "vuex";
import { setJpegDpi, setPngDpi } from "src/utils/dpiUtils";
import { auth, signInWithPopup, provider, onAuthStateChanged } from "src/firebase";
import { FALLBACK_SHOP_URL, FREE_MODE } from "src/config";
import { enterMode, publish, setOriginal, originalInput, originalRev, opaqueCopy, fingerprint } from "src/utils/workspace";

export default {
  components: {
    ToolLinks,
    PmStepHead,
    PmSection,
    PmContinue,
    CustomButton: CustomButton,
    CustomSlider: CustomSlider,
    TabbedModal: TabbedModal,
    CustomDropdown: CustomDropdown,
    ColorPicker: ColorPicker,
    EditPalettesModal: EditPalettesModal,
    BatchProcessor: BatchProcessor,
    FeedbackModal: FeedbackModal,
  },
  data() {
    return {
      isRotating: false,
      currentMode: "color",
      firstImage: true,
      originalImage: null,
      displayImage: null,
      croppedArea: {
        x: 0,
        y: 0,
        width: 0,
        height: 0,
      },
      isCropping: false,
      cropApplied: false,
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
      resolution: 100,
      maxResolution: 100,
      minResolution: 10,
      blurAmount: 0,
      palette: ["#000000", "#FF0000", "#00FF00", "#0000FF", "#FFFF00"],
      thresholds: [100, 100, 100, 100, 100],
      autoGeneratePalette: true,
      isManualEdit: false,
      isAutoGenerating: false,
      selectedDitheringMethod: "Floyd-Steinberg",
      ditherFactors: {
        floydsteinberg: 1,
        atkinson: 1,
        jarvisjudiceninke: 1,
        stucki: 1,
        stretch: 1,
      },
      ditheringMethods: [
        "bitmap",
        "Stretch",
        "Floyd-Steinberg",
        "Atkinson",
        "Jarvis-Judice-Ninke",
        "Stucki",
        "Bayer_2x2",
        "Bayer_4x4",
        "Bayer_8x8",
        "Clustered_4x4",
        "Random",
      ],
      selectedPaletteMethod: "K-Means",
      paletteMethods: [
        "K-Means",
        "Histogram",
        "Median Cut",
        "Extreme",
        "Pronounced",
        "Varied",
        "Distant",
        "Contrasting",
        "Hue Clustering",
      ],
      presetPalettes: [
        {
          name: "Warm Sunset",
          colors: [
            "#FF4500",
            "#FF6B35",
            "#F7931E",
            "#FFB84D",
            "#FFC649",
            "#FFD700",
            "#FFEB3B",
            "#FFF176",
            "#FFFF8D",
            "#FFFDE7",
          ],
        },
        {
          name: "Ocean Breeze",
          colors: [
            "#0D47A1",
            "#1565C0",
            "#1976D2",
            "#1E88E5",
            "#2196F3",
            "#42A5F5",
            "#64B5F6",
            "#90CAF9",
            "#BBDEFB",
            "#E3F2FD",
          ],
        },
        {
          name: "Forest Floor",
          colors: [
            "#1B5E20",
            "#2E7D32",
            "#388E3C",
            "#43A047",
            "#4CAF50",
            "#66BB6A",
            "#81C784",
            "#A5D6A7",
            "#C8E6C9",
            "#E8F5E8",
          ],
        },
        {
          name: "Vibrant Pop",
          colors: [
            "#E91E63",
            "#FF5722",
            "#FF9800",
            "#FFC107",
            "#FFEB3B",
            "#8BC34A",
            "#4CAF50",
            "#00BCD4",
            "#2196F3",
            "#9C27B0",
          ],
        },
        {
          name: "Monochrome",
          colors: [
            "#000000",
            "#212121",
            "#424242",
            "#616161",
            "#757575",
            "#9E9E9E",
            "#BDBDBD",
            "#E0E0E0",
            "#F5F5F5",
            "#FFFFFF",
          ],
        },
        {
          name: "Pastel Dreams",
          colors: [
            "#F8BBD0",
            "#F1C4E6",
            "#E1BEE7",
            "#D1C4E9",
            "#C5CAE9",
            "#BBDEFB",
            "#B3E5FC",
            "#B2EBF2",
            "#B2DFDB",
            "#C8E6C9",
          ],
        },
        {
          name: "Autumn Leaves",
          colors: [
            "#BF360C",
            "#D84315",
            "#E64A19",
            "#F4511E",
            "#FF5722",
            "#FF7043",
            "#FF8A65",
            "#FFAB91",
            "#FFCCBC",
            "#FFF3E0",
          ],
        },
        {
          name: "Deep Sea",
          colors: [
            "#0D57A1",
            "#1A237E",
            "#283593",
            "#303F9F",
            "#3F51B5",
            "#5C6BC0",
            "#7986CB",
            "#9FA8DA",
            "#C5CAE9",
            "#E8EAF6",
          ],
        },
        {
          name: "Tropical",
          colors: [
            "#00695C",
            "#00796B",
            "#00897B",
            "#009688",
            "#26A69A",
            "#4DB6AC",
            "#80CBC4",
            "#B2DFDB",
            "#E0F2F1",
            "#F3E5F5",
          ],
        },
        {
          name: "Retro Gaming",
          colors: [
            "#000000",
            "#800000",
            "#008000",
            "#808000",
            "#000080",
            "#800080",
            "#008080",
            "#C0C0C0",
            "#808080",
            "#FF0000",
          ],
        },
      ],
      selectedPresetIndex: -1,
      showPresetPalettes: false,
      importPaletteDialogVisible: false,
      importPaletteText: "",
      pngSize: 2e3,
      highDpi: false,
      showDpiTooltip: false,
      dpiTooltipPosition: {
        x: 0,
        y: 0,
      },
      downloadCount: 0,
      totalDownloadCount: 0,
      creditModalVisible: false,
      creditCode: "",
      loginModalVisible: false,
      isLoading: false,
      infoModalVisible: false,
      feedbackModalVisible: false,
      showTooltip: false,
      tooltipPosition: {
        x: 0,
        y: 0,
      },
      isSvg: false,
      displayedWidth: 0,
      displayedHeight: 0,
      limitReachedDialog: false,
      isBinarized: true,
      colorPickers: [],
      tabsContent: {
        info: "",
        overview: "",
        promotion: "",
        termofuse: "",
        policy: "",
      },
      tabs: [
        {
          name: "info",
          label: "Info",
        },
        {
          name: "promotion",
          label: "Credit system",
        },
        {
          name: "overview",
          label: "Overview",
        },
        {
          name: "termofuse",
          label: "Terms of Service",
        },
        {
          name: "policy",
          label: "Privacy Policy",
        },
      ],
      usedPaletteIndices: new Set(),
      editPalettesModalVisible: false,
      batchProcessorVisible: false,
      ditherPreviewVisible: false,
      palettePreviewVisible: false,
      previewFragment: null,
      previewImage: null,
      tempPalette: null,
      paletteCache: new Map(),
      pngTextAnimating: false,
      jpgTextAnimating: false,
      watermarkCheckInterval: null,
      watermarkInitialized: false,
      batchAccessModalVisible: false,
      batchCode: "",
      projectSocialLink: "",
      userDataLoaded: false,
      projectPageLink: "",
      isLoadingUser: true,
      ditheringPreviewMode: 0,
      PREVIEW_SOURCE_IMAGE: "/start1.jpg",
      PREVIEW_CROP_SIZE: 100,
      PREVIEW_OFFSET_X: 100,
      PREVIEW_OFFSET_Y: 0,
      PREVIEW_DISPLAY_SIZE: 15,
      previewSourceImage: null,
    };
  },
  computed: {
    freeMode: () => FREE_MODE, // PeekMarket: everything free, no account (src/config.js)
    ...mapState({
      user: (e) => e.user,
    }),
    ...mapGetters(["getDownloadPrice", "pricingConfig", "batchColorEnabled", "watermarkOpacity"]),
    shouldShowBatch() {
      return this.batchColorEnabled === true;
    },
    logResolution: {
      get() {
        return Math.log(this.resolution);
      },
      set(e) {
        this.resolution = Math.round(Math.exp(e));
      },
    },
    grainSize: {
      get() {
        return Math.round((this.logResolution - Math.log(this.minResolution)) * 10);
      },
      set(e) {
        this.logResolution = e / 10 + Math.log(this.minResolution);
      },
    },
    ditheringOptions() {
      return this.ditheringMethods.map((e) => ({
        label: e,
        value: e,
      }));
    },
    paletteOptions() {
      return this.paletteMethods.map((e) => ({
        label: e,
        value: e,
      }));
    },
    minResolutionLog() {
      return Math.log(this.minResolution);
    },
    maxResolutionLog() {
      return Math.log(this.maxResolution);
    },
    unusedColorsCount() {
      return this.palette.length - this.usedPaletteIndices.size;
    },
    isAboveThreshold() {
      return this.pricingConfig && this.pngSize > this.pricingConfig.sizeThreshold;
    },
    pngPrice() {
      return this.getDownloadPrice("png", this.pngSize);
    },
    jpgPrice() {
      return this.getDownloadPrice("jpg", this.pngSize);
    },
    pngUpperText() {
      if (this.freeMode) return "FREE";
      if (!this.isAboveThreshold) return "UNLIMITED";
      const e = this.pngPrice === 1 ? "CREDIT" : "CREDITS";
      return `${this.pngPrice} ${e}`;
    },
    jpgUpperText() {
      if (this.freeMode) return "FREE";
      if (!this.isAboveThreshold) return "UNLIMITED";
      const e = this.jpgPrice === 1 ? "CREDIT" : "CREDITS";
      return `${this.jpgPrice} ${e}`;
    },
    svgUpperText() {
      if (this.freeMode) return "FREE";
      const e = this.getDownloadPrice("svg");
      return `${e} ${e === 1 ? "CREDIT" : "CREDITS"}`;
    },
    shouldShowImage() {
      if (this.user) return this.displayImage;
      if (!this.displayImage) return false;
      const watermarkEl = this.$refs.watermark,
        watermarkProtectionEl = this.$refs.watermarkProtection;
      if (this.watermarkInitialized && (!watermarkEl || !watermarkProtectionEl)) return false;
      if (!watermarkEl || !watermarkProtectionEl) return true;
      const l = watermarkEl.offsetParent !== null,
        o = watermarkProtectionEl.offsetParent !== null;
      return l && o;
    },
    hasBatchAccess() {
      return this.user && (this.user.batch === 1 || this.user.batch === "1");
    },
    tooltipStyle() {
      return {
        left: `${this.tooltipPosition.x}px`,
        top: `${this.tooltipPosition.y}px`,
      };
    },
    dpiTooltipStyle() {
      return {
        left: `${this.dpiTooltipPosition.x}px`,
        top: `${this.dpiTooltipPosition.y}px`,
      };
    },
    PREVIEW_MODE() {
      return ["demo", "uploaded-center", "static-crop", "no-preview"][this.ditheringPreviewMode] || "demo";
    },
    watermarkStyle() {
      return {
        color: `rgba(0, 0, 0, ${this.watermarkOpacity !== null ? this.watermarkOpacity : 0.3})`,
      };
    },
  },
  watch: {
    palette: {
      deep: true,
      handler() {
        this.isAutoGenerating || (this.isManualEdit = true);
      },
    },
    batchProcessorVisible(e, t) {},
    pngUpperText() {
      ((this.pngTextAnimating = true),
        setTimeout(() => {
          this.pngTextAnimating = false;
        }, 300));
    },
    jpgUpperText() {
      ((this.jpgTextAnimating = true),
        setTimeout(() => {
          this.jpgTextAnimating = false;
        }, 300));
    },
  },
  methods: {
    ...mapActions([
      "fetchUser",
      "decreaseCredits",
      "clearUser",
      "applyCreditCode",
      "refreshCredits",
      "refreshUser",
      "getSetting",
    ]),
    createPreviewFragment() {
      const e = this.PREVIEW_DISPLAY_SIZE,
        canvas = document.createElement("canvas");
      ((canvas.width = e), (canvas.height = e));
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      let o = null,
        i = this.PREVIEW_CROP_SIZE,
        s = this.PREVIEW_CROP_SIZE,
        n = 0,
        a = 0;
      switch (this.PREVIEW_MODE) {
        case "demo":
          o = this.createDemoPattern();
          break;
        case "uploaded-center":
          if (!this.originalImage) return null;
          ((o = this.originalImage),
            (i = Math.floor(this.originalImage.width * 0.1)),
            (s = Math.floor(this.originalImage.height * 0.1)),
            (n = Math.floor((this.originalImage.width - i) / 2)),
            (a = Math.floor((this.originalImage.height - s) / 2)));
          break;
        case "static-crop":
          if (!this.previewSourceImage) return null;
          ((o = this.previewSourceImage),
            (n = this.previewSourceImage.width - this.PREVIEW_CROP_SIZE - this.PREVIEW_OFFSET_X),
            (a = this.PREVIEW_OFFSET_Y));
          break;
        case "no-preview":
          return null;
        default:
          return null;
      }
      return o ? (ctx.drawImage(o, n, a, i, s, 0, 0, e, e), canvas) : null;
    },
    createPreviewImage() {
      if (!this.originalImage) return null;
      const canvas = document.createElement("canvas");
      return (
        (canvas.width = this.originalImage.width),
        (canvas.height = this.originalImage.height),
        canvas.getContext("2d").drawImage(this.originalImage, 0, 0),
        canvas
      );
    },
    positionPreview(e, t) {
      const l = this.$refs[t];
      if (!l || !this.$refs[e]) return;
      const o = this.$refs[e].parentElement;
      if (!o) return;
      const i = l.getBoundingClientRect(),
        s = i.right + 16,
        n = i.top;
      ((o.style.left = `${s}px`), (o.style.top = `${n}px`));
    },
    onDitheringDropdownOpen() {
      ((this.ditherPreviewVisible = true),
        (this.previewFragment = this.createPreviewFragment()),
        this.$nextTick(() => {
          (this.positionPreview("ditherPreviewCanvas", "ditheringContainer"),
            this.renderDitheringPreview(this.selectedDitheringMethod));
        }));
    },
    onDitheringDropdownClose() {
      ((this.ditherPreviewVisible = false), (this.previewFragment = null));
    },
    onDitheringMethodHover(e) {
      this.ditherPreviewVisible && this.previewFragment && this.renderDitheringPreview(e);
    },
    onDitheringMethodLeave() {
      this.ditherPreviewVisible && this.previewFragment && this.renderDitheringPreview(this.selectedDitheringMethod);
    },
    renderDitheringPreview(e) {
      if (!this.previewFragment || !this.$refs.ditherPreviewCanvas) return;
      const canvas = document.createElement("canvas");
      ((canvas.width = this.previewFragment.width), (canvas.height = this.previewFragment.height));
      const ctx = canvas.getContext("2d");
      ((ctx.imageSmoothingEnabled = false), ctx.drawImage(this.previewFragment, 0, 0));
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height),
        i = imageData.data,
        s = canvas.width,
        n = canvas.height,
        a = this.palette.map((d) => this.hexToRgb(d)),
        c = this.thresholds.map((d) => d / 100),
        v = e,
        p = this.ditherFactors;
      if (v === "Stretch") {
        const d = p.stretch || 1;
        let r, u;
        d >= 0 ? ((r = 1), (u = 1 + d)) : ((r = 1 + Math.abs(d)), (u = 1));
        const pixels = new Uint8ClampedArray(i.length);
        pixels.set(i);
        for (let x = 0; x < n; x += u)
          for (let b = 0; b < s; b += r) {
            const E = Math.min(b + r, s),
              T = Math.min(x + u, n);
            let D = 0,
              I = 0,
              A = 0,
              V = 0;
            for (let M = x; M < T; M++)
              for (let O = b; O < E; O++) {
                const U = (M * s + O) * 4;
                ((D += i[U]), (I += i[U + 1]), (A += i[U + 2]), V++);
              }
            const m = D / V,
              f = I / V,
              y = A / V,
              C = (m + f + y) / (3 * 255);
            let P = 0,
              F = 1 / 0;
            for (let M = 0; M < a.length; M++) {
              const O = a[M],
                U = (m - O.r) ** 2 + (f - O.g) ** 2 + (y - O.b) ** 2;
              U < F && ((F = U), (P = M));
            }
            const L = a[P],
              B = c[P];
            for (let M = x; M < T; M++)
              for (let O = b; O < E; O++) {
                const U = (M * s + O) * 4;
                C <= B
                  ? ((pixels[U] = L.r), (pixels[U + 1] = L.g), (pixels[U + 2] = L.b), (pixels[U + 3] = 255))
                  : (pixels[U + 3] = 0);
              }
          }
        (i.set(pixels), ctx.putImageData(imageData, 0, 0));
      } else {
        const d = {
          Bayer_2x2: [
            [0, 2],
            [3, 1],
          ],
          Bayer_4x4: [
            [0, 8, 2, 10],
            [12, 4, 14, 6],
            [3, 11, 1, 9],
            [15, 7, 13, 5],
          ],
          Bayer_8x8: [
            [0, 32, 8, 40, 2, 34, 10, 42],
            [48, 16, 56, 24, 50, 18, 58, 26],
            [12, 44, 4, 36, 14, 46, 6, 38],
            [60, 28, 52, 20, 62, 30, 54, 22],
            [3, 35, 11, 43, 1, 33, 9, 41],
            [51, 19, 59, 27, 49, 17, 57, 25],
            [15, 47, 7, 39, 13, 45, 5, 37],
            [63, 31, 55, 23, 61, 29, 53, 21],
          ],
          Clustered_4x4: [
            [12, 5, 6, 13],
            [4, 0, 1, 7],
            [11, 3, 2, 8],
            [15, 10, 9, 14],
          ],
        };
        if (v === "Random" || d[v])
          for (let r = 0; r < n; r++)
            for (let u = 0; u < s; u++) {
              const w = (r * s + u) * 4,
                x = i[w],
                b = i[w + 1],
                E = i[w + 2],
                T = (x + b + E) / (3 * 255);
              let D = 0;
              if (v === "Random") D = (Math.random() - 0.5) * 32;
              else {
                const P = d[v],
                  F = P.length;
                D = (P[r % F][u % F] / (F * F) - 0.5) * 64;
              }
              const I = Math.max(0, Math.min(255, x + D)),
                A = Math.max(0, Math.min(255, b + D)),
                V = Math.max(0, Math.min(255, E + D));
              let m = 0,
                f = 1 / 0;
              for (let P = 0; P < a.length; P++) {
                const F = a[P],
                  L = (I - F.r) ** 2 + (A - F.g) ** 2 + (V - F.b) ** 2;
                L < f && ((f = L), (m = P));
              }
              const y = a[m],
                C = c[m];
              T <= C ? ((i[w] = y.r), (i[w + 1] = y.g), (i[w + 2] = y.b), (i[w + 3] = 255)) : (i[w + 3] = 0);
            }
        else if (v === "Floyd-Steinberg" || v === "Atkinson" || v === "Jarvis-Judice-Ninke" || v === "Stucki") {
          const r = p[v.toLowerCase().replace(/[\- ]/g, "")] || 1,
            u = (w, x, b, E, T, D) => {
              if (x < 0 || b < 0 || x >= s || b >= n) return;
              const I = (b * s + x) * 4;
              ((w[I] = Math.min(255, Math.max(0, w[I] + E))),
                (w[I + 1] = Math.min(255, Math.max(0, w[I + 1] + T))),
                (w[I + 2] = Math.min(255, Math.max(0, w[I + 2] + D))));
            };
          for (let w = 0; w < n; w++)
            for (let x = 0; x < s; x++) {
              const b = (w * s + x) * 4,
                E = i[b],
                T = i[b + 1],
                D = i[b + 2];
              let I = 0,
                A = 1 / 0;
              for (let C = 0; C < a.length; C++) {
                const P = a[C],
                  F = (E - P.r) ** 2 + (T - P.g) ** 2 + (D - P.b) ** 2;
                F < A && ((A = F), (I = C));
              }
              const V = a[I];
              ((i[b] = V.r), (i[b + 1] = V.g), (i[b + 2] = V.b), (i[b + 3] = 255));
              const m = E - V.r,
                f = T - V.g,
                y = D - V.b;
              switch (v) {
                case "Floyd-Steinberg":
                  (u(i, x + 1, w, ((m * 7) / 16) * r, ((f * 7) / 16) * r, ((y * 7) / 16) * r),
                    u(i, x - 1, w + 1, ((m * 3) / 16) * r, ((f * 3) / 16) * r, ((y * 3) / 16) * r),
                    u(i, x, w + 1, ((m * 5) / 16) * r, ((f * 5) / 16) * r, ((y * 5) / 16) * r),
                    u(i, x + 1, w + 1, ((m * 1) / 16) * r, ((f * 1) / 16) * r, ((y * 1) / 16) * r));
                  break;
                case "Atkinson":
                  [
                    [1, 0],
                    [2, 0],
                    [-1, 1],
                    [0, 1],
                    [1, 1],
                    [0, 2],
                  ].forEach(([C, P]) => u(i, x + C, w + P, (m / 8) * r, (f / 8) * r, (y / 8) * r));
                  break;
                case "Jarvis-Judice-Ninke":
                  [
                    [1, 0, 7],
                    [2, 0, 5],
                    [-2, 1, 3],
                    [-1, 1, 5],
                    [0, 1, 7],
                    [1, 1, 5],
                    [2, 1, 3],
                    [-2, 2, 1],
                    [-1, 2, 3],
                    [0, 2, 5],
                    [1, 2, 3],
                    [2, 2, 1],
                  ].forEach(([C, P, F]) =>
                    u(i, x + C, w + P, ((m * F) / 48) * r, ((f * F) / 48) * r, ((y * F) / 48) * r),
                  );
                  break;
                case "Stucki":
                  [
                    [1, 0, 8],
                    [2, 0, 4],
                    [-2, 1, 2],
                    [-1, 1, 4],
                    [0, 1, 8],
                    [1, 1, 4],
                    [2, 1, 2],
                    [-2, 2, 1],
                    [-1, 2, 2],
                    [0, 2, 4],
                    [1, 2, 2],
                    [2, 2, 1],
                  ].forEach(([C, P, F]) =>
                    u(i, x + C, w + P, ((m * F) / 42) * r, ((f * F) / 42) * r, ((y * F) / 42) * r),
                  );
                  break;
              }
            }
        } else
          for (let r = 0; r < n; r++)
            for (let u = 0; u < s; u++) {
              const w = (r * s + u) * 4,
                x = i[w],
                b = i[w + 1],
                E = i[w + 2];
              let T = 0,
                D = 1 / 0;
              for (let A = 0; A < a.length; A++) {
                const V = a[A],
                  m = (x - V.r) ** 2 + (b - V.g) ** 2 + (E - V.b) ** 2;
                m < D && ((D = m), (T = A));
              }
              const I = a[T];
              ((i[w] = I.r), (i[w + 1] = I.g), (i[w + 2] = I.b), (i[w + 3] = 255));
            }
        ctx.putImageData(imageData, 0, 0);
      }
      const ditherPreviewCanvasEl = this.$refs.ditherPreviewCanvas;
      ((ditherPreviewCanvasEl.width = 300), (ditherPreviewCanvasEl.height = 300));
      const ctx2 = ditherPreviewCanvasEl.getContext("2d");
      ((ctx2.imageSmoothingEnabled = false), ctx2.drawImage(canvas, 0, 0, 300, 300));
    },
    onPaletteDropdownOpen() {
      ((this.palettePreviewVisible = true),
        (this.previewImage = this.createPreviewImage()),
        (this.tempPalette = [...this.palette]),
        this.$nextTick(() => {
          (this.positionPreview("palettePreviewCanvas", "paletteContainer"),
            this.renderPalettePreview(this.selectedPaletteMethod));
        }));
    },
    onPaletteDropdownClose() {
      ((this.palettePreviewVisible = false),
        (this.previewImage = null),
        (this.tempPalette = null),
        this.paletteCache.clear());
    },
    onPaletteMethodHover(e) {
      this.palettePreviewVisible && this.previewImage && this.renderPalettePreview(e);
    },
    onPaletteMethodLeave() {
      this.palettePreviewVisible && this.previewImage && this.renderPalettePreview(this.selectedPaletteMethod);
    },
    async renderPalettePreview(e) {
      if (!this.previewImage || !this.$refs.palettePreviewCanvas) return;
      const t = this.palette.length,
        l = `${e}-${t}-${this.previewImage.width}-${this.previewImage.height}`;
      if (this.paletteCache.has(l)) {
        const a = this.paletteCache.get(l);
        this.applyPaletteToPreview(a);
        return;
      }
      const ctx = this.previewImage.getContext("2d");
      if (!ctx) return;
      const i = ctx.getImageData(0, 0, this.previewImage.width, this.previewImage.height).data,
        s = this.samplePixels(i, 1e4, this.previewImage.width, this.previewImage.height);
      await new Promise((a) => setTimeout(a, 0));
      let n;
      switch (e) {
        case "K-Means":
          n = this.kMeansClustering(s, t);
          break;
        case "Histogram":
          n = this.histogramColorSelection(s, t);
          break;
        case "Median Cut":
          n = this.medianCutColorSelection(s, t);
          break;
        case "Extreme":
          n = this.extremeColorSelection(s, t);
          break;
        case "Pronounced":
          n = this.pronouncedColorSelection(s, t);
          break;
        case "Varied":
          n = this.variedColorSelection(s, t);
          break;
        case "Distant":
          n = this.distantColorSelection(s, t);
          break;
        case "Contrasting":
          n = this.contrastingColorSelection(s, t);
          break;
        case "Hue Clustering":
          n = this.hueClusteringColorSelection(s, t);
          break;
        default:
          n = this.kMeansClustering(s, t);
      }
      (this.paletteCache.set(l, n), this.applyPaletteToPreview(n));
    },
    applyPaletteToPreview(e) {
      if (!this.previewImage || !this.$refs.palettePreviewCanvas) return;
      const t = e.map((d) => ({
          r: d[0],
          g: d[1],
          b: d[2],
        })),
        l = this.thresholds.map((d) => d / 100),
        ctx = this.previewImage.getContext("2d").getImageData(0, 0, this.previewImage.width, this.previewImage.height);
      this.applyPaletteWithDitheringToImageData(ctx, t, l, this.selectedDitheringMethod);
      const canvas = document.createElement("canvas");
      ((canvas.width = this.previewImage.width),
        (canvas.height = this.previewImage.height),
        canvas.getContext("2d").putImageData(ctx, 0, 0));
      const palettePreviewCanvasEl = this.$refs.palettePreviewCanvas;
      ((palettePreviewCanvasEl.width = 300), (palettePreviewCanvasEl.height = 300));
      const ctx2 = palettePreviewCanvasEl.getContext("2d");
      ctx2.imageSmoothingEnabled = false;
      const c = Math.min(300 / canvas.width, 300 / canvas.height),
        v = canvas.width * c,
        p = canvas.height * c,
        h = (300 - v) / 2,
        k = (300 - p) / 2;
      ((ctx2.fillStyle = "#fff"), ctx2.fillRect(0, 0, 300, 300), ctx2.drawImage(canvas, h, k, v, p));
    },
    applyPaletteWithDitheringToImageData(e, t, l, o) {
      const i = e.data,
        s = e.width,
        n = e.height,
        a = o,
        c = this.ditherFactors;
      if (a === "Stretch") {
        const p = c.stretch || 1;
        let h, k;
        p >= 0 ? ((h = 1), (k = 1 + p)) : ((h = 1 + Math.abs(p)), (k = 1));
        const pixels = new Uint8ClampedArray(i.length);
        pixels.set(i);
        for (let r = 0; r < n; r += k)
          for (let u = 0; u < s; u += h) {
            const w = Math.min(u + h, s),
              x = Math.min(r + k, n);
            let b = 0,
              E = 0,
              T = 0,
              D = 0;
            for (let F = r; F < x; F++)
              for (let L = u; L < w; L++) {
                const B = (F * s + L) * 4;
                ((b += i[B]), (E += i[B + 1]), (T += i[B + 2]), D++);
              }
            const I = b / D,
              A = E / D,
              V = T / D,
              m = (I + A + V) / (3 * 255);
            let f = 0,
              y = 1 / 0;
            for (let F = 0; F < t.length; F++) {
              const L = t[F],
                B = (I - L.r) ** 2 + (A - L.g) ** 2 + (V - L.b) ** 2;
              B < y && ((y = B), (f = F));
            }
            const C = t[f],
              P = l[f];
            for (let F = r; F < x; F++)
              for (let L = u; L < w; L++) {
                const B = (F * s + L) * 4;
                m <= P
                  ? ((pixels[B] = C.r), (pixels[B + 1] = C.g), (pixels[B + 2] = C.b), (pixels[B + 3] = 255))
                  : (pixels[B + 3] = 0);
              }
          }
        i.set(pixels);
        return;
      }
      const v = {
        Bayer_2x2: [
          [0, 2],
          [3, 1],
        ],
        Bayer_4x4: [
          [0, 8, 2, 10],
          [12, 4, 14, 6],
          [3, 11, 1, 9],
          [15, 7, 13, 5],
        ],
        Bayer_8x8: [
          [0, 32, 8, 40, 2, 34, 10, 42],
          [48, 16, 56, 24, 50, 18, 58, 26],
          [12, 44, 4, 36, 14, 46, 6, 38],
          [60, 28, 52, 20, 62, 30, 54, 22],
          [3, 35, 11, 43, 1, 33, 9, 41],
          [51, 19, 59, 27, 49, 17, 57, 25],
          [15, 47, 7, 39, 13, 45, 5, 37],
          [63, 31, 55, 23, 61, 29, 53, 21],
        ],
        Clustered_4x4: [
          [12, 5, 6, 13],
          [4, 0, 1, 7],
          [11, 3, 2, 8],
          [15, 10, 9, 14],
        ],
      };
      if (a === "Random" || v[a])
        for (let p = 0; p < n; p++)
          for (let h = 0; h < s; h++) {
            const k = (p * s + h) * 4,
              d = i[k],
              r = i[k + 1],
              u = i[k + 2],
              w = (d + r + u) / (3 * 255);
            let x = 0;
            if (a === "Random") x = (Math.random() - 0.5) * 32;
            else {
              const m = v[a],
                f = m.length;
              x = (m[p % f][h % f] / (f * f) - 0.5) * 64;
            }
            const b = Math.max(0, Math.min(255, d + x)),
              E = Math.max(0, Math.min(255, r + x)),
              T = Math.max(0, Math.min(255, u + x));
            let D = 0,
              I = 1 / 0;
            for (let m = 0; m < t.length; m++) {
              const f = t[m],
                y = (b - f.r) ** 2 + (E - f.g) ** 2 + (T - f.b) ** 2;
              y < I && ((I = y), (D = m));
            }
            const A = t[D],
              V = l[D];
            w <= V ? ((i[k] = A.r), (i[k + 1] = A.g), (i[k + 2] = A.b), (i[k + 3] = 255)) : (i[k + 3] = 0);
          }
      else if (a === "Floyd-Steinberg" || a === "Atkinson" || a === "Jarvis-Judice-Ninke" || a === "Stucki") {
        const p = c[a.toLowerCase().replace(/[\- ]/g, "")] || 1,
          h = (k, d, r, u, w, x) => {
            if (d < 0 || r < 0 || d >= s || r >= n) return;
            const b = (r * s + d) * 4;
            ((k[b] = Math.min(255, Math.max(0, k[b] + u))),
              (k[b + 1] = Math.min(255, Math.max(0, k[b + 1] + w))),
              (k[b + 2] = Math.min(255, Math.max(0, k[b + 2] + x))));
          };
        for (let k = 0; k < n; k++)
          for (let d = 0; d < s; d++) {
            const r = (k * s + d) * 4,
              u = i[r],
              w = i[r + 1],
              x = i[r + 2],
              b = (u + w + x) / (3 * 255);
            let E = 0,
              T = 1 / 0;
            for (let f = 0; f < t.length; f++) {
              const y = t[f],
                C = (u - y.r) ** 2 + (w - y.g) ** 2 + (x - y.b) ** 2;
              C < T && ((T = C), (E = f));
            }
            const D = t[E],
              I = l[E];
            b <= I ? ((i[r] = D.r), (i[r + 1] = D.g), (i[r + 2] = D.b), (i[r + 3] = 255)) : (i[r + 3] = 0);
            const A = u - D.r,
              V = w - D.g,
              m = x - D.b;
            switch (a) {
              case "Floyd-Steinberg":
                (h(i, d + 1, k, ((A * 7) / 16) * p, ((V * 7) / 16) * p, ((m * 7) / 16) * p),
                  h(i, d - 1, k + 1, ((A * 3) / 16) * p, ((V * 3) / 16) * p, ((m * 3) / 16) * p),
                  h(i, d, k + 1, ((A * 5) / 16) * p, ((V * 5) / 16) * p, ((m * 5) / 16) * p),
                  h(i, d + 1, k + 1, ((A * 1) / 16) * p, ((V * 1) / 16) * p, ((m * 1) / 16) * p));
                break;
              case "Atkinson":
                [
                  [1, 0],
                  [2, 0],
                  [-1, 1],
                  [0, 1],
                  [1, 1],
                  [0, 2],
                ].forEach(([f, y]) => h(i, d + f, k + y, (A / 8) * p, (V / 8) * p, (m / 8) * p));
                break;
              case "Jarvis-Judice-Ninke":
                [
                  [1, 0, 7],
                  [2, 0, 5],
                  [-2, 1, 3],
                  [-1, 1, 5],
                  [0, 1, 7],
                  [1, 1, 5],
                  [2, 1, 3],
                  [-2, 2, 1],
                  [-1, 2, 3],
                  [0, 2, 5],
                  [1, 2, 3],
                  [2, 2, 1],
                ].forEach(([f, y, C]) =>
                  h(i, d + f, k + y, ((A * C) / 48) * p, ((V * C) / 48) * p, ((m * C) / 48) * p),
                );
                break;
              case "Stucki":
                [
                  [1, 0, 8],
                  [2, 0, 4],
                  [-2, 1, 2],
                  [-1, 1, 4],
                  [0, 1, 8],
                  [1, 1, 4],
                  [2, 1, 2],
                  [-2, 2, 1],
                  [-1, 2, 2],
                  [0, 2, 4],
                  [1, 2, 2],
                  [2, 2, 1],
                ].forEach(([f, y, C]) =>
                  h(i, d + f, k + y, ((A * C) / 42) * p, ((V * C) / 42) * p, ((m * C) / 42) * p),
                );
                break;
            }
          }
      } else
        for (let p = 0; p < n; p++)
          for (let h = 0; h < s; h++) {
            const k = (p * s + h) * 4,
              d = i[k],
              r = i[k + 1],
              u = i[k + 2],
              w = (d + r + u) / (3 * 255);
            let x = 0,
              b = 1 / 0;
            for (let D = 0; D < t.length; D++) {
              const I = t[D],
                A = (d - I.r) ** 2 + (r - I.g) ** 2 + (u - I.b) ** 2;
              A < b && ((b = A), (x = D));
            }
            const E = t[x],
              T = l[x];
            w <= T ? ((i[k] = E.r), (i[k + 1] = E.g), (i[k + 2] = E.b), (i[k + 3] = 255)) : (i[k + 3] = 0);
          }
    },
    switchMode(e) {
      if (e === "ascii") return this.$router.push("/ascii");
      if (e === "motion") return this.$router.push("/motion");
      ((this.currentMode = e), e === "blackwhite" ? this.$router.push("/") : this.$router.push("/color"));
    },
    toggleEditPalettes() {
      this.editPalettesModalVisible = true;
    },
    openBatchProcessor() {
      this.batchProcessorVisible = true;
    },
    handleBatchProcessComplete(e) {
      this.$q.notify({
        color: "grey-8",
        message: `Batch processing completed! ${e.results.length} files processed, ${e.creditsUsed} credits used.`,
      });
    },
    async processFileForBatch(e, t) {
      return new Promise((l, o) => {
        const reader = new FileReader();
        ((reader.onload = async (s) => {
          try {
            const img = new Image();
            ((img.onload = async () => {
              try {
                const a = this.originalImage,
                  c = this.croppedArea,
                  canvas = document.createElement("canvas"),
                  ctx = canvas.getContext("2d");
                ((canvas.width = img.width),
                  (canvas.height = img.height),
                  (ctx.fillStyle = "white"),
                  ctx.fillRect(0, 0, canvas.width, canvas.height),
                  ctx.drawImage(img, 0, 0));
                const img2 = new Image();
                ((img2.onload = async () => {
                  try {
                    ((this.originalImage = img2),
                      (this.croppedArea = {
                        x: 0,
                        y: 0,
                        width: img2.width,
                        height: img2.height,
                      }),
                      this.autoGeneratePalette && this.generatePaletteFromImage(),
                      await this.updateDisplayImage(true));
                    let k;
                    if (t === "svg") k = await this.enlargeAndVectorize(false);
                    else {
                      const canvasEl = this.$refs.canvas,
                        r = canvasEl.width / canvasEl.height,
                        u = this.pngSize,
                        [w, x] =
                          canvasEl.width < canvasEl.height ? [u, u * (canvasEl.height / canvasEl.width)] : [u * r, u],
                        canvas2 = document.createElement("canvas"),
                        ctx2 = canvas2.getContext("2d");
                      ((canvas2.width = Math.round(w)),
                        (canvas2.height = Math.round(x)),
                        (ctx2.imageSmoothingEnabled = false),
                        ctx2.drawImage(
                          canvasEl,
                          0,
                          0,
                          canvasEl.width,
                          canvasEl.height,
                          0,
                          0,
                          canvas2.width,
                          canvas2.height,
                        ));
                      const T = this.highDpi ? 300 : 72;
                      if (t === "jpeg") {
                        const dataUrl = canvas2.toDataURL("image/jpeg", 0.9);
                        k = setJpegDpi(dataUrl, T);
                      } else {
                        const dataUrl = canvas2.toDataURL("image/png");
                        k = setPngDpi(dataUrl, T);
                      }
                    }
                    ((this.originalImage = a),
                      (this.croppedArea = c),
                      l({
                        name: e.name,
                        originalName: e.name,
                        processedData: k,
                        type: this.getFileType(e.name),
                      }));
                  } catch (error) {
                    ((this.originalImage = a), (this.croppedArea = c), o(error));
                  }
                }),
                  (img2.src = canvas.toDataURL()));
              } catch (error) {
                o(error);
              }
            }),
              (img.onerror = () => o(new Error("Invalid image file"))),
              (img.src = s.target.result));
          } catch (error) {
            o(error);
          }
        }),
          (reader.onerror = () => o(new Error("Failed to read file"))),
          reader.readAsDataURL(e));
      });
    },
    getFileType(e) {
      return e.toLowerCase().substring(e.lastIndexOf(".") + 1);
    },
    togglePresetPalettes() {
      this.showPresetPalettes = !this.showPresetPalettes;
    },
    onDitherMethodChange() {
      this.resizeAndBinarizeImage();
    },
    onPaletteMethodChange() {
      this.generatePaletteFromImage();
    },
    onManualEdit() {
      ((this.isManualEdit = true), this.resizeAndBinarizeImage());
    },
    updateColor(e, t) {
      ((this.palette[e] = t), (this.isManualEdit = true), this.resizeAndBinarizeImage());
    },
    updatePalette(e) {
      ((this.palette = e),
        (this.thresholds = Array(e.length).fill(100)),
        (this.isManualEdit = true),
        this.resizeAndBinarizeImage());
    },
    selectPreset(e) {
      this.selectedPresetIndex = e;
      const t = this.presetPalettes[e],
        l = this.palette.length,
        o = (i, s) =>
          s >= i.length
            ? i.slice(0, s)
            : Array.from(
                {
                  length: s,
                },
                (n, a) => i[Math.round((a * (i.length - 1)) / (s - 1))],
              );
      ((this.palette = o(t.colors, l)),
        (this.thresholds = Array(l).fill(100)),
        (this.isManualEdit = true),
        this.resizeAndBinarizeImage());
    },
    importPalette() {
      const e = new RegExp(
          "(?<![\\w#])#?[0-9a-fA-F]{3}(?![0-9a-fA-F])|(?<![\\w#])#?[0-9a-fA-F]{6}(?![0-9a-fA-F])",
          "g",
        ),
        l = (this.importPaletteText.match(e) || [])
          .map((o) => (o.startsWith("#") ? o : `#${o}`))
          .filter((o) => /^#[0-9a-fA-F]{3}$|^#[0-9a-fA-F]{6}$/.test(o));
      ((this.palette = l),
        (this.thresholds = Array(this.palette.length).fill(100)),
        (this.importPaletteDialogVisible = false),
        (this.selectedPresetIndex = -1),
        (this.isManualEdit = true),
        this.resizeAndBinarizeImage());
    },
    addColor() {
      let e = "#FFFFFF";
      if (this.palette.length) {
        const t = this.hexToRgb(this.palette[this.palette.length - 1]);
        if (this.palette.length === 1) {
          const [l, o, i] = this.rgbToHsl(t.r, t.g, t.b),
            s = {
              h: (l + 180) % 360,
              s: o,
              l: i,
            };
          e = this.rgbToHex(this.hslToRgb(s.h, s.s, s.l));
        } else if (this.palette.length < 4) {
          const l = this.hexToRgb(this.palette[this.palette.length - 2]),
            o = {
              r: Math.round((t.r + l.r) / 2),
              g: Math.round((t.g + l.g) / 2),
              b: Math.round((t.b + l.b) / 2),
            };
          e = this.rgbToHex(o);
        } else {
          let l = this.palette.reduce(
            (o, i) => {
              const s = this.hexToRgb(i);
              return ((o.r += s.r), (o.g += s.g), (o.b += s.b), o);
            },
            {
              r: 0,
              g: 0,
              b: 0,
            },
          );
          ((l.r = Math.round(l.r / this.palette.length)),
            (l.g = Math.round(l.g / this.palette.length)),
            (l.b = Math.round(l.b / this.palette.length)),
            (e = this.rgbToHex({
              r: l.r,
              g: l.g,
              b: l.b,
            })));
        }
      }
      (this.palette.push(e), this.thresholds.push(100), (this.selectedPresetIndex = -1), this.onManualEdit());
    },
    removeColor(e) {
      this.palette.length > 1 &&
        (this.palette.splice(e, 1),
        this.thresholds.splice(e, 1),
        (this.selectedPresetIndex = -1),
        this.resizeAndBinarizeImage());
    },
    hslToRgb(e, t, l) {
      ((e /= 360), (t /= 100), (l /= 100));
      const o = (a, c, v) => (
        v < 0 && (v += 1),
        v > 1 && (v -= 1),
        v < 1 / 6 ? a + (c - a) * 6 * v : v < 1 / 2 ? c : v < 2 / 3 ? a + (c - a) * (2 / 3 - v) * 6 : a
      );
      let i, s, n;
      if (t === 0) i = s = n = l;
      else {
        const a = l < 0.5 ? l * (1 + t) : l + t - l * t,
          c = 2 * l - a;
        ((i = o(c, a, e + 1 / 3)), (s = o(c, a, e)), (n = o(c, a, e - 1 / 3)));
      }
      return [Math.round(i * 255), Math.round(s * 255), Math.round(n * 255)];
    },
    rgbToHsl(e, t, l) {
      ((e /= 255), (t /= 255), (l /= 255));
      const o = Math.max(e, t, l),
        i = Math.min(e, t, l);
      let s,
        n,
        a = (o + i) / 2;
      if (o === i) s = n = 0;
      else {
        const c = o - i;
        switch (((n = a > 0.5 ? c / (2 - o - i) : c / (o + i)), o)) {
          case e:
            s = (t - l) / c + (t < l ? 6 : 0);
            break;
          case t:
            s = (l - e) / c + 2;
            break;
          case l:
            s = (e - t) / c + 4;
            break;
        }
        s /= 6;
      }
      return [s * 360, n * 100, a * 100];
    },
    hexToRgb(e) {
      const t = parseInt(e.slice(1), 16);
      return {
        r: (t >> 16) & 255,
        g: (t >> 8) & 255,
        b: t & 255,
      };
    },
    rgbToHex(e) {
      const { r, g, b } = typeof e == "string" ? this.hexToRgb(e) : e,
        i = Math.max(0, Math.min(255, Math.round(r || 0))),
        s = Math.max(0, Math.min(255, Math.round(g || 0))),
        n = Math.max(0, Math.min(255, Math.round(b || 0)));
      return "#" + ((1 << 24) + (i << 16) + (s << 8) + n).toString(16).slice(1).toUpperCase();
    },
    rgbToLab(e, t, l) {
      ((e = e / 255),
        (t = t / 255),
        (l = l / 255),
        (e = e > 0.04045 ? Math.pow((e + 0.055) / 1.055, 2.4) : e / 12.92),
        (t = t > 0.04045 ? Math.pow((t + 0.055) / 1.055, 2.4) : t / 12.92),
        (l = l > 0.04045 ? Math.pow((l + 0.055) / 1.055, 2.4) : l / 12.92),
        (e *= 100),
        (t *= 100),
        (l *= 100));
      let o = e * 0.4124 + t * 0.3576 + l * 0.1805,
        i = e * 0.2126 + t * 0.7152 + l * 0.0722,
        s = e * 0.0193 + t * 0.1192 + l * 0.9505;
      return (
        (o /= 95.047),
        (i /= 100),
        (s /= 108.883),
        (o = o > 0.008856 ? Math.pow(o, 1 / 3) : 7.787 * o + 16 / 116),
        (i = i > 0.008856 ? Math.pow(i, 1 / 3) : 7.787 * i + 16 / 116),
        (s = s > 0.008856 ? Math.pow(s, 1 / 3) : 7.787 * s + 16 / 116),
        [116 * i - 16, 500 * (o - i), 200 * (i - s)]
      );
    },
    labToRgb(e, t, l) {
      let o = (e + 16) / 116,
        i = t / 500 + o,
        s = o - l / 200;
      ((i = i > 0.206897 ? i ** 3 : (i - 16 / 116) / 7.787),
        (o = o > 0.206897 ? o ** 3 : (o - 16 / 116) / 7.787),
        (s = s > 0.206897 ? s ** 3 : (s - 16 / 116) / 7.787),
        (i *= 95.047),
        (o *= 100),
        (s *= 108.883),
        (i /= 100),
        (o /= 100),
        (s /= 100));
      let n = i * 3.2406 + o * -1.5372 + s * -0.4986,
        a = i * -0.9689 + o * 1.8758 + s * 0.0415,
        c = i * 0.0557 + o * -0.204 + s * 1.057;
      return (
        (n = n > 0.0031308 ? 1.055 * n ** (1 / 2.4) - 0.055 : 12.92 * n),
        (a = a > 0.0031308 ? 1.055 * a ** (1 / 2.4) - 0.055 : 12.92 * a),
        (c = c > 0.0031308 ? 1.055 * c ** (1 / 2.4) - 0.055 : 12.92 * c),
        [
          Math.max(0, Math.min(255, Math.round(n * 255))),
          Math.max(0, Math.min(255, Math.round(a * 255))),
          Math.max(0, Math.min(255, Math.round(c * 255))),
        ]
      );
    },
    getLuminance(e, t, l) {
      const o = [e, t, l].map((i) => ((i /= 255), i <= 0.03928 ? i / 12.92 : Math.pow((i + 0.055) / 1.055, 2.4)));
      return o[0] * 0.2126 + o[1] * 0.7152 + o[2] * 0.0722;
    },
    contrastRatio(e, t) {
      const l = this.getLuminance(...e),
        o = this.getLuminance(...t),
        i = Math.max(l, o),
        s = Math.min(l, o);
      return (i + 0.05) / (s + 0.05);
    },
    sobelEdgeDetection(e, t, l) {
      const o = e.data,
        pixels = new Uint8ClampedArray(t * l);
      for (let s = 1; s < l - 1; s++)
        for (let n = 1; n < t - 1; n++) {
          const a =
              -o[(s - 1) * t * 4 + (n - 1) * 4] +
              o[(s - 1) * t * 4 + (n + 1) * 4] +
              -2 * o[s * t * 4 + (n - 1) * 4] +
              2 * o[s * t * 4 + (n + 1) * 4] +
              -o[(s + 1) * t * 4 + (n - 1) * 4] +
              o[(s + 1) * t * 4 + (n + 1) * 4],
            c =
              -o[(s - 1) * t * 4 + (n - 1) * 4] -
              2 * o[(s - 1) * t * 4 + n * 4] -
              o[(s - 1) * t * 4 + (n + 1) * 4] +
              o[(s + 1) * t * 4 + (n - 1) * 4] +
              2 * o[(s + 1) * t * 4 + n * 4] +
              o[(s + 1) * t * 4 + (n + 1) * 4];
          pixels[s * t + n] = Math.sqrt(a * a + c * c) > 100 ? 255 : 0;
        }
      return pixels;
    },
    loadContent() {
      this.$api.get("/admin/content.php").then((e) => {
        this.tabsContent = e.data.tabsContent;
      });
    },
    openCreditModal() {
      ((this.creditModalVisible = true), this.refreshCredits());
    },
    closeCreditModal() {
      ((this.creditModalVisible = false), this.refreshCredits());
    },
    async logout() {
      (await auth.signOut(), this.clearUser());
    },
    async applyCode() {
      const e = await this.applyCreditCode(this.creditCode);
      (this.$q.notify({
        color: "grey-8",
        message: "Credits added successfully! " + e,
      }),
        (this.creditModalVisible = false));
    },
    async buyCredits() {
      if (!this.projectPageLink)
        try {
          this.projectPageLink = await this.$store.dispatch("getSetting", "project_page");
        } catch (error) {
          (console.error("Error loading project_page:", error),
            (this.projectPageLink = FALLBACK_SHOP_URL));
        }
      window.open(this.projectPageLink, "_blank");
    },
    goToGumroad() {
      window.open(FALLBACK_SHOP_URL, "_blank");
    },
    async openBatchAccessModal() {
      this.batchAccessModalVisible = true;
      try {
        this.projectSocialLink = await this.$store.dispatch("getSetting", "project_social");
      } catch (error) {
        (console.error("Error loading project_social:", error), (this.projectSocialLink = "#"));
      }
    },
    closeBatchAccessModal() {
      ((this.batchAccessModalVisible = false), (this.batchCode = ""));
    },
    async applyBatchCode() {
      try {
        const e = await this.$store.dispatch("getSetting", "batchpass");
        if (this.batchCode !== e) {
          this.$q.notify({
            type: "negative",
            message: "Invalid code. Please try again.",
          });
          return;
        }
        (await this.$store.dispatch("updateUserBatch", {
          uid: this.user.uid,
          batchValue: 1,
        }),
          this.$q.notify({
            color: "grey-8",
            message: "Batch access granted! You can now use batch processing.",
          }),
          (this.batchAccessModalVisible = false),
          (this.batchCode = ""),
          await this.refreshUser(),
          this.$forceUpdate());
      } catch (error) {
        this.$q.notify({
          type: "negative",
          message: error.message || "Failed to apply batch code.",
        });
      }
    },
    openLoginModal() {
      this.loginModalVisible = true;
    },
    async loginWithGoogle() {
      try {
        const t = (await signInWithPopup(auth, provider)).user;
        if (!t || !t.email || !t.displayName || !t.uid) throw new Error("Missing user information");
        ((this.loginModalVisible = false), (this.limitReachedDialog = false));
      } catch (error) {
        (console.error("Login error:", error),
          this.$q.notify({
            type: "negative",
            message: "Login failed. Please try again.",
          }));
      }
    },
    async downloadForCoins() {
      if (!this.user || !this.user.uid || typeof this.user.await == "undefined") {
        this.openLoginModal();
        return;
      }
      const e = this.getDownloadPrice("svg");
      if (this.user.credits < e) {
        this.$q.notify({
          message: `Not enough credits. You need ${e} credit${e > 1 ? "s" : ""}, but you have ${this.user.credits}`,
          color: "negative",
          position: "top",
          timeout: 3e3,
        });
        return;
      }
      try {
        this.isLoading = true;
        for (let t = 0; t < e; t++)
          await this.decreaseCredits({
            uid: this.user.uid,
            awaitTime: this.user.await,
          });
        (await this.refreshCredits(this.user.uid),
          await new Promise((t) => setTimeout(t, this.user.await)),
          this.enlargeAndVectorize());
      } catch (error) {
        (console.error("Error in downloadForCoins:", error),
          this.$q.notify({
            type: "negative",
            message: "An error occurred.",
          }));
      } finally {
        this.isLoading = false;
      }
    },
    triggerFileInput() {
      this.$refs.fileInput.click();
    },
    handleFileInput(e) {
      const t = Array.from(e.target.files);
      t.length > 0 && this.processFiles(t);
    },
    handleDrop(e) {
      e.preventDefault();
      const t = Array.from(e.dataTransfer.files);
      t.length > 0 && this.processFiles(t);
    },
    processFiles(e) {
      const t = e.filter((l) => l.type.startsWith("image/"));
      if (t.length === 0) {
        this.$q.notify({
          type: "negative",
          message: "No image files found",
        });
        return;
      }
      t.length === 1
        ? this.loadImageFromFile(t[0])
        : (this.loadImageFromFile(t[0]),
          this.shouldShowBatch && this.user && this.hasBatchAccess
            ? this.$nextTick(() => {
                var l;
                ((this.batchProcessorVisible = true),
                  (l = this.$refs.batchProcessor) == null || l.processSelectedFiles(t));
              })
            : this.shouldShowBatch
              ? this.$q.notify({
                  type: "info",
                  message: `${t.length} files dropped. First file loaded into editor. Batch processing requires access.`,
                })
              : this.$q.notify({
                  type: "info",
                  message: "Batch processing is currently disabled",
                }));
    },
    loadImageFromFile(e) {
      const reader = new FileReader();
      ((reader.onload = (l) => {
        const img = new Image();
        ((img.onload = () => (this.adoptUpload(img, e.name), this.setImage(img))), (img.src = l.target.result));
      }),
        reader.readAsDataURL(e));
    },
    drawCanvas(e) {
      const canvasEl = this.$refs.canvas,
        ctx = canvasEl.getContext("2d");
      ((ctx.imageSmoothingEnabled = false),
        (canvasEl.width = e.width),
        (canvasEl.height = e.height),
        ctx.clearRect(0, 0, canvasEl.width, canvasEl.height),
        ctx.drawImage(e, 0, 0, canvasEl.width, canvasEl.height),
        (this.displayedWidth = canvasEl.width),
        (this.displayedHeight = canvasEl.height));
    },
    resizeAndBinarizeImage() {
      this.updateDisplayImage(true).then(() => {});
    },
    updateDisplayImage(e = true) {
      return new Promise((t) => {
        if (!this.originalImage || !this.croppedArea.width || !this.croppedArea.height) {
          t();
          return;
        }
        const { x, y, width, height } = this.croppedArea,
          n = this.resolution,
          a = (height / width) * n,
          canvas = document.createElement("canvas"),
          ctx = canvas.getContext("2d");
        ((ctx.imageSmoothingEnabled = false),
          (canvas.width = n),
          (canvas.height = a),
          ctx.clearRect(0, 0, canvas.width, canvas.height),
          this.blurAmount > 0 && (ctx.filter = `blur(${this.blurAmount}px)`),
          ctx.drawImage(this.originalImage, x, y, width, height, 0, 0, n, a),
          this.blurAmount > 0 && (ctx.filter = "none"));
        const img = new Image();
        ((img.src = canvas.toDataURL()),
          (img.onload = () => {
            ((this.displayImage = img),
              this.drawCanvas(this.displayImage),
              e && this.applyDithering(),
              this.adjustCanvasSize(),
              t());
          }));
      });
    },
    adjustCanvasSize() {
      const canvasEl = this.$refs.canvas,
        t = canvasEl.parentNode,
        l = canvasEl.width / canvasEl.height,
        o = t.clientWidth - 40,
        i = t.clientHeight - 40;
      o / i > l
        ? ((canvasEl.style.width = "auto"),
          (canvasEl.style.height = "100%"),
          (canvasEl.style.maxHeight = `${i}px`),
          (canvasEl.style.maxWidth = "none"))
        : ((canvasEl.style.width = "100%"),
          (canvasEl.style.height = "auto"),
          (canvasEl.style.maxWidth = `${o}px`),
          (canvasEl.style.maxHeight = "none"));
    },
    samplePixels(e, t, l, o) {
      const i = [],
        s = Math.max(1, Math.floor(e.length / 4 / t));
      for (let n = 0; n < e.length; n += 4 * s) i.push([e[n], e[n + 1], e[n + 2]]);
      return i;
    },
    generatePaletteFromImage() {
      if (!this.originalImage) return;
      this.isAutoGenerating = true;
      const canvas = document.createElement("canvas");
      ((canvas.width = this.originalImage.width), (canvas.height = this.originalImage.height));
      const ctx = canvas.getContext("2d");
      ctx.drawImage(this.originalImage, 0, 0);
      const l = ctx.getImageData(0, 0, canvas.width, canvas.height).data,
        o = this.samplePixels(l, 1e4, canvas.width, canvas.height),
        i = Math.min(8, this.palette.length || 3);
      let s;
      switch (this.selectedPaletteMethod) {
        case "K-Means":
          s = this.kMeansClustering(o, i);
          break;
        case "Histogram":
          s = this.histogramColorSelection(o, i);
          break;
        case "Median Cut":
          s = this.medianCutColorSelection(o, i);
          break;
        case "Extreme":
          s = this.extremeColorSelection(o, i);
          break;
        case "Pronounced":
          s = this.pronouncedColorSelection(o, i);
          break;
        case "Varied":
          s = this.variedColorSelection(o, i);
          break;
        case "Distant":
          s = this.distantColorSelection(o, i);
          break;
        case "Contrasting":
          s = this.contrastingColorSelection(o, i);
          break;
        case "Hue Clustering":
          s = this.hueClusteringColorSelection(o, i);
          break;
        default:
          s = this.kMeansClustering(o, i);
      }
      ((this.palette = s.map((n) =>
        this.rgbToHex({
          r: n[0],
          g: n[1],
          b: n[2],
        }),
      )),
        (this.thresholds = Array(this.palette.length).fill(100)),
        (this.selectedPresetIndex = -1),
        (this.isAutoGenerating = false),
        this.resizeAndBinarizeImage());
    },
    kMeansClustering(e, t) {
      const l = e.map((a) => ({
          lab: this.rgbToLab(...a),
          rgb: a,
        })),
        o = Math.max(1, Math.floor(l.length / t));
      let i = [];
      for (let a = 0; a < t && a * o < l.length; a++) i.push(l[a * o].lab.slice());
      let s, n;
      for (
        let a = 0;
        a < 30 &&
        ((s = Array(t)
          .fill()
          .map(() => ({
            sum: [0, 0, 0],
            count: 0,
          }))),
        (n = false),
        l.forEach((c) => {
          const v = i.map((h) => Math.hypot(c.lab[0] - h[0], c.lab[1] - h[1], c.lab[2] - h[2])),
            p = v.indexOf(Math.min(...v));
          ((s[p].sum[0] += c.lab[0]), (s[p].sum[1] += c.lab[1]), (s[p].sum[2] += c.lab[2]), s[p].count++);
        }),
        (i = i.map((c, v) => {
          if (!s[v].count) return c;
          const p = s[v].sum.map((h) => h / s[v].count);
          return (Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) > 0.001 && (n = true), p);
        })),
        !!n);
        a++
      );
      return i.map((a) => this.labToRgb(...a));
    },
    histogramColorSelection(e, t) {
      const l = new Map();
      return (
        e.forEach((i) => {
          const s = `${i[0] >> 3},${i[1] >> 3},${i[2] >> 3}`;
          l.set(s, (l.get(s) || 0) + 1);
        }),
        Array.from(l.entries())
          .sort((i, s) => s[1] - i[1])
          .slice(0, t)
          .map(([i]) => i.split(",").map((s) => s << 3))
      );
    },
    medianCutColorSelection(e, t) {
      const l = [
        {
          pixels: e,
        },
      ];
      for (; l.length < t;) {
        let o = l.reduce((a, c) => (c.pixels.length > a.pixels.length ? c : a), l[0]);
        if (o.pixels.length < 2) break;
        const i = ["r", "g", "b"].map((a, c) => {
            const v = o.pixels.map((p) => p[c]).sort((p, h) => p - h);
            return v[v.length - 1] - v[0];
          }),
          s = i.indexOf(Math.max(...i));
        o.pixels.sort((a, c) => a[s] - c[s]);
        const n = Math.floor(o.pixels.length / 2);
        l.splice(
          l.indexOf(o),
          1,
          {
            pixels: o.pixels.slice(0, n),
          },
          {
            pixels: o.pixels.slice(n),
          },
        );
      }
      return l
        .map((o) =>
          o.pixels
            .reduce((s, n) => [s[0] + n[0], s[1] + n[1], s[2] + n[2]], [0, 0, 0])
            .map((s) => Math.round(s / o.pixels.length)),
        )
        .slice(0, t);
    },
    extremeColorSelection(e, t) {
      const l = e.map((n) => {
          const [a, c, v] = this.rgbToHsl(...n);
          return {
            rgb: n,
            h: a,
            s: c,
            l: v,
          };
        }),
        o = [...l].sort((n, a) => a.l - n.l),
        i = [...l].sort((n, a) => a.s - n.s),
        s = [o[0], o[o.length - 1], i[0], i[i.length - 1]];
      return (
        t > 4 && s.push(o[Math.floor(o.length / 2)], i[Math.floor(i.length / 2)]),
        s.slice(0, t).map((n) => n.rgb)
      );
    },
    pronouncedColorSelection(e, t) {
      const l = e
          .map((i) => {
            const [s, n, a] = this.rgbToHsl(...i),
              c = n * (1 - Math.abs(a - 50) / 50);
            return {
              rgb: i,
              score: isNaN(c) ? 0 : c,
            };
          })
          .sort((i, s) => s.score - i.score),
        o = Math.max(1, Math.floor(l.length / t));
      return Array.from(
        {
          length: t,
        },
        (i, s) => l[Math.min(s * o, l.length - 1)].rgb,
      );
    },
    variedColorSelection(e, t) {
      const l = e.map((a) => {
          const [c, v, p] = this.rgbToHsl(...a);
          return {
            rgb: a,
            h: c,
            s: v,
            l: p,
          };
        }),
        o = Array(36)
          .fill()
          .map(() => []);
      l.forEach((a) => o[Math.floor(a.h / 10)].push(a));
      const i = o.filter((a) => a.length),
        s = [],
        n = Math.max(1, Math.floor(i.length / t));
      return (
        i.forEach((a, c) => {
          c % n === 0 && s.length < t && s.push(a.sort((v, p) => p.s - v.s)[0].rgb);
        }),
        s.slice(0, t)
      );
    },
    distantColorSelection(e, t) {
      const l = e.map((i) => ({
          rgb: i,
          lab: this.rgbToLab(...i),
        })),
        o = [l[0]];
      for (; o.length < t && l.length;) {
        let i = null,
          s = -1 / 0;
        if (
          (l.forEach((n) => {
            const a = Math.min(
              ...o.map((c) => Math.hypot(c.lab[0] - n.lab[0], c.lab[1] - n.lab[1], c.lab[2] - n.lab[2])),
            );
            a > s && ((s = a), (i = n));
          }),
          !i)
        )
          break;
        (o.push(i), l.splice(l.indexOf(i), 1));
      }
      return o.slice(0, t).map((i) => i.rgb);
    },
    contrastingColorSelection(e, t) {
      const o = e
          .map((s) => ({
            rgb: s,
            lab: this.rgbToLab(...s),
          }))
          .sort((s, n) => this.getLuminance(...n.rgb) - this.getLuminance(...s.rgb)),
        i = [o[0]];
      for (; i.length < t && o.length;) {
        let s = null,
          n = -1 / 0;
        if (
          (o.forEach((a) => {
            const c = Math.min(...i.map((v) => this.contrastRatio(v.rgb, a.rgb)));
            c > n && ((n = c), (s = a));
          }),
          !s)
        )
          break;
        (i.push(s), o.splice(o.indexOf(s), 1));
      }
      return i.slice(0, t).map((s) => s.rgb);
    },
    hueClusteringColorSelection(e, t) {
      const l = e.map((s) => {
          const [n, a, c] = this.rgbToHsl(...s);
          return {
            rgb: s,
            h: n,
            s: a,
            l: c,
          };
        }),
        o = Array(t)
          .fill()
          .map(() => []);
      return (
        l.forEach((s) => o[Math.floor((s.h / 360) * t)].push(s)),
        o
          .map((s) => (s.length ? s.sort((n, a) => a.s - n.s)[0].rgb : null))
          .filter(Boolean)
          .slice(0, t)
      );
    },
    addError(e, t, l, o, i, s, n) {
      const a = (l * o + t) * 4;
      ((e[a] = Math.max(0, Math.min(255, e[a] + i))),
        (e[a + 1] = Math.max(0, Math.min(255, e[a + 1] + s))),
        (e[a + 2] = Math.max(0, Math.min(255, e[a + 2] + n))));
    },
    applyDithering() {
      if (!this.displayImage) return;
      const canvasEl = this.$refs.canvas,
        ctx = canvasEl.getContext("2d");
      ((ctx.imageSmoothingEnabled = false), ctx.drawImage(this.displayImage, 0, 0));
      const imageData = ctx.getImageData(0, 0, canvasEl.width, canvasEl.height),
        o = imageData.data,
        i = canvasEl.width,
        s = canvasEl.height,
        n = this.palette.map((d) => this.hexToRgb(d)),
        a = this.thresholds.map((d) => d / 100),
        c = this.selectedDitheringMethod,
        v = this.ditherFactors;
      if (c === "Stretch") {
        const d = v.stretch || 1;
        let r, u;
        d >= 0 ? ((r = 1), (u = 1 + d)) : ((r = 1 + Math.abs(d)), (u = 1));
        const pixels = new Uint8ClampedArray(o.length);
        pixels.set(o);
        for (let x = 0; x < s; x += u)
          for (let b = 0; b < i; b += r) {
            const E = Math.min(b + r, i),
              T = Math.min(x + u, s);
            let D = 0,
              I = 0,
              A = 0,
              V = 0;
            for (let M = x; M < T; M++)
              for (let O = b; O < E; O++) {
                const U = (M * i + O) * 4;
                ((D += o[U]), (I += o[U + 1]), (A += o[U + 2]), V++);
              }
            const m = D / V,
              f = I / V,
              y = A / V,
              C = (m + f + y) / (3 * 255);
            let P = 0,
              F = 1 / 0;
            for (let M = 0; M < n.length; M++) {
              const O = n[M],
                U = (m - O.r) ** 2 + (f - O.g) ** 2 + (y - O.b) ** 2;
              U < F && ((F = U), (P = M));
            }
            const L = n[P],
              B = a[P];
            for (let M = x; M < T; M++)
              for (let O = b; O < E; O++) {
                const U = (M * i + O) * 4;
                C <= B
                  ? ((pixels[U] = L.r), (pixels[U + 1] = L.g), (pixels[U + 2] = L.b), (pixels[U + 3] = 255))
                  : (pixels[U + 3] = 0);
              }
          }
        (o.set(pixels), ctx.putImageData(imageData, 0, 0));
        return;
      }
      const p = {
        Bayer_2x2: [
          [0, 2],
          [3, 1],
        ],
        Bayer_4x4: [
          [0, 8, 2, 10],
          [12, 4, 14, 6],
          [3, 11, 1, 9],
          [15, 7, 13, 5],
        ],
        Bayer_8x8: [
          [0, 32, 8, 40, 2, 34, 10, 42],
          [48, 16, 56, 24, 50, 18, 58, 26],
          [12, 44, 4, 36, 14, 46, 6, 38],
          [60, 28, 52, 20, 62, 30, 54, 22],
          [3, 35, 11, 43, 1, 33, 9, 41],
          [51, 19, 59, 27, 49, 17, 57, 25],
          [15, 47, 7, 39, 13, 45, 5, 37],
          [63, 31, 55, 23, 61, 29, 53, 21],
        ],
        Clustered_4x4: [
          [12, 5, 6, 13],
          [4, 0, 1, 7],
          [11, 3, 2, 8],
          [15, 10, 9, 14],
        ],
      };
      if (c === "Random" || p[c]) {
        for (let d = 0; d < s; d++)
          for (let r = 0; r < i; r++) {
            const u = (d * i + r) * 4,
              w = o[u],
              x = o[u + 1],
              b = o[u + 2],
              E = (w + x + b) / (3 * 255);
            let T = 0;
            if (c === "Random") T = (Math.random() - 0.5) * 32;
            else {
              const C = p[c],
                P = C.length;
              T = (C[d % P][r % P] / (P * P) - 0.5) * 64;
            }
            const D = Math.max(0, Math.min(255, w + T)),
              I = Math.max(0, Math.min(255, x + T)),
              A = Math.max(0, Math.min(255, b + T));
            let V = 0,
              m = 1 / 0;
            for (let C = 0; C < n.length; C++) {
              const P = n[C],
                F = (D - P.r) ** 2 + (I - P.g) ** 2 + (A - P.b) ** 2;
              F < m && ((m = F), (V = C));
            }
            const f = n[V],
              y = a[V];
            E <= y ? ((o[u] = f.r), (o[u + 1] = f.g), (o[u + 2] = f.b), (o[u + 3] = 255)) : (o[u + 3] = 0);
          }
        ctx.putImageData(imageData, 0, 0);
        return;
      }
      const h = v[c.toLowerCase().replace(/[\- ]/g, "")] || 1;
      function k(d, r, u, w, x, b) {
        if (r < 0 || u < 0 || r >= i || u >= s) return;
        const E = (u * i + r) * 4;
        ((d[E] = Math.min(255, Math.max(0, d[E] + w))),
          (d[E + 1] = Math.min(255, Math.max(0, d[E + 1] + x))),
          (d[E + 2] = Math.min(255, Math.max(0, d[E + 2] + b))));
      }
      for (let d = 0; d < s; d++)
        for (let r = 0; r < i; r++) {
          const u = (d * i + r) * 4,
            w = o[u],
            x = o[u + 1],
            b = o[u + 2],
            E = (w + x + b) / (3 * 255);
          let T = 0,
            D = 1 / 0;
          for (let y = 0; y < n.length; y++) {
            const C = n[y],
              P = (w - C.r) ** 2 + (x - C.g) ** 2 + (b - C.b) ** 2;
            P < D && ((D = P), (T = y));
          }
          const I = n[T],
            A = a[T];
          E <= A ? ((o[u] = I.r), (o[u + 1] = I.g), (o[u + 2] = I.b), (o[u + 3] = 255)) : (o[u + 3] = 0);
          const V = w - I.r,
            m = x - I.g,
            f = b - I.b;
          switch (c) {
            case "Floyd-Steinberg":
              (k(o, r + 1, d, ((V * 7) / 16) * h, ((m * 7) / 16) * h, ((f * 7) / 16) * h),
                k(o, r - 1, d + 1, ((V * 3) / 16) * h, ((m * 3) / 16) * h, ((f * 3) / 16) * h),
                k(o, r, d + 1, ((V * 5) / 16) * h, ((m * 5) / 16) * h, ((f * 5) / 16) * h),
                k(o, r + 1, d + 1, ((V * 1) / 16) * h, ((m * 1) / 16) * h, ((f * 1) / 16) * h));
              break;
            case "Atkinson":
              [
                [1, 0],
                [2, 0],
                [-1, 1],
                [0, 1],
                [1, 1],
                [0, 2],
              ].forEach(([y, C]) => k(o, r + y, d + C, (V / 8) * h, (m / 8) * h, (f / 8) * h));
              break;
            case "Jarvis-Judice-Ninke":
              [
                [1, 0, 7],
                [2, 0, 5],
                [-2, 1, 3],
                [-1, 1, 5],
                [0, 1, 7],
                [1, 1, 5],
                [2, 1, 3],
                [-2, 2, 1],
                [-1, 2, 3],
                [0, 2, 5],
                [1, 2, 3],
                [2, 2, 1],
              ].forEach(([y, C, P]) => k(o, r + y, d + C, ((V * P) / 48) * h, ((m * P) / 48) * h, ((f * P) / 48) * h));
              break;
            case "Stucki":
              [
                [1, 0, 8],
                [2, 0, 4],
                [-2, 1, 2],
                [-1, 1, 4],
                [0, 1, 8],
                [1, 1, 4],
                [2, 1, 2],
                [-2, 2, 1],
                [-1, 2, 2],
                [0, 2, 4],
                [1, 2, 2],
                [2, 2, 1],
              ].forEach(([y, C, P]) => k(o, r + y, d + C, ((V * P) / 42) * h, ((m * P) / 42) * h, ((f * P) / 42) * h));
              break;
          }
        }
      ctx.putImageData(imageData, 0, 0);
    },
    findClosestColor(e, t, l, o) {
      const i = {
        r: e,
        g: t,
        b: l,
      };
      let s = o[0],
        n = this.rgbDistance(i, s),
        a = 0;
      return (
        o.forEach((c, v) => {
          const p = this.rgbDistance(i, c);
          p < n && ((n = p), (s = c), (a = v));
        }),
        {
          color: s,
          index: a,
        }
      );
    },
    rgbDistance(e, t) {
      return Math.hypot(e.r - t.r, e.g - t.g, e.b - t.b);
    },
    async processDownload() {
      const e = new Date(),
        t = `PeekMarket_${e.getFullYear()}_${String(e.getMonth() + 1).padStart(2, "0")}_${String(e.getDate()).padStart(2, "0")}_${String(e.getHours()).padStart(2, "0")}_${String(e.getMinutes()).padStart(2, "0")}`,
        canvasEl = this.$refs.canvas,
        o = canvasEl.width / canvasEl.height,
        i = this.pngSize,
        [s, n] = canvasEl.width < canvasEl.height ? [i, i * (canvasEl.height / canvasEl.width)] : [i * o, i],
        canvas = document.createElement("canvas"),
        ctx = canvas.getContext("2d");
      ((canvas.width = Math.round(s)),
        (canvas.height = Math.round(n)),
        (ctx.imageSmoothingEnabled = false),
        ctx.drawImage(canvasEl, 0, 0, canvasEl.width, canvasEl.height, 0, 0, canvas.width, canvas.height));
      const v = this.highDpi ? 300 : 72,
        dataUrl = canvas.toDataURL("image/png");
      try {
        const h = setPngDpi(dataUrl, v),
          response = await fetch(h).then((u) => u.blob()),
          url = URL.createObjectURL(response),
          link = document.createElement("a");
        ((link.href = url), (link.download = `${t}.png`), link.click(), URL.revokeObjectURL(url));
      } catch (error) {
        console.error("Error adding DPI metadata:", error);
        const response = await fetch(dataUrl).then((u) => u.blob()),
          url = URL.createObjectURL(response),
          link = document.createElement("a");
        ((link.href = url), (link.download = `${t}.png`), link.click(), URL.revokeObjectURL(url));
      }
    },
    async processDownloadJpeg() {
      const e = new Date(),
        t = `PeekMarket_${e.getFullYear()}_${String(e.getMonth() + 1).padStart(2, "0")}_${String(e.getDate()).padStart(2, "0")}_${String(e.getHours()).padStart(2, "0")}_${String(e.getMinutes()).padStart(2, "0")}`,
        canvasEl = this.$refs.canvas;
      if (!canvasEl) return;
      const o = canvasEl.width / canvasEl.height,
        i = this.pngSize,
        [s, n] = canvasEl.width < canvasEl.height ? [i, i * (canvasEl.height / canvasEl.width)] : [i * o, i],
        canvas = document.createElement("canvas"),
        ctx = canvas.getContext("2d");
      ((canvas.width = Math.round(s)),
        (canvas.height = Math.round(n)),
        (ctx.imageSmoothingEnabled = false),
        ctx.drawImage(canvasEl, 0, 0, canvasEl.width, canvasEl.height, 0, 0, canvas.width, canvas.height));
      const v = this.highDpi ? 300 : 72,
        dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      try {
        const h = setJpegDpi(dataUrl, v),
          response = await fetch(h).then((u) => u.blob()),
          url = URL.createObjectURL(response),
          link = document.createElement("a");
        ((link.href = url), (link.download = `${t}.jpg`), link.click(), URL.revokeObjectURL(url));
      } catch (error) {
        console.error("Error adding DPI metadata:", error);
        const response = await fetch(dataUrl).then((u) => u.blob()),
          url = URL.createObjectURL(response),
          link = document.createElement("a");
        ((link.href = url), (link.download = `${t}.jpg`), link.click(), URL.revokeObjectURL(url));
      }
    },
    async downloadRasterImage() {
      if (this.user) {
        const e = this.pngPrice;
        if (e > 0) {
          if (this.user.credits < e) {
            this.$q.notify({
              message: `Not enough credits. You need ${e} credit${e > 1 ? "s" : ""}, but you have ${this.user.credits}`,
              color: "negative",
              position: "top",
              timeout: 3e3,
            });
            return;
          }
          for (let t = 0; t < e; t++)
            await this.decreaseCredits({
              uid: this.user.uid,
            });
          await this.refreshCredits(this.user.uid);
        }
        (this.processDownload(),
          this.$store.dispatch("incrementPngs", {
            uid: this.user.uid,
          }));
      } else
        this.pricingConfig &&
        this.totalDownloadCount < this.pricingConfig.unregisteredLimits.png + this.pricingConfig.unregisteredLimits.jpg
          ? (this.processDownload(),
            this.totalDownloadCount++,
            localStorage.setItem("totalDownloadCount", this.totalDownloadCount.toString()))
          : this.openLoginModal();
    },
    async downloadJpegImage() {
      if (this.user) {
        const e = this.jpgPrice;
        if (e > 0) {
          if (this.user.credits < e) {
            this.$q.notify({
              message: `Not enough credits. You need ${e} credit${e > 1 ? "s" : ""}, but you have ${this.user.credits}`,
              color: "negative",
              position: "top",
              timeout: 3e3,
            });
            return;
          }
          for (let t = 0; t < e; t++)
            await this.decreaseCredits({
              uid: this.user.uid,
            });
          await this.refreshCredits(this.user.uid);
        }
        (this.processDownloadJpeg(),
          this.$store.dispatch("incrementPngs", {
            uid: this.user.uid,
          }));
      } else
        this.pricingConfig &&
        this.totalDownloadCount < this.pricingConfig.unregisteredLimits.png + this.pricingConfig.unregisteredLimits.jpg
          ? (this.processDownloadJpeg(),
            this.totalDownloadCount++,
            localStorage.setItem("totalDownloadCount", this.totalDownloadCount.toString()))
          : this.openLoginModal();
    },
    optimizeSvgPaths(e, t) {
      const parser = new DOMParser().parseFromString(e, "image/svg+xml");
      let i = Array.from(parser.querySelectorAll("path")).filter((a) => a.getAttribute("opacity") !== "0"),
        s = "";
      const n = (a, c, v) => (a[0] === c[0] && c[0] === v[0]) || (a[1] === c[1] && c[1] === v[1]);
      return (
        i.forEach((a) => {
          const v = (a.getAttribute("d") || "").match(/[MLHVCSQTAZ][^MLHVCSQTAZ]*/g) || [];
          let p = [],
            h = [],
            k = null;
          (v.forEach((d) => {
            const r = d[0],
              u = d.slice(1).trim().split(/[ ,]+/).map(Number);
            if (r === "M") ((k = u), p.push(`M ${u.join(" ")}`), (h = [u]));
            else if (r === "L") {
              if ((h.push(u), h.length === 3))
                if (n(h[0], h[1], h[2])) h.splice(1, 1);
                else {
                  const [w, x] = h.shift();
                  p.push(`L ${w} ${x}`);
                }
            } else
              r === "Z"
                ? (k && h.push(k),
                  h.length === 3 && n(h[0], h[1], h[2]) && h.splice(1, 1),
                  h.forEach((w) => p.push(`L ${w[0]} ${w[1]}`)),
                  p.push("Z"),
                  (h = []))
                : p.push(d);
          }),
            h.length && !p.includes("Z") && h.forEach((d) => p.push(`L ${d[0]} ${d[1]}`)),
            (s += " " + p.join(" ")));
        }),
        s.trim() ? `<path d="${s.trim()}" fill="${t}" />` : ""
      );
    },
    enlargeAndVectorize(e = true) {
      const canvasEl = this.$refs.canvas,
        l = 2,
        canvas = document.createElement("canvas"),
        ctx = canvas.getContext("2d");
      ((canvas.width = canvasEl.width * l),
        (canvas.height = canvasEl.height * l),
        (ctx.imageSmoothingEnabled = false),
        ctx.drawImage(canvasEl, 0, 0, canvasEl.width, canvasEl.height, 0, 0, canvas.width, canvas.height));
      const n = ctx.getImageData(0, 0, canvas.width, canvas.height).data,
        a = {};
      for (let d = 0; d < n.length; d += 4)
        if (n[d + 3] === 255) {
          const r = `rgb(${n[d]},${n[d + 1]},${n[d + 2]})`;
          (a[r] || (a[r] = new Uint8ClampedArray(n.length)),
            (a[r][d] = n[d]),
            (a[r][d + 1] = n[d + 1]),
            (a[r][d + 2] = n[d + 2]),
            (a[r][d + 3] = 255));
        }
      const c = Math.min(canvas.width, canvas.height),
        p = 2500 / c,
        h = {
          ltres: 0.001,
          qtres: -1,
          pathomit: 0,
          rightangleenhance: true,
          strokewidth: 0,
          linefilter: true,
          scale: p,
          roundcoords: 0,
          viewbox: false,
          desc: false,
        };
      let k = `<svg width="${canvas.width * p}" height="${canvas.height * p}" xmlns="http://www.w3.org/2000/svg"><desc>Traced by PeekMarket</desc>`;
      if (
        (Object.entries(a).forEach(([d, r]) => {
          const u = new ImageData(r, canvas.width, canvas.height),
            w = ImageTracer.imagedataToSVG(u, h);
          k += this.optimizeSvgPaths(w, d);
        }),
        (k += "</svg>"),
        e)
      ) {
        const blob = new Blob([k], {
            type: "image/svg+xml",
          }),
          link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        const u = new Date(),
          w = `PeekMarket_${u.getFullYear()}_${String(u.getMonth() + 1).padStart(2, "0")}_${String(u.getDate()).padStart(2, "0")}_${String(u.getHours()).padStart(2, "0")}_${String(u.getMinutes()).padStart(2, "0")}`;
        ((link.download = `${w}.svg`), document.body.appendChild(link), link.click(), document.body.removeChild(link));
      }
      return k;
    },
    initializeDownloadCount() {
      const e = localStorage.getItem("totalDownloadCount");
      ((this.totalDownloadCount = e !== null ? parseInt(e, 10) : 0),
        localStorage.setItem("totalDownloadCount", this.totalDownloadCount.toString()));
    },
    adoptUpload(img, name = "") {
      // PeekMarket workspace: a new upload restarts the chain of modes
      this.workspaceRev = setOriginal(img, "color", name);
    },
    onDrop(e) {
      // PeekMarket: the drop zone called an onDrop method that the original bundle never defined,
      // so dropping an image in COLOR did nothing; it now loads the files like the upload button.
      this.handleDrop(e);
    },
    publishToWorkspace() {
      const canvasEl = this.$refs.canvas;
      if (!this.originalImage || !canvasEl || !canvasEl.width || !canvasEl.height) return;
      const snapshot = opaqueCopy(canvasEl, { smooth: false });
      const k = Math.max(1, Math.floor(1600 / Math.max(snapshot.width, snapshot.height)));
      publish("color", { key: fingerprint(snapshot), canvas: () => opaqueCopy(snapshot, { scale: k, smooth: false }) });
    },
    loadInitialImage() {
      // PeekMarket workspace: an image uploaded in another mode replaces the start image (see activated)
      if (originalRev()) return;
      this.logResolution = 0;
      const img = new Image();
      ((img.onload = () => this.setImage(img)), (img.src = "start1.jpg"));
    },
    loadPreviewSourceImage() {
      const img = new Image();
      ((img.onload = () => {
        this.previewSourceImage = img;
      }),
        (img.src = this.PREVIEW_SOURCE_IMAGE));
    },
    async loadDitheringPreviewSetting() {
      try {
        const e = await this.getSetting("dithering_preview");
        this.ditheringPreviewMode = parseInt(e) || 0;
      } catch (error) {
        (console.error("Error loading dithering preview setting:", error), (this.ditheringPreviewMode = 0));
      }
    },
    createDemoPattern() {
      const canvas = document.createElement("canvas");
      ((canvas.width = this.PREVIEW_CROP_SIZE), (canvas.height = this.PREVIEW_CROP_SIZE));
      const ctx = canvas.getContext("2d"),
        l = ctx.createLinearGradient(0, 0, this.PREVIEW_CROP_SIZE, 0);
      (l.addColorStop(0, "#000000"),
        l.addColorStop(1, "#FFFFFF"),
        (ctx.fillStyle = l),
        ctx.fillRect(0, 0, this.PREVIEW_CROP_SIZE, this.PREVIEW_CROP_SIZE / 2));
      const o = this.PREVIEW_CROP_SIZE / 2,
        i = this.PREVIEW_CROP_SIZE / 2,
        s = Math.min(o, i),
        n = ctx.createRadialGradient(o, i, 0, o, i, s);
      return (
        n.addColorStop(0, "#FFFFFF"),
        n.addColorStop(1, "#000000"),
        (ctx.fillStyle = n),
        ctx.fillRect(0, this.PREVIEW_CROP_SIZE / 2, this.PREVIEW_CROP_SIZE, this.PREVIEW_CROP_SIZE / 2),
        canvas
      );
    },
    setImage(e) {
      const canvas = document.createElement("canvas"),
        ctx = canvas.getContext("2d");
      ((canvas.width = e.width),
        (canvas.height = e.height),
        (ctx.fillStyle = "white"),
        ctx.fillRect(0, 0, canvas.width, canvas.height),
        ctx.drawImage(e, 0, 0));
      const img = new Image();
      ((img.onload = () => {
        ((this.originalImage = img),
          (this.croppedArea = {
            x: 0,
            y: 0,
            width: img.width,
            height: img.height,
          }),
          (this.maxResolution = img.width),
          (this.minResolution = 10),
          (this.resolution = Math.min(366, img.width)),
          (this.firstImage = false),
          this.autoGeneratePalette ? this.generatePaletteFromImage() : this.resizeAndBinarizeImage());
      }),
        (img.src = canvas.toDataURL()));
    },
    onMouseDown(e) {
      if (!this.originalImage) return;
      this.isCropping = true;
      const canvasEl = this.$refs.canvas,
        l = canvasEl.getBoundingClientRect();
      ((this.startX = (e.clientX - l.left) * (canvasEl.width / l.width)),
        (this.startY = (e.clientY - l.top) * (canvasEl.height / l.height)),
        (this.currentX = this.startX),
        (this.currentY = this.startY));
    },
    onMouseMove(e) {
      if (!this.isCropping) return;
      const canvasEl = this.$refs.canvas,
        l = canvasEl.getBoundingClientRect();
      ((this.currentX = Math.max(0, Math.min(canvasEl.width, (e.clientX - l.left) * (canvasEl.width / l.width)))),
        (this.currentY = Math.max(0, Math.min(canvasEl.height, (e.clientY - l.top) * (canvasEl.height / l.height)))),
        this.drawCanvas(this.displayImage));
      const ctx = canvasEl.getContext("2d");
      ((ctx.strokeStyle = "red"),
        (ctx.lineWidth = 2),
        ctx.strokeRect(
          Math.min(this.startX, this.currentX),
          Math.min(this.startY, this.currentY),
          Math.abs(this.currentX - this.startX),
          Math.abs(this.currentY - this.startY),
        ));
    },
    onMouseUp() {
      if (!this.isCropping) return;
      this.isCropping = false;
      const e = Math.min(this.startX, this.currentX),
        t = Math.min(this.startY, this.currentY),
        l = Math.abs(this.currentX - this.startX),
        o = Math.abs(this.currentY - this.startY);
      l > 0 &&
        o > 0 &&
        ((this.croppedArea = {
          x: e,
          y: t,
          width: l,
          height: o,
        }),
        (this.cropApplied = true),
        this.resizeAndBinarizeImage());
    },
    onMouseLeave() {
      this.isCropping = false;
    },
    openInfoModal() {
      this.infoModalVisible = true;
    },
    openFeedbackModal() {
      this.feedbackModalVisible = true;
    },
    async openGuides() {
      try {
        const e = await this.$store.dispatch("getSetting", "guides_url");
        e
          ? window.open(e, "_blank")
          : this.$q.notify({
              type: "warning",
              message: "Guides URL not configured",
            });
      } catch (error) {
        (console.error("Error loading guides URL:", error),
          this.$q.notify({
            type: "negative",
            message: "Failed to load guides URL",
          }));
      }
    },
    async openSloganUrl() {
      try {
        const e = await this.$store.dispatch("getSetting", "slogan_url");
        e
          ? window.open(e, "_blank")
          : this.$q.notify({
              type: "warning",
              message: "Slogan URL not configured",
            });
      } catch (error) {
        (console.error("Error loading slogan URL:", error),
          this.$q.notify({
            type: "negative",
            message: "Failed to load slogan URL",
          }));
      }
    },
    togglePaletteMode() {
      this.autoGeneratePalette = !this.autoGeneratePalette;
      const e = this.autoGeneratePalette
        ? `Auto palette generation enabled. Colors will be extracted from uploaded images using ${this.selectedPaletteMethod} method.`
        : "Auto palette generation disabled. Current palette will be preserved for all images.";
      this.$q.notify({
        color: "grey-8",
        message: e,
        position: "top",
      });
    },
    toggleDpi() {
      this.highDpi = !this.highDpi;
      const e = this.highDpi ? "High DPI mode enabled (300 DPI)" : "Standard DPI mode enabled (72 DPI)";
      this.$q.notify({
        color: "grey-8",
        message: e,
        position: "top",
      });
    },
    updateTooltipPosition() {
      if (this.$refs.toggleButton) {
        const e = this.$refs.toggleButton.getBoundingClientRect();
        this.tooltipPosition = {
          x: e.left + e.width / 2,
          y: e.top,
        };
      }
    },
    updateDpiTooltipPosition() {
      if (this.$refs.dpiToggleButton) {
        const e = this.$refs.dpiToggleButton.getBoundingClientRect();
        this.dpiTooltipPosition = {
          x: e.left + e.width / 2,
          y: e.top,
        };
      }
    },
    startWatermarkProtection() {
      this.user ||
        (this.watermarkCheckInterval = setInterval(() => {
          const watermarkEl = this.$refs.watermark,
            watermarkProtectionEl = this.$refs.watermarkProtection;
          (watermarkEl && watermarkProtectionEl && !this.watermarkInitialized && (this.watermarkInitialized = true),
            this.$forceUpdate());
        }, 100));
    },
    stopWatermarkProtection() {
      this.watermarkCheckInterval && (clearInterval(this.watermarkCheckInterval), (this.watermarkCheckInterval = null));
    },
  },
  mounted() {
    (this.loadContent(),
      this.initializeDownloadCount(),
      this.loadInitialImage(),
      this.loadPreviewSourceImage(),
      this.loadDitheringPreviewSetting(),
      this.startWatermarkProtection(),
      this.$store.dispatch("fetchBatchSettings"),
      window.addEventListener("resize", this.adjustCanvasSize),
      this.adjustCanvasSize(),
      onAuthStateChanged(auth, async (e) => {
        if (e)
          try {
            ((this.isLoadingUser = true),
              await this.fetchUser({
                uid: e.uid,
                name: e.displayName,
                email: e.email,
              }),
              (this.userDataLoaded = true),
              this.stopWatermarkProtection(),
              (this.watermarkInitialized = false));
          } catch (error) {
            (console.error("Failed to fetch user:", error), (this.userDataLoaded = false));
          } finally {
            this.isLoadingUser = false;
          }
        else
          (this.clearUser(),
            (this.userDataLoaded = false),
            (this.watermarkInitialized = false),
            this.startWatermarkProtection(),
            (this.isLoadingUser = false));
      }));
  },
  beforeUnmount() {
    (this.stopWatermarkProtection(), window.removeEventListener("resize", this.adjustCanvasSize));
  },
  // PeekMarket workspace (src/utils/workspace.js): this page is kept alive between visits; it
  // starts from the latest upload of any mode and hands its result to the next mode.
  activated() {
    this.currentMode = "color";
    enterMode("color");
    if (this.workspaceHidden) {
      this.workspaceHidden = false;
      this.startWatermarkProtection();
    }
    const rev = originalRev();
    if (rev && rev !== this.workspaceRev) {
      this.workspaceRev = rev;
      this.logResolution = 0;
      this.setImage(originalInput().canvas());
    }
    this.$nextTick(() => this.adjustCanvasSize());
  },
  deactivated() {
    // no watermark re-render timer while the page is hidden
    this.workspaceHidden = true;
    this.stopWatermarkProtection();
  },
  beforeRouteLeave(to, from, next) {
    this.publishToWorkspace();
    next();
  },
};
</script>

<style scoped>
* {
  -webkit-user-select: none;
  user-select: none;
  font-family:
    Space Grotesk,
    sans-serif !important;
}
body {
  background: #000;
}
.layout-container {
  display: flex;
  height: 100vh;
  max-width: 1920px;
  margin: auto;
  overflow: hidden;
}
.sidebar {
  flex: 0 0 300px;
  margin-left: 10px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
}
.sidebar > div {
  width: 100%;
}
.scroll {
  max-height: 100%;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #000 transparent;
}
.scroll::-webkit-scrollbar {
  width: 6px;
}
.scroll::-webkit-scrollbar-track {
  background: transparent;
}
.scroll::-webkit-scrollbar-thumb {
  background-color: #000;
  border-radius: 3px;
}
.scroll::-webkit-scrollbar-thumb:hover {
  background-color: #333;
}
.main-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
}
.drop-zone {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  position: relative;
  padding: 20px;
  box-sizing: border-box;
}
.dragndroptitle {
  font-size: 3em;
}
canvas {
  cursor: crosshair;
  image-rendering: pixelated;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.watermark {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(-45deg);
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 72px;
  font-weight: 700;
  pointer-events: none;
  z-index: 10;
  white-space: nowrap;
}
.watermark-protection {
  position: absolute;
  top: 0;
  left: 0;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
  z-index: 1000;
  visibility: hidden;
}
.logo_title {
  padding-left: 12px;
  font-weight: 600;
  font-size: 14px;
  margin: 20px 0 30px;
}
.slogan-link {
  cursor: pointer;
  transition: opacity 0.2s ease;
}
.slogan-link:hover {
  opacity: 0.7;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.rotate-image {
  animation: rotation 30s linear infinite;
}
@keyframes rotation {
  0% {
    transform: rotateY(0);
  }
  to {
    transform: rotateY(360deg);
  }
}
.text-pulse :deep(.control_title) {
  animation: pulse 0.3s ease-in-out;
  display: inline-block;
}
@keyframes pulse {
  0%,
  to {
    transform: scale(1);
  }
  50% {
    transform: scale(1.15);
  }
}
.slider_title {
  font-family:
    Space Grotesk,
    sans-serif;
  color: #000;
  margin-bottom: 3px;
  font-weight: 600;
  font-size: 18px;
  padding-left: 12px;
}
.palette-controls,
.preset-import-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 5px;
}
.preset-palettes-section {
  margin-bottom: 1em;
}
.preset-palettes-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.preset-palette-item {
  cursor: pointer;
  border: 2px solid transparent;
  padding: 3px;
}
.preset-palette-item.selected {
  border-color: #000;
}
.preset-palette-name {
  font-size: 0.9em;
  margin-bottom: 4px;
}
.preset-color-swatch {
  width: 32px;
  height: 32px;
  margin-right: 4px;
  border: 3px solid #ccc;
}
.color-list {
  margin-top: 10px;
  max-height: 176px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #000 transparent;
}
.color-list::-webkit-scrollbar {
  width: 6px;
}
.color-list::-webkit-scrollbar-track {
  background: transparent;
}
.color-list::-webkit-scrollbar-thumb {
  background-color: #000;
  border-radius: 3px;
}
.color-list::-webkit-scrollbar-thumb:hover {
  background-color: #333;
}
.color-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 3px;
  padding: 0;
  background: transparent;
  border: none;
}
.remove-color-btn {
  flex-shrink: 0;
  min-width: 24px !important;
  height: 24px !important;
  padding: 0 !important;
  margin: 0 !important;
}
.close-icon {
  width: 24px;
  height: 24px;
  filter: brightness(0) invert(0);
}
.plus-icon {
  width: 20px;
  height: 20px;
  filter: brightness(0) invert(0);
}
.add-color-btn {
  font-family:
    Space Grotesk,
    sans-serif !important;
  font-weight: 600 !important;
  font-size: 18px !important;
}
.unused-colors-note {
  font-style: italic;
  margin-top: 5px;
}
.spacer {
  height: 42px;
}
.modal .q-card {
  background-color: #000;
  color: #fff;
  min-width: 400px;
  border-radius: 10px;
  border: 3px solid #fff;
}
.modal .text-h6 {
  font-family:
    Space Grotesk,
    sans-serif;
  font-weight: 600;
}
.modal-credits .custom-input,
.modal-batch-access .custom-input {
  padding: 10px;
  background-color: #000;
  color: #fff;
  width: 100%;
  font-size: 24px;
  border: 1px solid #fff;
  font-family:
    Space Grotesk,
    sans-serif;
}
.modal-credits .q-card__actions,
.modal-batch-access .q-card__actions {
  justify-content: end;
}
.buymore {
  color: #fff;
  font-size: 16px;
  justify-content: center;
  width: 100%;
  display: flex;
  text-decoration: none;
  animation: glow 2s infinite;
}
@keyframes glow {
  0%,
  to {
    text-shadow:
      0 0 5px #fff,
      0 0 10px #fff;
  }
  50% {
    text-shadow:
      0 0 10px #fff,
      0 0 20px #fff;
  }
}
.buymore:hover {
  text-decoration: underline;
}
.project-link {
  color: #fff;
  text-decoration: underline;
}
.project-link:hover {
  color: #ccc;
}
.custom-input {
  width: 100%;
  padding: 8px;
  border: 1px solid #000;
}
.copyright {
  position: fixed;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  padding: 5px 10px;
  font-size: 14px;
  border-radius: 5px;
}
.copyright a {
  color: #000;
  text-decoration: none;
}
.copyright a:hover {
  text-decoration: underline;
}
.preset-palette-colors {
  display: flex;
  flex-wrap: nowrap;
  width: 100%;
}
.preset-color-swatch {
  flex: 1 1 0;
  height: 32px;
  margin: 0;
  border: none;
}
.block {
  color: #fff;
  background: black;
}
:root {
  --swatch-h: 32px;
}
.preset-palettes-grid .preset-palette-colors {
  display: flex;
  flex-direction: column;
  height: calc(var(--swatch-h) * 5);
  overflow-y: scroll;
  scrollbar-gutter: stable both-edges;
  border: 1px solid #ccc;
  border-radius: 3px;
}
.preset-palettes-grid .preset-color-swatch {
  flex: 0 0 auto;
  width: 100%;
  height: var(--swatch-h);
  margin: 0;
  border: none;
}
:deep(.preset-palettes-grid .preset-palette-colors::-webkit-scrollbar) {
  width: 10px;
}
:deep(.preset-palettes-grid .preset-palette-colors::-webkit-scrollbar-track) {
  background: #eee;
}
:deep(.preset-palettes-grid .preset-palette-colors::-webkit-scrollbar-thumb) {
  background: #000;
  border-radius: 6px;
  border: 2px solid #eee;
}
.preset-palettes-grid .preset-palette-colors {
  scrollbar-width: thin;
  scrollbar-color: #000 #eee;
}
.mode-selector {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  row-gap: 0;
  width: 100%;
  margin: 16px 0 24px;
  background: transparent;
}
.mode-button {
  appearance: none;
  border: 3px solid #000;
  outline: none;
  background: transparent;
  display: flex;
  border-radius: 7px;
  font-family:
    Space Grotesk,
    sans-serif;
  font-weight: 600;
  font-size: 18px;
  color: #000;
  cursor: pointer;
  padding: 0;
  transition: transform 0.15s ease;
  overflow: hidden;
}
.mode-button--bw {
  flex: 1.3;
  height: 32px;
}
.mode-button--color {
  flex: 0.7;
  height: 32px;
  background: linear-gradient(90deg, #ff6b6b, #ffd93d, #6bcf7f, #4d9de0, #e15f41);
  color: #000;
  display: flex;
  align-items: center;
  justify-content: center;
}
.mode-break {
  flex-basis: 100%;
  height: 0;
}
/* PeekMarket: the current mode is marked the same way on every page */
.mode-button.is-active {
  box-shadow: 0 0 0 3px #00cecb;
}
.mode-button--ascii {
  flex: 1;
  margin-top: 10px;
  height: 32px;
  align-items: center;
  justify-content: center;
  font-family: ui-monospace, Consolas, monospace !important;
}
.mode-button-half {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}
.mode-button-half--black {
  background: #000;
  color: #fff;
  justify-content: flex-end;
  padding-right: 0;
}
.mode-button-half--white {
  background: #fff;
  color: #000;
  justify-content: flex-start;
  padding-left: 0;
}
.mode-button span {
  font-family:
    Space Grotesk,
    sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
}
.mode-button:not(.is-active):hover {
  transform: translateY(-1px);
}
.credits-section {
  margin-top: 10px;
  border-radius: 7px;
  background-color: #fff;
}
.credits-display {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  padding: 8px 12px;
  background-color: #000;
  border-radius: 5px;
}
.credits-label {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
}
.credits-amount {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  background-color: #333;
  padding: 3px 8px;
  border-radius: 3px;
}
.navigation-section {
  margin-top: 40px;
  border-radius: 7px;
  background-color: #fff;
}
.column .control_button {
  width: 100%;
}
.download-buttons-container {
  margin-bottom: 16px;
}
.download-buttons-title {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: #000;
  margin-bottom: 8px;
  padding-left: 12px;
}
.download-buttons-row {
  display: flex;
  gap: 8px;
}
.download-button {
  flex: 1;
}
.credits-button .wide-block {
  background-color: #000 !important;
  color: #fff !important;
}
.credits-button .credits_amount {
  background-color: #fff !important;
  color: #000 !important;
}
.navigation-section .column.control_button {
  width: 100%;
  margin-bottom: 8px;
}
.upload-section {
  position: relative;
  display: flex;
  align-items: flex-end;
  gap: 8px;
}
.upload-button {
  flex: 1;
}
.toggle-container {
  position: relative;
  flex-shrink: 0;
}
.palette-mode-toggle {
  width: 32px;
  height: 32px;
  border: 3px solid #000;
  border-radius: 7px;
  background-color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
}
.palette-mode-toggle:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 15px #0003;
}
.palette-mode-toggle.active {
  background: linear-gradient(90deg, #ff6b6b, #ffd93d, #6bcf7f, #4d9de0, #e15f41) !important;
}
.tooltip {
  position: fixed;
  background-color: #fff;
  color: #000;
  padding: 8px 12px;
  border-radius: 7px;
  border: 3px solid #000;
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  z-index: 10000;
  max-width: 300px;
  white-space: normal;
  text-align: center;
  pointer-events: none;
  transform: translate(-50%) translateY(-100%);
}
.tooltip:after {
  content: "";
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translate(-50%);
  border: 6px solid transparent;
  border-top-color: #000;
}
.floating-credits {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;
  pointer-events: none;
}
.credits-window {
  background: #000;
  border: 3px solid #000;
  border-radius: 8px;
  padding: 12px 16px;
  box-shadow: 0 4px 12px #0000004d;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  min-width: 100px;
}
.credits-label {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 12px;
  font-weight: 600;
  color: #fff;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.credits-amount {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #fff;
  line-height: 1;
  background-color: transparent;
}
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  -webkit-backdrop-filter: blur(2px);
  backdrop-filter: blur(2px);
}
.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}
.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #000;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
.loading-text {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #000;
  letter-spacing: 0.5px;
}
.loading-blur {
  filter: blur(1px);
  pointer-events: none;
}
@keyframes spin {
  0% {
    transform: rotate(0);
  }
  to {
    transform: rotate(360deg);
  }
}
.dropdown-with-preview-container {
  position: relative;
  width: 100%;
  display: flex;
  gap: 16px;
}
.dropdown-with-preview-container .dithering-dropdown,
.dropdown-with-preview-container .palette-method-dropdown {
  flex: 1;
}
.preview-box {
  position: fixed;
  width: 300px;
  height: 300px;
  border: 3px solid #000;
  border-radius: 7px;
  background: #fff;
  z-index: 99999;
  overflow: hidden;
  box-shadow: 0 4px 12px #00000026;
  pointer-events: none;
}
.preview-canvas {
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
  image-rendering: -moz-crisp-edges;
  image-rendering: crisp-edges;
}
.size-control-section {
  margin-bottom: 20px;
}
.dpi-toggle-container {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: flex-end;
  margin-bottom: -26px;
}
.dpi-toggle {
  width: 40px;
  height: 20px;
  background-color: #fff;
  border: 3px solid #000;
  border-radius: 10px;
  position: relative;
  cursor: pointer;
  transition: all 0.3s ease;
}
.dpi-toggle.active {
  background-color: #000;
}
.dpi-toggle-slider {
  width: 14px;
  height: 14px;
  background-color: #000;
  border-radius: 50%;
  position: absolute;
  top: 0px;
  left: 0px;
  transition: all 0.3s ease;
}
.dpi-toggle.active .dpi-toggle-slider {
  background-color: #fff;
  transform: translate(20px);
}
.dpi-value {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #000;
  letter-spacing: 0.5px;
  min-width: 30px;
}
.dpi-tooltip {
  position: fixed;
  background-color: #fff;
  color: #000;
  padding: 8px 12px;
  border-radius: 7px;
  border: 3px solid #000;
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 14px;
  font-weight: 600;
  z-index: 10000;
  max-width: 250px;
  white-space: normal;
  text-align: center;
  pointer-events: none;
  transform: translate(-50%) translateY(-100%);
  line-height: 1.3;
}
</style>
