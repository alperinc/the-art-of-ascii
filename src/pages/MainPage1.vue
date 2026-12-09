<!--
  Recovered from assets/MainPage1.969ee92f.js (scope data-v-7be8a1b1).
  Template decompiled from the compiled render function; see RECOVERY.md.
-->
<template>
  <q-page class="q-pa-none">
    <div class="layout-container">
      <div class="sidebar">
        <div v-if="isLoadingUser" class="loading-overlay">
          <div class="loading-content">
            <div class="loading-spinner"></div>
            <div class="loading-text">Loading...</div>
          </div>
        </div>
        <q-card flat :class="['q-pa-md', { 'loading-blur': isLoadingUser }]" style="max-height: 100%; overflow-y: auto; width: 100%">
          <div class="logo_img text-h6">
            <a href="/">
              <q-img src="/assets/logo.png" spinner-color="white" style="max-width: 100%" fit="contain" :class="{ 'rotate-image': isRotating }" />
            </a>
          </div>
          <div class="logo_title"> PEE<span @click="isRotating = !isRotating">K</span>MARKET </div>
          <div class="mode-selector">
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
          </div>
          <PmStepHead mode="blackwhite" />
          <CustomButton class="pm-own-upload" :clickAction="triggerFileInput" upperText="PNG, JPG, WEBP:" buttonText="UPLOAD" iconSrc="/assets/icons/up arrow.svg" iconColor="#fff" :isInverted="false" />
          <input class="button" type="file" @change="loadImageFromFileInput" hidden="" ref="fileInput" accept="image/*" />
          <div class="spacer"></div>
          <CustomButton v-if="shouldShowBatch && user && userDataLoaded && hasBatchAccess" buttonText="BATCH PROCESS" iconSrc="/assets/icons/folder.svg" iconColor="#fff" :isInverted="false" :clickAction="openBatchProcessor" />
          <CustomButton v-if="shouldShowBatch && user && userDataLoaded && !hasBatchAccess" buttonText="BATCH (EARLY)" iconSrc="/assets/icons/folder.svg" iconColor="#000" :isInverted="true" @click="openBatchAccessModal" />
          <PmSection v-if="originalImage" label="Adjust" />
          <CustomSlider v-model="logResolution" :min="minResolution" :max="maxResolution" :step=".01" :changeAction="resizeAndBinarizeImage" title="SIZE:" :show="!!originalImage" :borderWidth="4" />
          <CustomSlider v-model="logThreshold" :min="minThreshold" :max="maxThreshold" :step=".01" :changeAction="resizeAndBinarizeImage" title="THRESHOLD:" :show="!!originalImage" :borderWidth="4" />
          <div v-if="originalImage" class="dithering-select toolbar_item">
            <span class="slider_title">DITHERING METHOD:</span>
            <CustomDropdown v-model="selectedDitheringMethod" :options="ditheringMethods" @change="resizeAndBinarizeImage" />
          </div>
          <CustomSlider v-if="selectedDitheringMethod === 'Floyd-Steinberg'" v-model="floydSteinbergFactor" :min=".1" :max="2" :step=".01" :changeAction="resizeAndBinarizeImage" title="FLOYD FACTOR:" :show="!!originalImage" :borderWidth="4" />
          <CustomSlider v-if="selectedDitheringMethod === 'Atkinson'" v-model="atkinsonFactor" :min=".1" :max="2" :step=".01" :changeAction="resizeAndBinarizeImage" title="ATKINSON FACTOR:" :show="!!originalImage" :borderWidth="4" />
          <CustomSlider v-if="selectedDitheringMethod === 'Jarvis-Judice-Ninke'" v-model="jarvisFactor" :min=".1" :max="2" :step=".01" :changeAction="resizeAndBinarizeImage" title="JARVIS FACTOR:" :show="!!originalImage" :borderWidth="4" />
          <CustomSlider v-if="selectedDitheringMethod === 'stretch'" v-model="stretchFactor" :simple="true" :min="-100" :max="100" :step="1" :change-action="resizeAndBinarizeImage" title="STRETCH FACTOR:" :show="!!originalImage" :borderWidth="4" />
          <CustomSlider v-if="selectedDitheringMethod === 'Stucki'" v-model="stuckiFactor" :min=".1" :max="2" :step=".01" :changeAction="resizeAndBinarizeImage" title="STUCKI FACTOR:" :show="!!originalImage" :borderWidth="4" />
          <div class="spacer" style="width: 100%; height: 42px; min-height: 42px"></div>
          <template v-if="!freeMode">
            <CustomButton v-if="user" :clickAction="openCreditModal" upperText buttonText="ADD CREDITS" iconName :isInverted="true" style="margin-bottom: 12px" />
            <CustomButton v-else :clickAction="goToGumroad" upperText buttonText="SHOP" iconName :isInverted="true" style="margin-bottom: 12px" />
          </template>
          <CustomButton class="pm-own-info" :clickAction="openInfoModal" upperText buttonText="INFO" iconName :isInverted="true" style="margin-bottom: 12px" />
          <template v-if="!freeMode">
            <CustomButton v-if="user" :clickAction="logout" upperText buttonText="LOG OUT" iconSrc="/assets/icons/down arrow.svg" iconColor="#000" customRotation="rotate(-90deg)" :isInverted="true" />
            <CustomButton v-else :clickAction="openLoginModal" upperText buttonText="LOG IN" iconSrc="/assets/icons/down arrow.svg" iconColor="#000" customRotation="rotate(90deg)" :isInverted="true" />
          </template>
          <div class="spacer" style="width: 100%; height: 42px; min-height: 42px"></div>
          <PmSection label="Export" />
          <CustomButton :class="{ 'pm-free': freeMode }" :clickAction="downloadForCoins" :additional-field="user && !freeMode ? Number(user.credits) : -1" :upperText="freeMode ? 'FREE' : user ? 'CREDITS' : 'LOG IN FOR SVG'" buttonText="SVG" :iconSrc="user ? '/assets/icons/down arrow.svg' : ''" iconColor="#fff" :isInverted="!user" style="margin-bottom: 7px" />
          <CustomButton :class="{ 'pm-free': freeMode }" :clickAction="downloadRasterImage" :upperText="freeMode ? 'FREE' : user ? 'UNLIMITED' : `${10 - downloadCount} LEFT BEFORE LOG IN`" buttonText="PNG" iconSrc="/assets/icons/down arrow.svg" iconColor="#fff" :isInverted="isSvg" style="margin-bottom: 16px" />
          <PmContinue mode="blackwhite" />
        </q-card>
      </div>
      <div class="main-content">
        <div class="drop-zone" @drop.prevent="onDrop" @dragover.prevent>
          <p v-if="!displayImage || firstImage" class="dragndroptitle"> Drag and drop an image here </p>
          <canvas v-show="displayImage" ref="canvas" @mousedown="onMouseDown" @mousemove="onMouseMove" @mouseup="onMouseUp" @mouseleave="onMouseLeave"></canvas>
        </div>
      </div>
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
      <BatchProcessor v-model="batchProcessorVisible" :user="user" :currentSettings="currentSettings" :decreaseCredits="decreaseCredits" :mainPageInstance="this" :processFileForBatch="processFileForBatch" :isMonochrome="true" @process-complete="onBatchProcessComplete" />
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
    </div>
    <div class="copyright"> © 2026 PeekMarket</div>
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
import BatchProcessor from "components/BatchProcessor.vue";
import { mapState, mapGetters, mapActions } from "vuex";
import { auth, signInWithPopup, provider, onAuthStateChanged } from "src/firebase";
import { FALLBACK_SHOP_URL, FREE_MODE } from "src/config";
import { setPngDpi, setJpegDpi } from "src/utils/dpiUtils";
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
    BatchProcessor: BatchProcessor,
  },
  data() {
    return {
      imageUrl: "",
      isSvg: false,
      creditModalVisible: false,
      creditCode: "",
      downloadCount: 0,
      loginModalVisible: false,
      firstImage: true,
      projectPageLink: "",
      currentMode: "blackwhite",
      isLoadingUser: true,
      isCropping: false,
      cropApplied: false,
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
      originalImage: null,
      croppedArea: {
        x: 0,
        y: 0,
        width: 0,
        height: 0,
      },
      resolution: 1e4,
      maxResolution: 100,
      minResolution: 10,
      cropRectangle: null,
      displayImage: null,
      displayedWidth: 0,
      displayedHeight: 0,
      threshold: 100,
      maxThreshold: 255,
      minThreshold: 1,
      isBinarized: true,
      limitReachedDialog: false,
      infoModalVisible: false,
      isRotating: false,
      selectedDitheringMethod: "bitmap",
      floydSteinbergFactor: 1,
      atkinsonFactor: 1,
      jarvisFactor: 1,
      stuckiFactor: 1,
      stretchFactor: 1,
      pngSize: 2e3,
      ditheringMethods: [
        {
          label: "Bitmap",
          value: "bitmap",
        },
        {
          label: "Stretch",
          value: "stretch",
        },
        {
          label: "Floyd-Steinberg",
          value: "Floyd-Steinberg",
        },
        {
          label: "Atkinson",
          value: "Atkinson",
        },
        {
          label: "Jarvis-Judice-Ninke",
          value: "Jarvis-Judice-Ninke",
        },
        {
          label: "Stucki",
          value: "Stucki",
        },
        {
          label: "Bayer 2x2",
          value: "Bayer_2x2",
        },
        {
          label: "Bayer 4x4",
          value: "Bayer_4x4",
        },
        {
          label: "Bayer 8x8",
          value: "Bayer_8x8",
        },
        {
          label: "Clustered 4x4",
          value: "Clustered_4x4",
        },
        {
          label: "Random",
          value: "Random",
        },
      ],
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
      batchProcessorVisible: false,
      batchAccessModalVisible: false,
      batchCode: "",
      projectSocialLink: "",
      userDataLoaded: false,
    };
  },
  computed: {
    freeMode: () => FREE_MODE, // PeekMarket: everything free, no account (src/config.js)
    ...mapState(["user"]),
    ...mapGetters(["batchBlackEnabled"]),
    hasBatchAccess() {
      return this.user && (this.user.batch === 1 || this.user.batch === "1");
    },
    shouldShowBatch() {
      return this.batchBlackEnabled === true;
    },
    currentSettings() {
      return {
        selectedDitheringMethod: this.selectedDitheringMethod,
        floydSteinbergFactor: this.floydSteinbergFactor,
        atkinsonFactor: this.atkinsonFactor,
        jarvisFactor: this.jarvisFactor,
        stuckiFactor: this.stuckiFactor,
        stretchFactor: this.stretchFactor,
        resolution: this.resolution,
        threshold: this.threshold,
        grainSize: this.grainSize,
      };
    },
    logResolution: {
      get() {
        return Math.log(this.resolution);
      },
      set(e) {
        this.resolution = Math.exp(e);
      },
    },
    logThreshold: {
      get() {
        return Math.log(this.threshold);
      },
      set(e) {
        this.threshold = Math.exp(e);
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
    ...mapState({
      user: (e) => e.user,
    }),
  },
  methods: {
    ...mapActions(["fetchUser", "decreaseCredits", "clearUser", "applyCreditCode", "refreshCredits"]),
    switchMode(e) {
      if (e === "ascii") return this.$router.push("/ascii");
      if (e === "motion") return this.$router.push("/motion");
      ((this.currentMode = e), e === "blackwhite" ? this.$router.push("/") : this.$router.push("/color"));
    },
    loadContent() {
      this.$api
        .get("/admin/content.php")
        .then((e) => {
          this.tabsContent = e.data.tabsContent;
        })
        .catch((e) => {
          console.error("Error loading content:", e);
        });
    },
    openCreditModal() {
      ((this.creditModalVisible = true), this.refreshCredits());
    },
    closeCreditModal() {
      ((this.creditModalVisible = false), this.refreshCredits());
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
    openLoginModal() {
      this.loginModalVisible = true;
    },
    async loginWithGoogle() {
      try {
        const t = (await signInWithPopup(auth, provider)).user;
        if (!t || !t.email || !t.displayName || !t.uid) {
          (console.error("Missing user information from Google login"),
            alert("Login failed due to missing information. Please ensure your Google account has an email and name."));
          return;
        }
        ((this.loginModalVisible = false), (this.limitReachedDialog = false));
      } catch (error) {
        (console.error("Login error:", error), alert("Login failed. Please try again."));
      }
    },
    async downloadForCoins() {
      if (!this.user) {
        this.openLoginModal();
        return;
      }
      try {
        (await this.decreaseCredits({
          uid: this.user.uid,
          awaitTime: this.user.await,
        }),
          await new Promise((e) => setTimeout(e, this.user.await)),
          this.enlargeAndVectorize());
      } catch (error) {
        (console.error("Credits error:", error), alert(`Connection error: ${error.message}. Please try again later.`));
      } finally {
      }
    },
    triggerFileInput() {
      this.$refs.fileInput.click();
    },
    loadImageFromFileInput(e) {
      const file = e.target.files[0];
      file && file.type.startsWith("image/") && this.loadImageFromFile(file);
    },
    onDrop(e) {
      const r = Array.from(e.dataTransfer.files).filter((n) => n.type.startsWith("image/"));
      if (r.length !== 0)
        if (r.length === 1) {
          const n = r[0],
            reader = new FileReader();
          ((reader.onload = (s) => {
            const img = new Image();
            ((img.onload = () => (this.adoptUpload(img, n.name), this.setImage(img))), (img.src = s.target.result));
          }),
            reader.readAsDataURL(n));
        } else
          this.shouldShowBatch && this.user && this.hasBatchAccess
            ? (this.loadImageFromFile(r[0]),
              this.$nextTick(() => {
                ((this.batchProcessorVisible = true), this.$refs.batchProcessor?.processSelectedFiles?.(r));
              }))
            : (this.loadImageFromFile(r[0]),
              this.shouldShowBatch
                ? (!this.user || !this.hasBatchAccess) &&
                  this.$q.notify({
                    type: "info",
                    message: `${r.length} files dropped. First file loaded. Batch processing requires access.`,
                  })
                : this.$q.notify({
                    type: "info",
                    message: "Batch processing is currently disabled",
                  }));
    },
    setImage(e) {
      this.firstImage = false;
      const canvas = document.createElement("canvas"),
        ctx = canvas.getContext("2d");
      let o = e.width,
        s = e.height;
      (e.width > e.height && e.width > 1e3
        ? ((o = 1e3), (s = (e.height / e.width) * 1e3))
        : e.height > e.width && e.height > 1e3 && ((s = 1e3), (o = (e.width / e.height) * 1e3)),
        (canvas.width = o),
        (canvas.height = s),
        (ctx.fillStyle = "white"),
        ctx.fillRect(0, 0, canvas.width, canvas.height),
        ctx.drawImage(e, 0, 0, o, s));
      const img = new Image();
      ((img.src = canvas.toDataURL()),
        (img.onload = () => {
          ((this.originalImage = img),
            (this.croppedArea = {
              x: 0,
              y: 0,
              width: img.width,
              height: img.height,
            }),
            (this.maxResolution = img.width),
            (this.resolution = img.width > 5 ? 200 : img.width),
            (this.isBinarized = false),
            this.updateDisplayImage(true).then(() => {}),
            (this.isCropMode = true));
        }),
        (img.onerror = () => {
          console.error("Error loading the image.");
        }));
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
        if (!this.originalImage) {
          t();
          return;
        }
        const { x, y, width, height } = this.croppedArea;
        if (!width || !height) {
          (console.error("Cropped area is not valid."), t());
          return;
        }
        // at least 1 px each way: returning to this page resets the size slider for a moment
        // (resolution 1), and a wide picture then gave a canvas 0 px high (an empty data URL)
        const i = Math.max(1, this.resolution),
          c = Math.max(1, (height / width) * i),
          canvas = document.createElement("canvas"),
          ctx = canvas.getContext("2d");
        ((ctx.imageSmoothingEnabled = false),
          (canvas.width = i),
          (canvas.height = c),
          ctx.clearRect(0, 0, canvas.width, canvas.height));
        try {
          if (!(this.originalImage instanceof HTMLImageElement)) {
            (console.error("Original image is not a valid HTMLImageElement."), t());
            return;
          }
          ctx.drawImage(this.originalImage, x, y, width, height, 0, 0, i, c);
        } catch (error) {
          (console.error("Error drawing image on canvas:", error), t());
          return;
        }
        const img = new Image();
        ((img.src = canvas.toDataURL()),
          (img.onload = () => {
            if (((this.displayImage = img), !this.displayImage || !(this.displayImage instanceof HTMLImageElement))) {
              (console.error("Display image is not a valid HTMLImageElement."), t());
              return;
            }
            (this.drawCanvas(this.displayImage), e && this.applyDithering(), this.adjustCanvasSize(), t());
          }),
          (img.onerror = () => {
            (console.error("Failed to load display image."), t());
          }));
      });
    },
    adjustCanvasSize() {
      const canvasEl = this.$refs.canvas,
        t = canvasEl.parentNode,
        r = canvasEl.width / canvasEl.height;
      t.clientWidth / t.clientHeight > r
        ? ((canvasEl.style.width = "auto"), (canvasEl.style.height = "100%"))
        : ((canvasEl.style.width = "100%"), (canvasEl.style.height = "auto"));
    },
    applyDithering() {
      if (!this.displayImage) return;
      const canvasEl = this.$refs.canvas,
        ctx = canvasEl.getContext("2d");
      this.displayImage && ctx.drawImage(this.displayImage, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvasEl.width, canvasEl.height),
        n = imageData.data,
        o = canvasEl.width,
        s = canvasEl.height;
      switch (this.selectedDitheringMethod) {
        case "bitmap":
          this.binarizeImageSimple(n);
          break;
        case "Floyd-Steinberg":
          this.floydSteinbergDithering(n, o, s);
          break;
        case "Atkinson":
          this.atkinsonDithering(n, o, s);
          break;
        case "stretch":
          this.stretchDithering(n, o, s);
          break;
        case "Jarvis-Judice-Ninke":
          this.jarvisJudiceNinkeDithering(n, o, s);
          break;
        case "Stucki":
          this.stuckiDithering(n, o, s);
          break;
        case "Bayer_2x2":
          this.bayerDithering(n, o, s, 2);
          break;
        case "Bayer_4x4":
          this.bayerDithering(n, o, s, 4);
          break;
        case "Bayer_8x8":
          this.bayerDithering(n, o, s, 8);
          break;
        case "Clustered_4x4":
          this.clusteredDithering(n, o, s);
          break;
        case "Random":
          this.randomDithering(n);
          break;
      }
      ctx.putImageData(imageData, 0, 0);
    },
    binarizeImageSimple(e) {
      for (let t = 0; t < e.length; t += 4)
        (e[t] + e[t + 1] + e[t + 2]) / 3 >= this.threshold
          ? (e[t + 3] = 0)
          : ((e[t] = e[t + 1] = e[t + 2] = 0), (e[t + 3] = 255));
    },
    stretchDithering(e, t, r) {
      let n, o;
      this.stretchFactor >= 0
        ? ((n = 1), (o = 1 + this.stretchFactor))
        : ((n = 1 + Math.abs(this.stretchFactor)), (o = 1));
      const pixels = new Uint8ClampedArray(e.length);
      pixels.set(e);
      for (let i = 0; i < r; i += o)
        for (let c = 0; c < t; c += n) {
          const h = Math.min(c + n, t),
            a = Math.min(i + o, r);
          let m = 0,
            l = 0;
          for (let b = i; b < a; b++)
            for (let y = c; y < h; y++) {
              const v = (b * t + y) * 4;
              ((m += (e[v] + e[v + 1] + e[v + 2]) / 3), l++);
            }
          const g = m / l >= this.threshold ? 255 : 0;
          for (let b = i; b < a; b++)
            for (let y = c; y < h; y++) {
              const v = (b * t + y) * 4;
              g === 0
                ? ((pixels[v] = 0), (pixels[v + 1] = 0), (pixels[v + 2] = 0), (pixels[v + 3] = 255))
                : (pixels[v + 3] = 0);
            }
        }
      e.set(pixels);
    },
    floydSteinbergDithering(e, t, r) {
      const n = this.floydSteinbergFactor;
      for (let o = 0; o < r; o++)
        for (let s = 0; s < t; s++) {
          const i = (o * t + s) * 4,
            c = (e[i] + e[i + 1] + e[i + 2]) / 3,
            h = c < this.threshold ? 0 : 255,
            a = (c - h) * n;
          (h === 0 ? ((e[i] = e[i + 1] = e[i + 2] = 0), (e[i + 3] = 255)) : (e[i + 3] = 0),
            s + 1 < t && this.addError(e, s + 1, o, t, (a * 7) / 16),
            o + 1 < r &&
              (s - 1 >= 0 && this.addError(e, s - 1, o + 1, t, (a * 3) / 16),
              this.addError(e, s, o + 1, t, (a * 5) / 16),
              s + 1 < t && this.addError(e, s + 1, o + 1, t, (a * 1) / 16)));
        }
    },
    atkinsonDithering(e, t, r) {
      const n = this.atkinsonFactor;
      for (let o = 0; o < r; o++)
        for (let s = 0; s < t; s++) {
          const i = (o * t + s) * 4,
            c = (e[i] + e[i + 1] + e[i + 2]) / 3,
            h = c < this.threshold ? 0 : 255,
            a = ((c - h) * n) / 8;
          (h === 0 ? ((e[i] = e[i + 1] = e[i + 2] = 0), (e[i + 3] = 255)) : (e[i + 3] = 0),
            s + 1 < t && this.addError(e, s + 1, o, t, a),
            s + 2 < t && this.addError(e, s + 2, o, t, a),
            o + 1 < r &&
              (s - 1 >= 0 && this.addError(e, s - 1, o + 1, t, a),
              this.addError(e, s, o + 1, t, a),
              s + 1 < t && this.addError(e, s + 1, o + 1, t, a)),
            o + 2 < r && this.addError(e, s, o + 2, t, a));
        }
    },
    jarvisJudiceNinkeDithering(e, t, r) {
      const n = this.jarvisFactor;
      for (let o = 0; o < r; o++)
        for (let s = 0; s < t; s++) {
          const i = (o * t + s) * 4,
            c = (e[i] + e[i + 1] + e[i + 2]) / 3,
            h = c < this.threshold ? 0 : 255,
            a = ((c - h) * n) / 48;
          (h === 0 ? ((e[i] = e[i + 1] = e[i + 2] = 0), (e[i + 3] = 255)) : (e[i + 3] = 0),
            s + 1 < t && this.addError(e, s + 1, o, t, a * 7),
            s + 2 < t && this.addError(e, s + 2, o, t, a * 5),
            o + 1 < r &&
              (s - 2 >= 0 && this.addError(e, s - 2, o + 1, t, a * 3),
              s - 1 >= 0 && this.addError(e, s - 1, o + 1, t, a * 5),
              this.addError(e, s, o + 1, t, a * 7),
              s + 1 < t && this.addError(e, s + 1, o + 1, t, a * 5),
              s + 2 < t && this.addError(e, s + 2, o + 1, t, a * 3)),
            o + 2 < r &&
              (s - 2 >= 0 && this.addError(e, s - 2, o + 2, t, a * 1),
              s - 1 >= 0 && this.addError(e, s - 1, o + 2, t, a * 3),
              this.addError(e, s, o + 2, t, a * 5),
              s + 1 < t && this.addError(e, s + 1, o + 2, t, a * 3),
              s + 2 < t && this.addError(e, s + 2, o + 2, t, a * 1)));
        }
    },
    stuckiDithering(e, t, r) {
      const n = this.stuckiFactor;
      for (let o = 0; o < r; o++)
        for (let s = 0; s < t; s++) {
          const i = (o * t + s) * 4,
            c = (e[i] + e[i + 1] + e[i + 2]) / 3,
            h = c < this.threshold ? 0 : 255,
            a = ((c - h) * n) / 42;
          (h === 0 ? ((e[i] = e[i + 1] = e[i + 2] = 0), (e[i + 3] = 255)) : (e[i + 3] = 0),
            s + 1 < t && this.addError(e, s + 1, o, t, a * 8),
            s + 2 < t && this.addError(e, s + 2, o, t, a * 4),
            o + 1 < r &&
              (s - 2 >= 0 && this.addError(e, s - 2, o + 1, t, a * 2),
              s - 1 >= 0 && this.addError(e, s - 1, o + 1, t, a * 4),
              this.addError(e, s, o + 1, t, a * 8),
              s + 1 < t && this.addError(e, s + 1, o + 1, t, a * 4),
              s + 2 < t && this.addError(e, s + 2, o + 1, t, a * 2)),
            o + 2 < r &&
              (s - 2 >= 0 && this.addError(e, s - 2, o + 2, t, a * 1),
              s - 1 >= 0 && this.addError(e, s - 1, o + 2, t, a * 2),
              this.addError(e, s, o + 2, t, a * 4),
              s + 1 < t && this.addError(e, s + 1, o + 2, t, a * 2),
              s + 2 < t && this.addError(e, s + 2, o + 2, t, a * 1)));
        }
    },
    bayerDithering(e, t, r, n) {
      let o;
      n === 2
        ? (o = [
            [0, 2],
            [3, 1],
          ])
        : n === 4
          ? (o = [
              [0, 8, 2, 10],
              [12, 4, 14, 6],
              [3, 11, 1, 9],
              [15, 7, 13, 5],
            ])
          : (o = [
              [0, 48, 12, 60, 3, 51, 15, 63],
              [32, 16, 44, 28, 35, 19, 47, 31],
              [8, 56, 4, 52, 11, 59, 7, 55],
              [40, 24, 36, 20, 43, 27, 39, 23],
              [2, 50, 14, 62, 1, 49, 13, 61],
              [34, 18, 46, 30, 33, 17, 45, 29],
              [10, 58, 6, 54, 9, 57, 5, 53],
              [42, 26, 38, 22, 41, 25, 37, 21],
            ]);
      const s = 255 / (n * n);
      for (let i = 0; i < r; i++)
        for (let c = 0; c < t; c++) {
          const h = (i * t + c) * 4,
            a = (e[h] + e[h + 1] + e[h + 2]) / 3,
            m = o[i % n][c % n] * s + (this.threshold - 128);
          const value = a < m ? 0 : 255;
          if (value === 0) {
            e[h] = e[h + 1] = e[h + 2] = 0;
            e[h + 3] = 255;
          } else {
            e[h + 3] = 0;
          }
        }
    },
    clusteredDithering(e, t, r) {
      const n = [
          [8, 3, 4],
          [6, 1, 2],
          [7, 5, 9],
        ],
        o = 255 / 9;
      for (let s = 0; s < r; s++)
        for (let i = 0; i < t; i++) {
          const c = (s * t + i) * 4,
            h = (e[c] + e[c + 1] + e[c + 2]) / 3,
            a = n[s % 3][i % 3] * o + (this.threshold - 128);
          const value = h < a ? 0 : 255;
          if (value === 0) {
            e[c] = e[c + 1] = e[c + 2] = 0;
            e[c + 3] = 255;
          } else {
            e[c + 3] = 0;
          }
        }
    },
    randomDithering(e) {
      for (let t = 0; t < e.length; t += 4) {
        const r = (e[t] + e[t + 1] + e[t + 2]) / 3,
          n = (Math.random() - 0.5) * 50;
        const value = r < this.threshold + n ? 0 : 255;
        if (value === 0) {
          e[t] = e[t + 1] = e[t + 2] = 0;
          e[t + 3] = 255;
        } else {
          e[t + 3] = 0;
        }
      }
    },
    addError(e, t, r, n, o) {
      const s = (r * n + t) * 4;
      ((e[s] = Math.max(0, Math.min(255, e[s] + o))),
        (e[s + 1] = Math.max(0, Math.min(255, e[s + 1] + o))),
        (e[s + 2] = Math.max(0, Math.min(255, e[s + 2] + o))));
    },
    optimizeSvgPaths(e) {
      const parser = new DOMParser().parseFromString(e, "image/svg+xml");
      let n = Array.from(parser.querySelectorAll("path")),
        o = "";
      ((n = n.filter((a) => a.getAttribute("opacity") !== "0")),
        n.forEach((a) => {
          let l = a.getAttribute("d").match(/[MLHVCSQTAZ][^MLHVCSQTAZ]*/g);
          if (!l) return;
          let f = [],
            g = [],
            b = null,
            y = null;
          function v(k, x, C) {
            const [S, F] = k,
              [E, R] = x,
              [Q, Y] = C;
            return (S === E && E === Q) || (F === R && R === Y);
          }
          for (let k = 0; k < l.length; k++) {
            const x = l[k],
              C = x[0];
            let S = x.slice(1).trim().split(/[ ,]+/).map(parseFloat);
            if (C === "M") ((y = S), (b = S), f.push(`M ${S.join(" ")}`), (g = [S]));
            else if (C === "L") {
              if ((g.push(S), g.length === 3))
                if (v(g[0], g[1], g[2])) g.splice(1, 1);
                else {
                  const [F, E] = g.shift();
                  (F !== b[0] || E !== b[1]) && f.push(`L ${F} ${E}`);
                }
            } else if (C === "Z") {
              (g.push(y), g.length === 3 && v(g[0], g[1], g[2]) && g.splice(1, 1));
              const F = g[g.length - 1];
              (F[0] === y[0] && F[1] === y[1] && g.pop(),
                g.forEach(([E, R]) => {
                  f.push(`L ${E} ${R}`);
                }),
                f.push("Z"),
                (g = []));
            } else f.push(x);
          }
          (g.length > 0 &&
            !f.includes("Z") &&
            g.forEach(([k, x]) => {
              f.push(`L ${k} ${x}`);
            }),
            (o += " " + f.join(" ")));
        }));
      const i = e.match(/<svg[^>]*>/)[0].replace(/desc="[^"]*"\s*/, "");
      let c = parser.querySelector("desc");
      if (c) c.textContent = "Vectorized and refined by PeekMarket";
      else {
        const a = parser.createElement("desc");
        ((a.textContent = "Vectorized and refined by PeekMarket"),
          parser.documentElement.insertBefore(a, parser.documentElement.firstChild));
      }
      return `${i}<desc>Binarized and Traced by PeekMarket</desc><path fill="rgb(0,0,0)" d="${o.trim()}" /></svg>`;
    },
    enlargeAndVectorizeForBatch() {
      return this.generateSvgFromCanvas();
    },
    generateSvgFromCanvas() {
      const canvasEl = this.$refs.canvas;
      canvasEl.getContext("2d");
      const t = canvasEl.width,
        r = canvasEl.height,
        n = 2,
        canvas = document.createElement("canvas"),
        ctx = canvas.getContext("2d");
      ((canvas.width = t * n),
        (canvas.height = r * n),
        (ctx.imageSmoothingEnabled = false),
        ctx.drawImage(canvasEl, 0, 0, t, r, 0, 0, canvas.width, canvas.height));
      const i = ImageTracer.getImgdata(canvas),
        c = Math.min(canvas.width, canvas.height),
        a = 2500 / c,
        m = {
          ltres: 0.001,
          qtres: -1,
          pathomit: 0,
          rightangleenhance: true,
          strokewidth: 0,
          linefilter: true,
          scale: a,
          roundcoords: 0,
          viewbox: false,
          desc: false,
        },
        l = ImageTracer.imagedataToSVG(i, m);
      return this.optimizeSvgPaths(l);
    },
    enlargeAndVectorize() {
      const e = this.generateSvgFromCanvas(),
        blob = new Blob([e], {
          type: "image/svg+xml",
        }),
        link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      const n = new Date(),
        o = `PeekMarket_${n.getFullYear()}_${String(n.getMonth() + 1).padStart(2, "0")}_${String(n.getDate()).padStart(2, "0")}_${String(n.getHours()).padStart(2, "0")}_${String(n.getMinutes()).padStart(2, "0")}`;
      ((link.download = `${o}.svg`), document.body.appendChild(link), link.click(), document.body.removeChild(link));
    },
    downloadRasterImage() {
      this.user
        ? (this.processDownload(),
          this.$store
            .dispatch("incrementPngs", {
              uid: this.user.uid,
            })
            .then(() => {})
            .catch((e) => {}))
        : this.downloadCount < 10
          ? (this.processDownload(),
            this.downloadCount++,
            localStorage.setItem("downloadCount", this.downloadCount.toString()))
          : this.openLoginModal();
    },
    async processDownload() {
      const e = new Date(),
        t = `PeekMarket_${e.getFullYear()}_${String(e.getMonth() + 1).padStart(2, "0")}_${String(e.getDate()).padStart(2, "0")}_${String(e.getHours()).padStart(2, "0")}_${String(e.getMinutes()).padStart(2, "0")}`,
        canvasEl = this.$refs.canvas,
        n = Math.min(canvasEl.width, canvasEl.height),
        s = 2e3 / n,
        i = Math.round(canvasEl.width * s),
        c = Math.round(canvasEl.height * s),
        canvas = document.createElement("canvas"),
        ctx = canvas.getContext("2d");
      ((canvas.width = i),
        (canvas.height = c),
        (ctx.imageSmoothingEnabled = false),
        ctx.drawImage(canvasEl, 0, 0, canvasEl.width, canvasEl.height, 0, 0, canvas.width, canvas.height));
      const dataUrl = canvas.toDataURL("image/png");
      try {
        const l = setPngDpi(dataUrl, 72),
          response = await fetch(l).then((y) => y.blob()),
          url = URL.createObjectURL(response),
          link = document.createElement("a");
        ((link.href = url), (link.download = `${t}.png`), link.click(), URL.revokeObjectURL(url));
      } catch (error) {
        console.error("Error adding DPI metadata:", error);
        const response = await fetch(dataUrl).then((y) => y.blob()),
          url = URL.createObjectURL(response),
          link = document.createElement("a");
        ((link.href = url), (link.download = `${t}.png`), link.click(), URL.revokeObjectURL(url));
      }
    },
    initializeDownloadCount() {
      const e = localStorage.getItem("downloadCount");
      e !== null ? (this.downloadCount = parseInt(e, 10)) : localStorage.setItem("downloadCount", "0");
    },
    adoptUpload(img, name = "") {
      // PeekMarket workspace: a new upload restarts the chain of modes
      this.workspaceRev = setOriginal(img, "blackwhite", name);
    },
    publishToWorkspace() {
      const canvasEl = this.$refs.canvas;
      if (!this.originalImage || !canvasEl || !canvasEl.width || !canvasEl.height) return;
      // the dithered pixels, enlarged by a whole factor without smoothing so they stay crisp
      const snapshot = opaqueCopy(canvasEl, { smooth: false });
      const k = Math.max(1, Math.floor(1600 / Math.max(snapshot.width, snapshot.height)));
      publish("blackwhite", { key: fingerprint(snapshot), canvas: () => opaqueCopy(snapshot, { scale: k, smooth: false }) });
    },
    loadInitialImage() {
      // PeekMarket workspace: an image uploaded in another mode replaces the start image (see activated)
      if (originalRev()) return;
      this.logResolution = 0;
      const img = new Image();
      ((img.onload = () => {
        this.setImage(img);
      }),
        (img.src = "start.jpg"));
    },
    showNotification() {
      this.$q.notify({
        message: "You can drag'n'drop your image on the field",
        color: "black",
        textColor: "white",
        position: "top-right",
        timeout: 3e3,
        actions: [
          {
            icon: "close",
            color: "white",
          },
        ],
        classes: "custom-notify-position",
      });
    },
    initializeAuthState() {
      onAuthStateChanged(auth, async (e) => {
        if (e)
          try {
            ((this.isLoadingUser = true),
              await this.fetchUser({
                uid: e.uid,
                name: e.displayName,
                email: e.email,
              }),
              (this.userDataLoaded = true));
          } catch (error) {
            (console.error("Failed to fetch or create user:", error), (this.userDataLoaded = false));
          } finally {
            this.isLoadingUser = false;
          }
        else (this.clearUser(), (this.userDataLoaded = false), (this.isLoadingUser = false));
      });
    },
    async refreshUser() {
      if (this.user && this.user.uid)
        try {
          (await this.fetchUser({
            uid: this.user.uid,
            name: this.user.name,
            email: this.user.email,
          }),
            (this.userDataLoaded = true));
        } catch (error) {
          (console.error("Failed to refresh user:", error), (this.userDataLoaded = false));
        }
    },
    openInfoModal() {
      this.infoModalVisible = true;
    },
    loadImageFromFile(e) {
      const reader = new FileReader();
      ((reader.onload = (r) => {
        const img = new Image();
        ((img.onload = () => (this.adoptUpload(img, e.name), this.setImage(img))), (img.src = r.target.result));
      }),
        reader.readAsDataURL(e));
    },
    openBatchProcessor() {
      this.batchProcessorVisible = true;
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
    async processFileForBatch(e, t) {
      const r = this.originalImage,
        n = this.croppedArea;
      return new Promise((o, s) => {
        const reader = new FileReader();
        ((reader.onload = (c) => {
          const img = new Image();
          ((img.onload = async () => {
            try {
              const canvas = document.createElement("canvas"),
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
                    (this.maxResolution = img2.width),
                    (this.resolution = img2.width > 5 ? 200 : img2.width),
                    await this.updateDisplayImage(true));
                  let f;
                  if (t === "svg") f = this.enlargeAndVectorizeForBatch();
                  else {
                    const canvasEl = this.$refs.canvas,
                      b = Math.min(canvasEl.width, canvasEl.height),
                      v = 2e3 / b,
                      k = Math.round(canvasEl.width * v),
                      x = Math.round(canvasEl.height * v),
                      canvas2 = document.createElement("canvas"),
                      ctx2 = canvas2.getContext("2d");
                    ((canvas2.width = k),
                      (canvas2.height = x),
                      (t === "jpeg" || t === "jpg") && ((ctx2.fillStyle = "white"), ctx2.fillRect(0, 0, k, x)),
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
                      ),
                      t === "jpeg" || t === "jpg"
                        ? (f = setJpegDpi(canvas2.toDataURL("image/jpeg", 0.9), 72))
                        : (f = setPngDpi(canvas2.toDataURL("image/png"), 72)));
                  }
                  o({
                    originalName: e.name,
                    processedData: f,
                  });
                } catch (error) {
                  s(error);
                } finally {
                  ((this.originalImage = r), (this.croppedArea = n));
                }
              }),
                (img2.src = canvas.toDataURL()));
            } catch (error) {
              s(error);
            }
          }),
            (img.onerror = () => s(new Error("Failed to load image"))),
            (img.src = c.target.result));
        }),
          (reader.onerror = () => s(new Error("Failed to read file"))),
          reader.readAsDataURL(e));
      });
    },
    async processDownloadPng() {
      const canvasEl = this.$refs.canvas,
        t = Math.min(canvasEl.width, canvasEl.height),
        n = 2e3 / t,
        o = Math.round(canvasEl.width * n),
        s = Math.round(canvasEl.height * n),
        canvas = document.createElement("canvas"),
        ctx = canvas.getContext("2d");
      ((canvas.width = o),
        (canvas.height = s),
        (ctx.imageSmoothingEnabled = false),
        ctx.drawImage(canvasEl, 0, 0, canvasEl.width, canvasEl.height, 0, 0, canvas.width, canvas.height));
      const dataUrl = canvas.toDataURL("image/png");
      return setPngDpi(dataUrl, 300);
    },
    async processDownloadJpeg() {
      const canvasEl = this.$refs.canvas,
        t = Math.min(canvasEl.width, canvasEl.height),
        n = 2e3 / t,
        o = Math.round(canvasEl.width * n),
        s = Math.round(canvasEl.height * n),
        canvas = document.createElement("canvas"),
        ctx = canvas.getContext("2d");
      ((canvas.width = o),
        (canvas.height = s),
        (ctx.fillStyle = "white"),
        ctx.fillRect(0, 0, o, s),
        (ctx.imageSmoothingEnabled = false),
        ctx.drawImage(canvasEl, 0, 0, canvasEl.width, canvasEl.height, 0, 0, canvas.width, canvas.height));
      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      return setJpegDpi(dataUrl, 300);
    },
    async decreaseCredits({ uid, awaitTime }) {
      return this.$store.dispatch("decreaseCredits", {
        uid: uid,
        awaitTime: awaitTime,
      });
    },
    onBatchProcessComplete(e) {
      this.$q.notify({
        color: "grey-8",
        message: `Batch processing completed! Processed ${e.processedFiles} files, used ${e.creditsUsed} credits.`,
        timeout: 4e3,
        position: "top",
      });
    },
  },
  mounted() {
    (this.loadContent(),
      this.initializeAuthState(),
      this.initializeDownloadCount(),
      this.showNotification(),
      this.loadInitialImage(),
      this.$store.dispatch("fetchBatchSettings"),
      window.addEventListener("resize", this.adjustCanvasSize),
      this.adjustCanvasSize(),
      (this.downloadCount = parseInt(localStorage.getItem("downloadCount")) || 0));
  },
  beforeUnmount() {
    window.removeEventListener("resize", this.adjustCanvasSize);
  },
  // PeekMarket workspace (src/utils/workspace.js): this page is kept alive between visits; it
  // starts from the latest upload of any mode and hands its result to the next mode.
  activated() {
    this.currentMode = "blackwhite";
    enterMode("blackwhite");
    const rev = originalRev();
    if (rev && rev !== this.workspaceRev) {
      this.workspaceRev = rev;
      this.logResolution = 0;
      this.setImage(originalInput().canvas());
    }
    this.$nextTick(() => this.adjustCanvasSize());
  },
  beforeRouteLeave(to, from, next) {
    this.publishToWorkspace();
    next();
  },
};
</script>

<style scoped>
* {
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  -o-user-select: none;
  font-family:
    Space Grotesk,
    sans-serif !important;
}
body {
  background-color: #000;
}
.soft-modern {
  font-family:
    Space Grotesk,
    sans-serif !important;
  background-color: #000;
  color: #333;
}
.grid-container {
  display: grid;
  grid-template-rows: 60px 1fr 50px;
  grid-template-columns: 320px 1fr;
  height: Calc(100vh - 100px);
  margin-top: 0;
  border-radius: 10px;
}
.main {
  grid-row: 1 / 3;
  grid-column: 1 / 3;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #000;
  padding: 0 20px;
  border-radius: 0 10px 10px 0;
  box-shadow: 0 4px 6px #0000001a;
}
.drop-zone {
  width: 100%;
  height: 100%;
  padding: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
  transition: background-color 0.3s ease;
}
.footer {
  grid-row: 3 / 4;
  grid-column: 1 / 3;
  padding: 10px;
}
canvas {
  display: block;
  cursor: crosshair;
  image-rendering: pixelated;
}
.grid-container {
  max-width: 1400px;
  margin: auto;
}
.main,
.q-page,
.footer {
  background-color: #fff;
}
.dragndroptitle {
  font-size: 3em;
}
.custom-slider .q-slider__track {
  background-color: #fff;
  height: 4px;
}
.custom-slider .q-slider__thumb {
  width: 20px;
  height: 20px;
  background-color: #fff;
  border: none;
}
.custom-slider .q-slider__thumb:before {
  content: "";
  display: block;
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  height: 100%;
  background-color: #000;
}
.custom-slider .q-slider__label {
  color: #fff;
}
.custom-slider .q-slider__track {
  background-color: #fff;
  height: 4px;
}
.custom-slider .q-slider__track-container {
  background-color: #000;
  opacity: 1;
}
.custom-slider .q-slider__thumb {
  width: 20px;
  height: 20px;
  background-color: #fff;
}
.custom-slider .q-slider__thumb:before {
  content: "";
}
.custom-slider .q-slider__label {
  color: #fff;
  font-family:
    Space Grotesk,
    sans-serif;
}
.q-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: -15px;
}
.q-btn {
  min-height: 10px;
}
.q-field__label {
  color: #fff;
}
.input_url {
  width: 240px;
  background: #fff;
  border-radius: 10px;
  margin-top: 20px;
  padding: 2px;
}
.custom-dialog .dialog-header {
  background-color: #24292e;
  color: #fff;
}
.custom-dialog .dialog-content {
  font-family:
    Space Grotesk,
    sans-serif;
  color: #fff;
}
.custom-dialog .dialog-actions {
  background-color: #000;
}
.dialog-button {
  min-height: 20px;
  font-family:
    Space Grotesk,
    sans-serif;
}
.q-dialog {
  width: 300px;
}
.custom-dialog {
  border-radius: 10px;
  background-color: #24292e;
}
.dialog-content {
  color: #fff;
  background-color: #fff;
}
.custom-notify-position {
  transform: translateY(60px);
}
.layout-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
  max-width: 1920px;
  margin: auto;
}
.main-content {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #fff;
}
.modal .q-card {
  background-color: #000;
  color: #fff;
  min-width: 400px;
  border-radius: 10px;
}
.modal-credits .custom-input {
  padding: 10px;
  background-color: #000;
  color: #fff;
  width: 100%;
  font-size: 24px;
}
.modal-credits .q-card__actions {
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
    text-shadow: 0 0 25px #fff;
  }
  50% {
    text-shadow: 0 0 5px #fff;
  }
}
.sidebar {
  flex: 0 0 300px;
  padding-left: 30px;
  margin-left: 30px;
  background-color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  overflow-y: auto;
}
.sidebar::-webkit-scrollbar {
  width: 10px;
}
.sidebar::-webkit-scrollbar-track {
  background: transparent;
}
.sidebar::-webkit-scrollbar-thumb {
  background-color: #fff;
  border-radius: 10px;
  border: 2px solid transparent;
}
.sidebar::-webkit-scrollbar-thumb:hover {
  background-color: #333;
}
.sidebar {
  scrollbar-width: thin;
  scrollbar-color: black transparent;
}
.logo_title {
  padding-left: 12px;
  font-weight: 600;
  font-size: 18px;
  margin-bottom: 24px;
  line-height: 1em;
}
@keyframes rotation {
  0% {
    transform: rotateY(0);
  }
  to {
    transform: rotateY(360deg);
  }
}
.modal-info {
  padding: 20px;
}
.copyright {
  position: fixed;
  font-size: 14px;
  right: 0;
  bottom: 0;
  color: #666;
  background-color: #fffc;
  padding: 5px 10px;
  border-radius: 5px;
  z-index: 1000;
}
.copyright a {
  color: #000;
  text-decoration: none;
}
.copyright a:hover {
  text-decoration: underline;
}
.logo_img {
  perspective: 1000px;
}
.rotate-image {
  animation: rotation 30s infinite linear;
  transform-style: preserve-3d;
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
.toolbar_item {
  margin-top: 7px;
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
.spacer {
  height: 20px;
}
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
.modal-batch-access .q-card__actions {
  justify-content: end;
}
.project-link {
  color: #fff;
  text-decoration: underline;
}
.project-link:hover {
  color: #ccc;
}
</style>

<style>
.q-menu {
  border: 3px solid #000 !important;
  border-radius: 7px !important;
  background: #fff !important;
  padding: 0 !important;
  box-shadow: none !important;
  z-index: 1000 !important;
  transition: none !important;
}
</style>
