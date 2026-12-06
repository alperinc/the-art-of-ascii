<!--
  Recovered from assets/dpiUtils.5d265010.js (scope data-v-757c7c9a).
  Template decompiled from the compiled render function; see RECOVERY.md.
-->
<template>
  <q-dialog v-model="visible" class="batch-processor-dialog" :persistent="isProcessing">
    <q-card class="batch-processor-card">
      <q-card-section class="dialog-header">
        <div class="dialog-title">BATCH PROCESS</div>
        <q-btn flat round dense icon="close" @click="closeModal" class="close-btn" />
      </q-card-section>
      <q-card-section class="dialog-content">
        <div v-if="!isProcessing" class="file-selection-section">
          <h3>SELECT FILES OR ARCHIVE</h3>
          <div :class="['drop-zone', { 'drag-over': isDragOver }]" @dragover.prevent="handleDragOver" @dragleave.prevent="handleDragLeave" @drop.prevent="handleDrop" @click="triggerFileInput">
            <div class="drop-zone-content">
              <div class="drop-zone-icon">
                <i class="material-icons">cloud_upload</i>
              </div>
              <div class="drop-zone-text">
                <div class="drop-zone-title"> Drop image files or ZIP archives here </div>
                <div class="drop-zone-subtitle"> or click to browse (folders via Browse only) </div>
              </div>
            </div>
          </div>
          <input ref="fileInput" type="file" multiple="" accept="image/*,.zip" @change="handleFileSelection" style="display: none" />
          <input ref="folderInput" type="file" multiple="" webkitdirectory="" accept="image/*" @change="handleFileSelection" style="display: none" />
          <div :class="['browse-buttons', { 'browse-buttons--hidden': selectedFiles.length > 0 }]">
            <CustomButton :clickAction="triggerFileInput" buttonText="BROWSE FILES" iconName iconColor="#000" :borderWidth="3" isInverted class="browse-btn" />
            <CustomButton :clickAction="triggerFolderInput" buttonText="BROWSE FOLDER" iconName iconColor="#000" :borderWidth="3" isInverted class="browse-btn" />
          </div>
          <div v-if="selectedFiles.length > 0" class="files-preview">
            <div class="files-count">{{ selectedFiles.length }} files selected </div>
            <div class="files-list">
              <div v-for="(o, u) in showAllFiles ? selectedFiles : selectedFiles.slice(0, 5)" :key="u" class="file-item">
                <button @click="removeFile(u)" class="remove-file-btn" title="Remove file">
                  <i class="material-icons">close</i>
                </button>
                <span class="file-name">{{ o.name }}</span>
              </div>
              <div v-if="selectedFiles.length > 5" class="more-files" @click="toggleShowAllFiles" :title="showAllFiles ? 'Show less files' : 'Show all files'">{{ showAllFiles ? 'Show less files' : `+${selectedFiles.length - 5} more files` }}</div>
            </div>
            <div class="format-selection">
              <h4>OUTPUT FORMAT</h4>
              <div class="format-options">
                <label class="format-option">
                  <input type="radio" v-model="selectedFormat" value="png" @change="updateCreditCost" />
                  <span class="format-label"><strong>PNG</strong> - {{ isMonochrome ? getMonochromeBatchPrice('png') : getBatchPrice('png') }} credit{{ (isMonochrome ? getMonochromeBatchPrice('png') : getBatchPrice('png')) !== 1 ? 's' : '' }} per file </span>
                </label>
                <label class="format-option">
                  <input type="radio" v-model="selectedFormat" value="jpeg" @change="updateCreditCost" />
                  <span class="format-label"><strong>JPEG</strong> - {{ isMonochrome ? getMonochromeBatchPrice('jpeg') : getBatchPrice('jpeg') }} credit{{ (isMonochrome ? getMonochromeBatchPrice('jpeg') : getBatchPrice('jpeg')) !== 1 ? 's' : '' }} per file </span>
                </label>
                <label class="format-option">
                  <input type="radio" v-model="selectedFormat" value="svg" @change="updateCreditCost" />
                  <span class="format-label"><strong>SVG</strong> - {{ isMonochrome ? getMonochromeBatchPrice('svg') : getBatchPrice('svg') }} credit{{ (isMonochrome ? getMonochromeBatchPrice('svg') : getBatchPrice('svg')) !== 1 ? 's' : '' }} per file </span>
                </label>
              </div>
              <div class="total-cost">
                <div v-if="discountInfo.discount > 0" class="discount-info">
                  <span class="original-cost">Original: {{ discountInfo.originalCost }} credit{{ discountInfo.originalCost !== 1 ? 's' : '' }}</span>
                  <span class="discount-amount">Discount: -{{ discountInfo.discount }} credit{{ discountInfo.discount !== 1 ? 's' : '' }}</span>
                  <div v-if="discountInfo.appliedDiscounts.length > 0" class="discount-details">
                    <div v-for="o in discountInfo.appliedDiscounts" :key="o.fileNumber" class="discount-item">{{ o.reason }}</div>
                  </div>
                </div>
                <div class="final-cost"> Total cost: {{ totalCreditCost }} credit{{ totalCreditCost !== 1 ? 's' : '' }}</div>
                <div v-if="user" class="credits-after"> Credits after: {{ creditsAfterEstimate }}</div>
                <div v-if="user && totalCreditCost > user.credits" class="insufficient-credits-warning"> You have insufficient credits. You can start the process; it will stop automatically when credits run out. Processed files will still be saved. </div>
              </div>
            </div>
            <div class="process-actions">
              <div class="action-buttons">
                <CustomButton :clickAction="clearFiles" buttonText="CLEAR" iconSrc="/assets/icons/close.svg" iconColor="#000" isInverted class="clear-btn" />
                <CustomButton :clickAction="confirmProcessing" buttonText="NEXT" iconSrc="/assets/icons/up_arrow.svg" iconColor="#000" customRotation="rotate(90deg)" isInverted class="process-btn" />
              </div>
            </div>
          </div>
        </div>
        <div v-if="isProcessing" class="processing-section">
          <h3>PROCESSING</h3>
          <div class="progress-container">
            <q-linear-progress :value="progress" color="black" size="20px" class="progress-bar" />
            <div class="progress-text">{{ currentFileIndex + 1 }} / {{ totalFiles }} - {{ currentFileName }}</div>
          </div>
          <div class="processing-actions">
            <CustomButton :clickAction="cancelProcessingAndDownload" buttonText="CANCEL & DOWNLOAD" iconName iconColor="#000" isInverted class="cancel-processing-btn" />
          </div>
        </div>
        <div v-if="results.length > 0" class="results-section">
          <h3>RESULTS</h3>
          <div class="results-info">
            <div class="results-count">{{ results.length }} files processed successfully <span v-if="isCancelled" class="partial-processing"> ({{ totalFiles - results.length }} files remaining) </span></div>
            <div class="credits-used">Credits used: {{ creditsUsed }}</div>
            <div v-if="isCancelled" class="cancellation-notice"> ⚠️ Processing was cancelled. You can download the processed files above. </div>
          </div>
          <CustomButton :clickAction="downloadResults" buttonText="DOWNLOAD ARCHIVE" iconName iconColor="#000" isInverted class="download-btn" />
        </div>
        <div v-if="errors.length > 0" class="error-section">
          <h3>ERRORS</h3>
          <div class="error-list">
            <div v-for="(o, u) in errors" :key="u" class="error-item">{{ o }}</div>
          </div>
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
  <q-dialog v-model="confirmDialogVisible" persistent>
    <q-card class="confirm-dialog-card">
      <q-card-section class="confirm-header">
        <div class="dialog-title">CONFIRM BATCH PROCESSING</div>
        <q-btn flat round dense icon="close" @click="cancelProcessing" />
      </q-card-section>
      <q-card-section class="confirm-content">
        <div class="content-block">
          <div class="block-title">PROCESSING DETAILS</div>
          <div class="confirm-details">
            <div class="confirm-item">
              <span class="confirm-label">FILES TO PROCESS:</span>
              <span class="confirm-value">{{ selectedFiles.length }}</span>
            </div>
            <div class="confirm-item">
              <span class="confirm-label">OUTPUT FORMAT:</span>
              <span class="confirm-value">{{ selectedFormat.toUpperCase() }}</span>
            </div>
            <div class="confirm-item">
              <span class="confirm-label">TOTAL COST:</span>
              <span class="confirm-value">{{ totalCreditCost }} CREDIT{{ totalCreditCost !== 1 ? 'S' : '' }}</span>
            </div>
            <div v-if="discountInfo.discount > 0" class="confirm-discount">
              <div class="confirm-item">
                <span class="confirm-label">ORIGINAL COST:</span>
                <span class="confirm-value">{{ discountInfo.originalCost }} CREDIT{{ discountInfo.originalCost !== 1 ? 'S' : '' }}</span>
              </div>
              <div class="confirm-item discount-applied">
                <span class="confirm-label">DISCOUNT:</span>
                <span class="confirm-value">-{{ discountInfo.discount }} CREDIT{{ discountInfo.discount !== 1 ? 'S' : '' }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="content-block">
          <div class="block-title">CURRENT SETTINGS</div>
          <div class="settings-grid">
            <div class="setting-item">
              <span class="setting-label">DITHERING:</span>
              <span class="setting-value">{{ processingSettings.ditheringMethod.toUpperCase() }}</span>
            </div>
            <div v-if="processingSettings.ditheringFactor" class="setting-item">
              <span class="setting-label">{{ processingSettings.ditheringFactor.name.toUpperCase() }} FACTOR:</span>
              <span class="setting-value">{{ processingSettings.ditheringFactor.value }}%</span>
            </div>
            <div class="setting-item">
              <span class="setting-label">BLUR:</span>
              <span class="setting-value">{{ processingSettings.blurAmount }}</span>
            </div>
            <div class="setting-item">
              <span class="setting-label">GRAIN SIZE:</span>
              <span class="setting-value">{{ processingSettings.grainSize }}</span>
            </div>
            <div v-if="selectedFormat === 'png' || selectedFormat === 'jpeg'" class="setting-item">
              <span class="setting-label">SIZE (MIN SIDE):</span>
              <span class="setting-value">{{ Math.round(processingSettings.pngSize / 1e3) }}K</span>
            </div>
            <div v-if="selectedFormat === 'png' || selectedFormat === 'jpeg'" class="setting-item">
              <span class="setting-label">DPI:</span>
              <span class="setting-value">{{ processingSettings.highDpi ? '300' : '72' }}</span>
            </div>
          </div>
        </div>
        <div v-if="processingSettings.palette && processingSettings.palette.length > 0" class="content-block">
          <div class="block-title">COLORS &amp; DENSITY</div>
          <div v-if="!processingSettings.autoGeneratePalette" class="colors-grid">
            <div v-for="(o, u) in processingSettings.palette" :key="u" class="color-item" :style="{ backgroundColor: o }">
              <span class="color-density">{{ processingSettings.thresholds[u] || 100 }}</span>
            </div>
          </div>
          <div class="palette-mode-info">
            <div class="palette-mode-item">
              <span class="palette-mode-label">PALETTE MODE:</span>
              <span class="palette-mode-value">{{ processingSettings.autoGeneratePalette ? `EXTRACT FROM EACH IMAGE (${processingSettings.selectedPaletteMethod})` : 'USE CURRENT PALETTE' }}</span>
            </div>
          </div>
        </div>
        <div class="content-block warning-block">
          <div class="block-title">NOTICE</div>
          <div class="warning-item critical-warning">
            <span>DO NOT CLOSE THIS PAGE DURING PROCESSING</span>
          </div>
          <div class="warning-item">
            <span>PROCESSING MAY TAKE SEVERAL MINUTES</span>
          </div>
        </div>
      </q-card-section>
      <q-card-actions class="confirm-actions">
        <q-btn label="CANCEL" color="white" text-color="black" class="action-btn" @click="cancelProcessing" />
        <q-btn label="START PROCESSING" color="black" text-color="white" class="action-btn" @click="confirmStartProcessing" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script>
import CustomButton from "components/CustomButton.vue";
import { mapGetters } from "vuex";

import BatchImageProcessor from "src/utils/BatchImageProcessor";

export default {
  name: "BatchProcessor",
  components: {
    CustomButton: CustomButton,
  },
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    user: {
      type: Object,
      default: null,
    },
    currentSettings: {
      type: Object,
      required: true,
    },
    decreaseCredits: {
      type: Function,
      required: true,
    },
    mainPageInstance: {
      type: Object,
      required: true,
    },
    processFileForBatch: {
      type: Function,
      required: true,
    },
    isMonochrome: {
      type: Boolean,
      default: false,
    },
  },
  emits: ["update:modelValue", "processComplete"],
  beforeUnmount() {
    this.removeUnloadWarning();
  },
  data() {
    return {
      selectedFiles: [],
      isProcessing: false,
      progress: 0,
      currentFileIndex: 0,
      currentFileName: "",
      totalFiles: 0,
      results: [],
      errors: [],
      creditsUsed: 0,
      confirmDialogVisible: false,
      beforeUnloadHandler: null,
      isDragOver: false,
      isCancelled: false,
      hasDownloaded: false,
      selectedFormat: localStorage.getItem("batchProcessorFormat") || "png",
      showAllFiles: false,
    };
  },
  computed: {
    ...mapGetters([
      "calculatePaymentPlan",
      "getBatchPrice",
      "calculateMonochromePaymentPlan",
      "getMonochromeBatchPrice",
    ]),
    visible: {
      get() {
        return this.modelValue;
      },
      set(e) {
        this.$emit("update:modelValue", e);
      },
    },
    totalCreditCost() {
      return (
        this.isMonochrome
          ? this.calculateMonochromePaymentPlan(this.selectedFormat, this.selectedFiles.length)
          : this.calculatePaymentPlan(this.selectedFormat, this.selectedFiles.length)
      ).totalCost;
    },
    creditsAfterEstimate() {
      if (!this.user) return "-";
      const e = Number(this.user.credits || 0) - Number(this.totalCreditCost || 0);
      return e < 0 ? 0 : e;
    },
    discountInfo() {
      const e = this.isMonochrome
        ? this.calculateMonochromePaymentPlan(this.selectedFormat, this.selectedFiles.length)
        : this.calculatePaymentPlan(this.selectedFormat, this.selectedFiles.length);
      return {
        originalCost:
          (this.isMonochrome
            ? this.getMonochromeBatchPrice(this.selectedFormat)
            : this.getBatchPrice(this.selectedFormat)) * this.selectedFiles.length,
        discount: e.totalDiscountUsed,
        finalCost: e.totalCost,
        appliedDiscounts: e.appliedDiscounts,
      };
    },
    processingSettings() {
      if (!this.mainPageInstance) return {};
      const e = {
        ditheringMethod: this.mainPageInstance.selectedDitheringMethod || "bitmap",
        blurAmount: this.mainPageInstance.blurAmount || 0,
        palette: this.mainPageInstance.palette || [],
        thresholds: this.mainPageInstance.thresholds || [],
        pngSize: this.mainPageInstance.pngSize || 1e3,
        grainSize: this.mainPageInstance.grainSize || 0,
        highDpi: this.mainPageInstance.highDpi || false,
        autoGeneratePalette: this.mainPageInstance.autoGeneratePalette || false,
        selectedPaletteMethod: this.mainPageInstance.selectedPaletteMethod || "K-Means",
      };
      if (this.mainPageInstance.selectedDitheringMethod && this.mainPageInstance.selectedDitheringMethod !== "bitmap") {
        const l = this.mainPageInstance.selectedDitheringMethod.toLowerCase().replace(/[\- ]/g, "");
        this.mainPageInstance.ditherFactors &&
          this.mainPageInstance.ditherFactors[l] &&
          (e.ditheringFactor = {
            name: this.mainPageInstance.selectedDitheringMethod,
            value: Math.round(this.mainPageInstance.ditherFactors[l] * 100),
          });
      }
      return e;
    },
  },
  watch: {
    selectedFormat(e) {
      localStorage.setItem("batchProcessorFormat", e);
    },
  },
  methods: {
    async closeModal() {
      (this.isProcessing && (await this.cancelProcessingAndDownload()), (this.visible = false), this.resetData());
    },
    triggerFileInput() {
      this.$refs.fileInput.click();
    },
    triggerFolderInput() {
      this.$refs.folderInput.click();
    },
    handleDragOver(e) {
      (e.preventDefault(), (this.isDragOver = true));
    },
    handleDragLeave(e) {
      (e.preventDefault(), (this.isDragOver = false));
    },
    async handleDrop(e) {
      (e.preventDefault(), (this.isDragOver = false));
      let l = [];
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) l = Array.from(e.dataTransfer.files);
      else if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
        const a = Array.from(e.dataTransfer.items);
        for (const r of a)
          if (r.kind === "file") {
            const t = r.getAsFile();
            t && l.push(t);
          }
      }
      l.length > 0
        ? await this.processSelectedFiles(l)
        : this.$q.notify({
            type: "negative",
            message: "No files detected in drop. Please try selecting files manually.",
          });
    },
    async handleFileSelection(e) {
      const l = Array.from(e.target.files);
      await this.processSelectedFiles(l);
    },
    async processSelectedFiles(e) {
      let l = [],
        a = false;
      for (const r of e)
        if (this.isArchiveFile(r)) {
          if (this.isZipFile(r))
            try {
              const n = await new BatchImageProcessor(
                this.currentSettings,
                "png",
                this.mainPageInstance,
              ).extractFilesFromArchive(r);
              l = l.concat(n);
            } catch {
              this.$q.notify({
                type: "negative",
                message: `Failed to extract ZIP archive: ${r.name}`,
              });
              return;
            }
          else {
            this.$q.notify({
              type: "negative",
              message: "RAR archives are not supported. Please use ZIP archives instead.",
            });
            return;
          }
        } else this.isFolder(r) ? (a = true) : this.isImageFile(r) && l.push(r);
      ((l = l.filter((r) => this.isImageFile(r))),
        (this.selectedFiles = l),
        a && l.length === 0
          ? this.$q.notify({
              type: "warning",
              message:
                'Folders cannot be processed via drag & drop. Please click "Browse" to select individual files, or create a ZIP archive of your images.',
              timeout: 8e3,
            })
          : l.length === 0
            ? this.$q.notify({
                type: "negative",
                message: "No supported image files found in the selected files",
              })
            : this.$q.notify({
                color: "grey-8",
                message: `Found ${l.length} image files to process`,
              }));
    },
    async confirmProcessing() {
      if (this.selectedFiles.length === 0) {
        this.$q.notify({
          type: "negative",
          message: "No files selected",
        });
        return;
      }
      this.confirmDialogVisible = true;
    },
    confirmStartProcessing() {
      ((this.confirmDialogVisible = false), this.startProcessing());
    },
    cancelProcessing() {
      this.confirmDialogVisible = false;
    },
    async cancelProcessingAndDownload() {
      ((this.isCancelled = true),
        (this.isProcessing = false),
        this.removeUnloadWarning(),
        this.$q.notify({
          type: "info",
          message: `Processing cancelled. ${this.results.length} files processed successfully.`,
        }),
        this.results.length > 0 &&
          (await this.downloadResults(),
          (this.hasDownloaded = true),
          this.$emit("processComplete", {
            results: this.results,
            creditsUsed: this.creditsUsed,
            cancelled: true,
            processedFiles: this.results.length,
            totalFiles: this.totalFiles,
          })));
    },
    clearFiles() {
      ((this.selectedFiles = []), (this.showAllFiles = false), (this.$refs.fileInput.value = ""));
    },
    removeFile(e) {
      this.selectedFiles.splice(e, 1);
    },
    toggleShowAllFiles() {
      this.showAllFiles = !this.showAllFiles;
    },
    getCreditCostForFormat(e) {
      return this.isMonochrome ? this.getMonochromeBatchPrice(e) : this.getBatchPrice(e);
    },
    updateCreditCost() {},
    async startProcessing() {
      ((this.isProcessing = true),
        (this.progress = 0),
        (this.currentFileIndex = 0),
        (this.totalFiles = this.selectedFiles.length),
        (this.results = []),
        (this.errors = []),
        (this.creditsUsed = 0),
        (this.isCancelled = false),
        (this.hasDownloaded = false),
        this.addUnloadWarning());
      try {
        const e = this.isMonochrome
          ? this.calculateMonochromePaymentPlan(this.selectedFormat, this.selectedFiles.length)
          : this.calculatePaymentPlan(this.selectedFormat, this.selectedFiles.length);
        this.user &&
          this.user.uid &&
          this.user.credits < e.totalCost &&
          this.$q.notify({
            type: "warning",
            message: `Not enough credits for full batch. Required: ${e.totalCost}, available: ${this.user.credits}. The process will stop when credits run out.`,
            timeout: 4e3,
            position: "top",
          });
        let l = false;
        for (let a = 0; a < this.selectedFiles.length && !this.isCancelled; a++) {
          ((this.currentFileIndex = a),
            (this.currentFileName = this.selectedFiles[a].name),
            (this.progress = a / this.totalFiles));
          try {
            const r = e.paymentPlan[a];
            if (this.isCancelled) break;
            if (r > 0 && this.user && this.user.uid && this.user.credits < r) {
              ((l = true), (this.isCancelled = true));
              break;
            }
            const t = await this.processFileForBatch(this.selectedFiles[a], this.selectedFormat);
            if (r > 0 && this.user && this.user.uid)
              for (let n = 0; n < r && !this.isCancelled; n++)
                try {
                  (await this.decreaseCredits({
                    uid: this.user.uid,
                    awaitTime: this.user.await,
                  }),
                    this.creditsUsed++);
                } catch {
                  try {
                    if ((await this.$store.dispatch("refreshCredits"), this.user.credits <= 0)) {
                      ((l = true), (this.isCancelled = true));
                      break;
                    }
                    (await this.decreaseCredits({
                      uid: this.user.uid,
                      awaitTime: this.user.await,
                    }),
                      this.creditsUsed++);
                  } catch {
                    ((l = true), (this.isCancelled = true));
                    break;
                  }
                }
            this.results.push(t);
          } catch (error) {
            (this.errors.push(`${this.selectedFiles[a].name}: ${error.message}`),
              console.error(`Error processing file ${this.selectedFiles[a].name}:`, error));
          }
        }
        (this.isCancelled || (this.progress = 1),
          (this.isProcessing = false),
          this.removeUnloadWarning(),
          this.results.length > 0 &&
            !this.hasDownloaded &&
            (await this.downloadResults(),
            this.$emit("processComplete", {
              results: this.results,
              creditsUsed: this.creditsUsed,
              appliedDiscounts: e.appliedDiscounts,
              cancelled: this.isCancelled,
              processedFiles: this.results.length,
              totalFiles: this.totalFiles,
            }),
            l &&
              this.$q.notify({
                type: "warning",
                message: "Processing stopped due to insufficient credits. Processed files were saved.",
                timeout: 4e3,
                position: "top",
              })));
      } catch (error) {
        ((this.isProcessing = false),
          this.removeUnloadWarning(),
          console.error("Batch processing error:", error),
          this.$q.notify({
            type: "negative",
            message: `Batch processing failed: ${error.message}`,
          }));
      }
    },
    async processFile(e) {
      return await new BatchImageProcessor(
        this.currentSettings,
        this.selectedFormat,
        this.mainPageInstance,
      ).processFile(e);
    },
    async downloadResults() {
      try {
        const e = (await import("jszip")).default,
          { saveAs } = await import("file-saver"),
          a = new e();
        for (const i of this.results) {
          const d = `${i.originalName.replace(/\.[^/.]+$/, "")}.${this.selectedFormat}`;
          if (this.selectedFormat === "svg") a.file(d, i.processedData);
          else {
            const g = await (await fetch(i.processedData)).blob();
            a.file(d, g);
          }
        }
        const r = await a.generateAsync({
            type: "blob",
          }),
          n = `PeekMarket_${new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19)}.zip`;
        (saveAs(r, n),
          this.$q.notify({
            color: "grey-8",
            message: `Downloaded ${n} with ${this.results.length} files`,
          }));
      } catch (error) {
        (console.error("Error creating zip:", error),
          this.$q.notify({
            type: "negative",
            message: "Failed to create download archive",
          }));
      }
    },
    isArchiveFile(e) {
      const l = ["zip", "rar"],
        r = (e.name.split("/").pop() || e.name).split(".").pop().toLowerCase();
      return l.includes(r);
    },
    isZipFile(e) {
      return (e.name.split("/").pop() || e.name).split(".").pop().toLowerCase() === "zip";
    },
    isFolder(e) {
      const l = e.name.includes("."),
        a = e.type === "",
        r = e.size === 0;
      return !l && (a || r);
    },
    isImageFile(e) {
      const l = ["jpg", "jpeg", "png", "gif", "bmp", "webp", "svg"],
        r = (e.name.split("/").pop() || e.name).split(".").pop().toLowerCase(),
        t = l.includes(r),
        n = e.type.startsWith("image/");
      return t || n;
    },
    resetData() {
      ((this.selectedFiles = []),
        (this.isProcessing = false),
        (this.progress = 0),
        (this.currentFileIndex = 0),
        (this.currentFileName = ""),
        (this.totalFiles = 0),
        (this.results = []),
        (this.errors = []),
        (this.creditsUsed = 0),
        (this.isDragOver = false),
        (this.showAllFiles = false),
        (this.isCancelled = false),
        (this.hasDownloaded = false));
    },
    addUnloadWarning() {
      ((this.beforeUnloadHandler = (e) => {
        if (this.isProcessing) {
          const l = "Batch processing is in progress. Closing the page will cancel the operation.";
          return (e.preventDefault(), (e.returnValue = l), l);
        }
      }),
        window.addEventListener("beforeunload", this.beforeUnloadHandler));
    },
    removeUnloadWarning() {
      this.beforeUnloadHandler &&
        (window.removeEventListener("beforeunload", this.beforeUnloadHandler), (this.beforeUnloadHandler = null));
    },
  },
};
</script>

<style scoped>
.batch-processor-dialog {
  max-width: 500px;
}
.batch-processor-card {
  width: 100%;
  max-width: 500px;
  font-family:
    Space Grotesk,
    sans-serif;
  border: 3px solid #000;
  border-radius: 7px;
  max-height: 90vh;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #000 transparent;
}
.batch-processor-card::-webkit-scrollbar {
  width: 6px;
}
.batch-processor-card::-webkit-scrollbar-track {
  background: transparent;
}
.batch-processor-card::-webkit-scrollbar-thumb {
  background-color: #000;
  border-radius: 3px;
}
.batch-processor-card::-webkit-scrollbar-thumb:hover {
  background-color: #333;
}
.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0;
  border-bottom: 1px solid #eee;
}
.dialog-title {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: #000;
  text-align: center;
  flex: 1;
}
.close-btn {
  color: #000;
}
.dialog-content {
  padding: 0 30px;
}
h3 {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #000;
  margin: 0 0 8px;
}
.file-selection-section {
  margin-bottom: 20px;
}
.drop-zone {
  border: 3px dashed #000;
  border-radius: 7px;
  padding: 30px;
  text-align: center;
  margin-bottom: 15px;
  background: #fff;
  transition: all 0.3s ease;
  cursor: pointer;
}
.drop-zone:hover {
  border-color: #000;
  background: #f9f9f9;
  border-style: solid;
}
.drop-zone.drag-over {
  border-color: #000;
  background: #e8f4fd;
  border-style: solid;
}
.drop-zone-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.drop-zone-icon {
  font-size: 48px;
  color: #000;
}
.drop-zone.drag-over .drop-zone-icon {
  color: #000;
}
.drop-zone-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.drop-zone-title {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: #000;
}
.drop-zone.drag-over .drop-zone-title {
  color: #000;
}
.drop-zone-subtitle {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #666;
}
.drop-zone.drag-over .drop-zone-subtitle {
  color: #666;
}
.files-preview {
  border: 3px solid #000;
  border-radius: 7px;
  padding: 12px;
  background: #fff;
  margin-top: 8px;
}
.files-count {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #000;
  margin-bottom: 8px;
}
.files-list {
  max-height: 120px;
  overflow-y: auto;
}
.file-item {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 12px;
  color: #666;
  padding: 4px 0;
  border-bottom: 1px solid #eee;
  display: flex;
  align-items: center;
  gap: 8px;
}
.file-item:last-child {
  border-bottom: none;
}
.file-name {
  flex: 1;
  word-break: break-word;
}
.remove-file-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 2px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  transition: all 0.2s ease;
  flex-shrink: 0;
}
.remove-file-btn:hover {
  background: #f5f5f5;
  color: #d32f2f;
}
.remove-file-btn i {
  font-size: 16px;
}
.more-files {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 12px;
  color: #666;
  font-style: italic;
  padding: 3px 8px;
  cursor: pointer;
  border-radius: 3px;
  transition: all 0.2s ease;
  text-align: center;
  margin-top: 3px;
}
.more-files:hover {
  background-color: #f0f0f0;
  color: #000;
  font-weight: 600;
}
.format-selection {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}
.format-selection h4 {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #000;
  margin: 0 0 10px;
}
.format-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 10px;
}
.format-option {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 4px 0;
}
.format-option input[type="radio"] {
  margin-right: 8px;
  accent-color: #000;
}
.format-label {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 12px;
  color: #000;
}
.total-cost {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #000;
  text-align: center;
  padding: 8px;
  background: #f5f5f5;
  border-radius: 3px;
}
.discount-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-bottom: 8px;
}
.original-cost {
  font-size: 12px;
  color: #666;
  text-decoration: line-through;
}
.discount-amount {
  font-size: 12px;
  color: #4caf50;
  font-weight: 700;
}
.final-cost {
  font-size: 16px;
  font-weight: 700;
  color: #000;
}
.discount-details {
  margin-top: 8px;
  padding: 8px;
  background: #f0f8f0;
  border-radius: 3px;
  border-left: 3px solid #4caf50;
}
.discount-item {
  font-size: 11px;
  color: #2e7d32;
  margin-bottom: 2px;
}
.discount-item:last-child {
  margin-bottom: 0;
}
.process-actions {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}
.action-buttons {
  display: flex;
  gap: 10px;
}
.process-btn,
.clear-btn {
  flex: 1;
}
.processing-section {
  margin-bottom: 20px;
}
.progress-container {
  border: 3px solid #000;
  border-radius: 7px;
  padding: 12px;
  background: #fff;
}
.progress-bar {
  margin-bottom: 8px;
}
.progress-text {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 12px;
  color: #666;
  text-align: center;
}
.results-section {
  margin-bottom: 20px;
}
.results-info {
  border: 3px solid #000;
  border-radius: 7px;
  padding: 12px;
  background: #fff;
  margin-bottom: 12px;
}
.results-count {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #000;
  margin-bottom: 3px;
}
.credits-used {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 12px;
  color: #666;
}
.download-btn {
  width: 100%;
}
.error-section {
  margin-bottom: 20px;
}
.error-list {
  border: 3px solid #000;
  border-radius: 7px;
  padding: 12px;
  background: #fff;
  max-height: 120px;
  overflow-y: auto;
}
.error-item {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 12px;
  color: #d32f2f;
  padding: 2px 0;
  border-bottom: 1px solid #eee;
}
.error-item:last-child {
  border-bottom: none;
}
.files-list::-webkit-scrollbar,
.error-list::-webkit-scrollbar {
  width: 6px;
}
.files-list::-webkit-scrollbar-track,
.error-list::-webkit-scrollbar-track {
  background: transparent;
}
.files-list::-webkit-scrollbar-thumb,
.error-list::-webkit-scrollbar-thumb {
  background-color: #000;
  border-radius: 3px;
}
.files-list::-webkit-scrollbar-thumb:hover,
.error-list::-webkit-scrollbar-thumb:hover {
  background-color: #333;
}
.confirm-dialog-card {
  width: 100%;
  max-width: 500px;
  font-family:
    Space Grotesk,
    sans-serif;
  border: 3px solid #000;
  border-radius: 7px;
}
.confirm-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
}
.dialog-title {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.5px;
}
.confirm-content {
  padding: 0 20px;
}
.content-block {
  border: 3px solid #000;
  border-radius: 7px;
  padding: 10px;
  margin-bottom: 10px;
}
.content-block:last-child {
  margin-bottom: 0;
}
.block-title {
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 8px;
  letter-spacing: 0.5px;
}
.confirm-details {
  margin-bottom: 0;
}
.confirm-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 16px;
}
.confirm-label {
  font-weight: 500;
  color: #333;
}
.confirm-value {
  font-weight: 600;
  color: #000;
}
.confirm-discount {
  border-top: 1px solid #e0e0e0;
  padding-top: 12px;
  margin-top: 12px;
}
.discount-applied .confirm-value {
  color: #4caf50;
}
.warning-section {
  background-color: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 8px;
  padding: 16px;
}
.warning-item {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-bottom: 8px;
  font-size: 14px;
  color: #856404;
  line-height: 1.4;
}
.warning-item .q-icon {
  flex-shrink: 0;
  margin-top: 1px;
}
.warning-item:last-child {
  margin-bottom: 0;
}
.critical-warning {
  color: red;
  font-weight: 700;
  animation: critical-pulse 2s infinite;
}
.palette-mode-info {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #e0e0e0;
}
.palette-mode-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}
.palette-mode-label {
  font-weight: 500;
  color: #333;
}
.palette-mode-value {
  font-weight: 600;
  color: #000;
}
@keyframes critical-pulse {
  0%,
  to {
    transform: scale(1);
  }
  50% {
    transform: scale(1.02);
  }
}
.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  padding: 10px 20px;
  background-color: #fff;
  border-radius: 0 0 3px 3px;
}
.action-btn {
  padding: 6px 14px;
  font-size: 18px;
  font-weight: 700;
  font-family:
    Space Grotesk,
    sans-serif;
  border: 3px solid #000;
  border-radius: 7px;
  letter-spacing: 0.3px;
}
.settings-section {
  margin: 20px 0;
  padding: 16px;
  background-color: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}
.settings-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px;
  text-align: center;
}
.settings-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  font-size: 14px;
}
.setting-label {
  font-weight: 500;
  color: #666;
}
.setting-value {
  font-weight: 600;
  color: #000;
}
.colors-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e9ecef;
}
.colors-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px;
  text-align: center;
}
.colors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
  gap: 8px;
  max-height: 120px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #000 transparent;
}
.colors-grid::-webkit-scrollbar {
  width: 6px;
}
.colors-grid::-webkit-scrollbar-track {
  background: transparent;
}
.colors-grid::-webkit-scrollbar-thumb {
  background-color: #000;
  border-radius: 3px;
}
.colors-grid::-webkit-scrollbar-thumb:hover {
  background-color: #333;
}
.color-item {
  position: relative;
  width: 60px;
  height: 60px;
  border-radius: 3px;
  border: 2px solid #333;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: default;
}
.color-density {
  font-size: 12px;
  font-weight: 700;
  color: #000;
  text-shadow:
    -1px -1px 0 #fff,
    1px -1px 0 #fff,
    -1px 1px 0 #fff,
    1px 1px 0 #fff;
  background-color: #fffc;
  padding: 2px 3px;
  border-radius: 2px;
  border: 1px solid #000;
}
.browse-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 16px;
  margin-bottom: 20px;
  padding: 0 16px;
}
.browse-btn {
  min-width: 140px;
  flex-shrink: 0;
}
.browse-buttons--hidden {
  display: none;
}
.processing-actions {
  margin-top: 16px;
  display: flex;
  justify-content: center;
}
.cancel-processing-btn {
  color: #fff;
}
.partial-processing {
  color: #ff6b35;
  font-weight: 600;
}
.cancellation-notice {
  background-color: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 3px;
  padding: 8px 12px;
  margin-top: 8px;
  font-size: 14px;
  color: #856404;
}
</style>
