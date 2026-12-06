<!--
  Recovered from assets/MainPage2.8af4e195.js (scope data-v-6000c321).
  Template decompiled from the compiled render function; see RECOVERY.md.
-->
<template>
  <q-dialog v-model="innerModalVisible" class="modal-feedback" @click-outside="closeModal">
    <q-card :class="['modal-feedback-card modal', { 'bug-mode': isBugMode }]">
      <q-card-section class="modal-header">
        <div class="row items-center justify-between">
          <div class="text-h6">{{ isBugMode ? 'Bug Report' : 'Feedback' }}</div>
          <q-btn icon="close" flat round dense @click="closeModal" aria-label="Close" class="close-btn" />
        </div>
        <div class="mode-toggle-container">
          <div class="mode-toggle-wrapper">
            <button type="button" :class="['mode-toggle-btn', { active: !isBugMode }]" @click="isBugMode = false"> FEEDBACK </button>
            <button type="button" :class="['mode-toggle-btn', { active: isBugMode }]" @click="isBugMode = true"> BUG REPORT </button>
          </div>
        </div>
      </q-card-section>
      <q-card-section class="modal-content">
        <q-form @submit="submitFeedback" class="feedback-form">
          <div class="form-row">
            <q-input v-model="feedbackData.name" label="Name (optional)" outlined dark class="form-input" />
            <q-input v-model="feedbackData.email" label="Email (optional)" type="email" outlined dark class="form-input" :rules="[n => !n || /.+@.+\..+/.test(n) || 'Invalid email']" />
          </div>
          <q-input v-model="feedbackData.social" label="Social Media (optional)" outlined dark class="form-input full-width social-field" />
          <q-input v-model="feedbackData.message" label="Your feedback" type="textarea" outlined dark class="form-input full-width" rows="4" :rules="[n => !!n || 'Feedback message is required']" />
          <div class="screenshot-section">
            <div class="screenshot-label">Screenshot (optional)</div>
            <div class="screenshot-upload">
              <q-file v-model="screenshotFile" @update:model-value="handleScreenshotUpload" accept="image/*" outlined dark class="file-input" label="Choose file">
                <template #prepend>
                  <q-icon name="attach_file" />
                </template>
              </q-file>
              <div v-if="screenshotPreview" class="screenshot-preview">
                <img :src="screenshotPreview" alt="Screenshot preview" />
                <q-btn icon="close" flat round dense @click="removeScreenshot" class="remove-screenshot-btn" />
              </div>
            </div>
          </div>
          <div v-if="user && user.feedback == 0" class="first-feedback-notice">
            <div class="notice-text"> 💰 We reward your first {{ isBugMode ? 'bug report' : 'feedback' }} with 5 credits! </div>
          </div>
          <div class="form-actions">
            <q-btn type="submit" color="primary" :loading="isSubmitting" :disable="isSubmitting" class="submit-btn">{{ isBugMode ? 'Submit Bug Report' : 'Submit Feedback' }}</q-btn>
            <q-btn flat @click="closeModal" class="cancel-btn"> Cancel </q-btn>
          </div>
          <div v-if="user && user.feedback === 0" class="first-feedback-message">
            <div class="reward-text"> We'll reward you with 5 credits for your {{ isBugMode ? 'bug report' : 'feedback' }}! </div>
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script>
import { FEEDBACK_URL, FEEDBACK_TOKEN } from "src/config";

export default {
  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
  },
  data() {
    return {
      innerModalVisible: this.modelValue,
      isSubmitting: false,
      isBugMode: false,
      screenshotFile: null,
      screenshotPreview: null,
      feedbackData: {
        name: "",
        email: "",
        social: "",
        message: "",
        screenshot: null,
      },
    };
  },
  computed: {
    user() {
      return this.$store.state.user;
    },
  },
  watch: {
    innerModalVisible(e) {
      this.$emit("update:modelValue", e);
    },
    modelValue(e) {
      ((this.innerModalVisible = e), e && this.resetForm());
    },
  },
  methods: {
    closeModal() {
      ((this.innerModalVisible = false), this.$emit("update:modelValue", false));
    },
    resetForm() {
      ((this.feedbackData = {
        name: "",
        email: "",
        social: "",
        message: "",
        screenshot: null,
      }),
        (this.screenshotFile = null),
        (this.screenshotPreview = null));
    },
    async handleScreenshotUpload(e) {
      if (!e) return;
      try {
        const t = await this.resizeAndConvertToBase64(e);
        ((this.feedbackData.screenshot = t), (this.screenshotPreview = t));
      } catch (error) {
        (console.error("Error processing screenshot:", error),
          this.$q.notify({
            type: "negative",
            message: "Error processing screenshot",
          }));
      }
    },
    async resizeAndConvertToBase64(e) {
      return new Promise((t, l) => {
        const canvas = document.createElement("canvas"),
          ctx = canvas.getContext("2d"),
          img = new Image();
        ((img.onload = () => {
          let { width, height } = img;
          const c = 1e3;
          (width < height
            ? width > c && ((height = (height * c) / width), (width = c))
            : height > c && ((width = (width * c) / height), (height = c)),
            (canvas.width = width),
            (canvas.height = height),
            ctx.drawImage(img, 0, 0, width, height));
          const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
          t(dataUrl);
        }),
          (img.onerror = l),
          (img.src = URL.createObjectURL(e)));
      });
    },
    removeScreenshot() {
      ((this.screenshotFile = null), (this.screenshotPreview = null), (this.feedbackData.screenshot = null));
    },
    async submitFeedback() {
      this.isSubmitting = true;
      try {
        const e = {
            review: this.feedbackData.message,
            email: this.feedbackData.email || "",
            username: this.feedbackData.name || "",
            social: this.feedbackData.social || "",
            screenshot: this.feedbackData.screenshot || "",
            site_source: "peekmarket",
          },
          response = await fetch(FEEDBACK_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(FEEDBACK_TOKEN ? { "X-API-Token": FEEDBACK_TOKEN } : {}),
            },
            body: JSON.stringify(e),
          }),
          l = await response.text();
        let o;
        try {
          o = JSON.parse(l);
        } catch {
          if (!response.ok) throw new Error(l || `HTTP error! status: ${response.status}`);
          o = {};
        }
        if (!response.ok) throw new Error(o.message || o.error || l || `HTTP error! status: ${response.status}`);
        if (o.error || (o.status && o.status !== "success" && o.status !== "ok"))
          throw new Error(o.message || o.error || "Failed to submit feedback");
        if (this.user && this.user.uid)
          try {
            (
              await this.$store.dispatch("incrementFeedback", {
                uid: this.user.uid,
              })
            ).firstFeedback
              ? this.$q.notify({
                  color: "grey-8",
                  message: "Thank you for your feedback! You received 5 credits as a reward!",
                })
              : this.$q.notify({
                  color: "grey-8",
                  message: "Thank you for your feedback!",
                });
          } catch (error) {
            (console.error("Error incrementing feedback:", error),
              this.$q.notify({
                color: "grey-8",
                message: "Thank you for your feedback!",
              }));
          }
        else
          this.$q.notify({
            color: "grey-8",
            message: "Thank you for your feedback!",
          });
        this.closeModal();
      } catch (error) {
        (console.error("Error submitting feedback:", error),
          this.$q.notify({
            type: "negative",
            message: "Failed to submit feedback. Please try again.",
          }));
      } finally {
        this.isSubmitting = false;
      }
    },
  },
};
</script>

<style scoped>
.modal-feedback {
  max-width: 90vw;
  max-height: 90vh;
}
.modal-feedback-card {
  background-color: #fff;
  color: #000;
  min-width: 600px;
  border-radius: 10px;
  position: relative;
  max-height: 90vh;
  transition: all 0.3s ease;
  border: 3px solid #000;
}
.modal-feedback-card.bug-mode {
  background-color: #000;
  color: #fff;
  border: 3px solid #fff;
}
.modal-feedback-card .text-h6,
.modal-feedback-card .close-btn {
  color: #000;
}
.modal-feedback-card.bug-mode .text-h6,
.modal-feedback-card.bug-mode .close-btn {
  color: #fff;
}
.modal-header {
  border-bottom: 1px solid #ddd;
  padding: 20px;
}
.modal-feedback-card.bug-mode .modal-header {
  border-bottom: 1px solid #333;
}
.mode-toggle-container {
  display: flex;
  justify-content: center;
  margin-top: 15px;
}
.mode-toggle-wrapper {
  display: flex;
  border: 3px solid #000;
  border-radius: 7px;
  overflow: hidden;
}
.modal-feedback-card.bug-mode .mode-toggle-wrapper {
  border: 3px solid #fff;
}
.mode-toggle-btn {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 18px;
  font-weight: 600;
  border: none;
  background-color: transparent;
  color: #000;
  padding: 2px 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  min-height: 32px;
  line-height: 1;
  margin: 0;
}
.mode-toggle-btn:hover {
  background-color: #0000001a;
}
.mode-toggle-btn.active {
  background-color: #000;
  color: #fff;
}
.modal-feedback-card.bug-mode .mode-toggle-btn {
  color: #fff;
}
.modal-feedback-card.bug-mode .mode-toggle-btn:hover {
  background-color: #ffffff1a;
}
.modal-feedback-card.bug-mode .mode-toggle-btn.active {
  background-color: #fff;
  color: #000;
}
.close-btn {
  color: #fff;
}
.modal-content {
  padding: 20px;
  max-height: calc(90vh - 120px);
  overflow-y: auto;
}
.feedback-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.form-row {
  display: flex;
  gap: 15px;
}
.form-input {
  flex: 1;
}
.form-input.full-width {
  width: 100%;
}
:deep(.form-input .q-field__control) {
  background-color: #fff !important;
  border: 3px solid #000 !important;
  border-radius: 7px !important;
  font-family:
    Space Grotesk,
    sans-serif !important;
  min-height: 40px !important;
}
:deep(.form-input .q-field__native) {
  color: #000 !important;
  font-family:
    Space Grotesk,
    sans-serif !important;
  font-weight: 600 !important;
  font-size: 16px !important;
}
:deep(.form-input .q-field__label) {
  color: #000 !important;
  font-family:
    Space Grotesk,
    sans-serif !important;
  font-weight: 600 !important;
}
:deep(.form-input .q-field__placeholder) {
  color: #999 !important;
  font-family:
    Space Grotesk,
    sans-serif !important;
}
:deep(.form-input .q-field__control textarea) {
  background-color: #fff !important;
  color: #000 !important;
  border: 3px solid #000 !important;
  border-radius: 7px !important;
  font-family:
    Space Grotesk,
    sans-serif !important;
  font-weight: 600 !important;
  font-size: 16px !important;
  padding: 8px !important;
}
:deep(.form-input .q-field__control textarea::placeholder) {
  color: #999 !important;
  font-family:
    Space Grotesk,
    sans-serif !important;
}
:deep(.q-textarea.q-field--labeled .q-field__control-container) {
  padding-top: 46px !important;
}
:deep(.file-input .q-field__control) {
  background-color: #fff !important;
  border: 3px solid #000 !important;
  border-radius: 7px !important;
  font-family:
    Space Grotesk,
    sans-serif !important;
  min-height: 40px !important;
}
:deep(.file-input .q-field__native) {
  color: #000 !important;
  font-family:
    Space Grotesk,
    sans-serif !important;
  font-weight: 600 !important;
  font-size: 16px !important;
}
:deep(.file-input .q-field__label) {
  color: #000 !important;
  font-family:
    Space Grotesk,
    sans-serif !important;
  font-weight: 600 !important;
}
:deep(.file-input .q-field__placeholder) {
  color: #999 !important;
  font-family:
    Space Grotesk,
    sans-serif !important;
}
:deep(.file-input .q-icon) {
  color: #000 !important;
}
.modal-feedback-card.bug-mode :deep(.form-input .q-field__control) {
  background-color: #000 !important;
  border: 3px solid #fff !important;
  border-radius: 7px !important;
}
.modal-feedback-card.bug-mode :deep(.form-input .q-field__native),
.modal-feedback-card.bug-mode :deep(.form-input .q-field__label) {
  color: #fff !important;
}
.modal-feedback-card.bug-mode :deep(.form-input .q-field__placeholder) {
  color: #999 !important;
}
.modal-feedback-card.bug-mode :deep(.form-input .q-field__control textarea) {
  background-color: #000 !important;
  color: #fff !important;
  border: 3px solid #fff !important;
  border-radius: 7px !important;
}
.modal-feedback-card.bug-mode :deep(.form-input .q-field__control textarea::placeholder) {
  color: #999 !important;
}
.modal-feedback-card.bug-mode :deep(.file-input .q-field__control) {
  background-color: #000 !important;
  border: 3px solid #fff !important;
  border-radius: 7px !important;
}
.modal-feedback-card.bug-mode :deep(.file-input .q-field__native),
.modal-feedback-card.bug-mode :deep(.file-input .q-field__label) {
  color: #fff !important;
}
.modal-feedback-card.bug-mode :deep(.file-input .q-field__placeholder) {
  color: #999 !important;
}
.modal-feedback-card.bug-mode :deep(.file-input .q-icon) {
  color: #fff !important;
}
.screenshot-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.screenshot-label {
  color: #fff;
  font-weight: 500;
}
.modal-feedback-card.bug-mode .screenshot-label {
  color: #000;
}
.screenshot-upload {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.file-input {
  width: 100%;
}
.screenshot-preview {
  position: relative;
  display: inline-block;
  max-width: 200px;
}
.screenshot-preview img {
  width: 100%;
  height: auto;
  border-radius: 5px;
  border: 1px solid #333;
}
.modal-feedback-card.bug-mode .screenshot-preview img {
  border: 1px solid #ddd;
}
.remove-screenshot-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  background-color: #000;
  color: #fff;
  border: 3px solid #000;
  border-radius: 7px;
  width: 24px;
  height: 24px;
  min-height: 24px;
  font-family:
    Space Grotesk,
    sans-serif;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}
.remove-screenshot-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 15px #0003;
}
.remove-screenshot-btn:active {
  transform: scale(0.95);
}
.modal-feedback-card.bug-mode .remove-screenshot-btn {
  background-color: #fff;
  color: #000;
  border: 3px solid #fff;
}
.form-actions {
  display: flex;
  gap: 15px;
  justify-content: flex-end;
  margin-top: 20px;
}
:deep(.submit-btn) {
  background-color: #000 !important;
  color: #fff !important;
  border: 3px solid #000 !important;
  border-radius: 7px !important;
  font-family:
    Space Grotesk,
    sans-serif !important;
  font-weight: 600 !important;
  font-size: 18px !important;
  padding: 2px 20px !important;
  cursor: pointer !important;
  transition: all 0.3s ease !important;
  min-height: 40px !important;
}
:deep(.submit-btn:hover) {
  transform: scale(1.05) !important;
  box-shadow: 0 4px 15px #0003 !important;
}
:deep(.submit-btn:active) {
  transform: scale(0.95) !important;
}
.modal-feedback-card.bug-mode :deep(.submit-btn) {
  background-color: #fff !important;
  color: #000 !important;
  border: 3px solid #fff !important;
}
:deep(.cancel-btn) {
  background-color: transparent !important;
  color: #000 !important;
  border: 3px solid #000 !important;
  border-radius: 7px !important;
  font-family:
    Space Grotesk,
    sans-serif !important;
  font-weight: 600 !important;
  font-size: 18px !important;
  padding: 2px 20px !important;
  cursor: pointer !important;
  transition: all 0.3s ease !important;
  min-height: 40px !important;
}
:deep(.cancel-btn:hover) {
  transform: scale(1.05) !important;
  box-shadow: 0 4px 15px #0003 !important;
}
:deep(.cancel-btn:active) {
  transform: scale(0.95) !important;
}
.modal-feedback-card.bug-mode :deep(.cancel-btn) {
  color: #fff !important;
  border: 3px solid #fff !important;
}
.first-feedback-notice {
  margin-top: 20px;
  margin-bottom: 15px;
  text-align: center;
}
.notice-text {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #000 !important;
  background-color: #fff !important;
  border: 3px solid #000 !important;
  border-radius: 7px;
  padding: 12px 20px;
  display: inline-block;
}
.modal-feedback-card.bug-mode .notice-text {
  color: #fff !important;
  background-color: #000 !important;
  border: 3px solid #fff !important;
}
.first-feedback-message {
  margin-top: 15px;
  text-align: center;
}
.reward-text {
  font-family:
    Space Grotesk,
    sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #000;
  background-color: #fff;
  border: 3px solid #000;
  border-radius: 7px;
  padding: 8px 16px;
  display: inline-block;
}
.modal-feedback-card.bug-mode .reward-text {
  color: #fff;
  background-color: #000;
  border: 3px solid #fff;
}
.screenshot-label {
  font-family:
    Space Grotesk,
    sans-serif;
  font-weight: 600;
  font-size: 16px;
  color: #000;
  margin-bottom: 8px;
}
.modal-feedback-card.bug-mode .screenshot-label {
  color: #fff;
}
.social-field {
  margin-bottom: 20px;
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
@media (max-width: 768px) {
  .modal-feedback-card {
    min-width: 90vw;
  }
  .form-row,
  .form-actions {
    flex-direction: column;
  }
}
</style>
