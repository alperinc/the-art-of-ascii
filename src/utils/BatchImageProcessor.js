// Recovered from assets/dpiUtils.5d265010.js (class "Ai" in the bundle, used by BatchProcessor.vue).
// Class and file names are reconstructed; method names and logic are original.
import JSZip from "jszip";
import { saveAs } from "file-saver";

export default class BatchImageProcessor {
  constructor(settings, outputFormat = "png", mainPage = null) {
    this.settings = settings;
    this.outputFormat = outputFormat;
    this.mainPage = mainPage;
  }

  async processFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const img = new Image();
          img.onload = async () => {
            try {
              const processedData = await this.processImageWithMainPageMethods(img, file.name);
              resolve({
                name: file.name,
                originalName: file.name,
                processedData,
                type: this.getFileType(file.name),
              });
            } catch (error) {
              console.error("Error processing image:", error);
              reject(error);
            }
          };
          img.onerror = () => reject(new Error("Invalid image file"));
          img.src = event.target.result;
        } catch (error) {
          console.error("Error loading image:", error);
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });
  }

  async processImageWithMainPageMethods(img, fileName) {
    try {
      if (!this.mainPage || typeof this.mainPage.updateDisplayImage != "function")
        throw new Error("MainPage instance not available or updateDisplayImage method not found");
      const savedImage = this.mainPage.originalImage;
      const savedCrop = this.mainPage.croppedArea;
      this.mainPage.originalImage = img;
      this.mainPage.croppedArea = { x: 0, y: 0, width: img.width, height: img.height };
      await this.mainPage.updateDisplayImage(true);
      const canvas = this.mainPage.$refs.canvas;
      if (this.outputFormat === "svg") {
        const svg = await this.mainPage.enlargeAndVectorize();
        this.mainPage.originalImage = savedImage;
        this.mainPage.croppedArea = savedCrop;
        return svg;
      } else {
        this.mainPage.originalImage = savedImage;
        this.mainPage.croppedArea = savedCrop;
        return canvas;
      }
    } catch (error) {
      console.error("Error in processImageWithMainPageMethods:", error);
      throw error;
    }
  }

  async createZipArchive(results) {
    const zip = new JSZip();
    results.forEach((result) => {
      const fileName = `${result.originalName.replace(/\.[^/.]+$/, "")}.${this.outputFormat}`;
      this.outputFormat === "svg"
        ? zip.file(fileName, result.processedData)
        : result.processedData.toBlob(
            (blob) => {
              zip.file(fileName, blob);
            },
            `image/${this.outputFormat}`,
            0.95,
          );
    });
    const blob = await zip.generateAsync({ type: "blob" });
    const zipName = `PeekMarket_${new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19)}.zip`;
    saveAs(blob, zipName);
    return zipName;
  }

  async extractFilesFromArchive(archive) {
    const zip = await new JSZip().loadAsync(archive);
    const files = [];
    for (const [name, entry] of Object.entries(zip.files))
      if (!entry.dir && this.isImageFile(name)) {
        const blob = await entry.async("blob");
        const file = new File([blob], name, { type: blob.type });
        files.push(file);
      }
    return files;
  }

  isImageFile(fileName) {
    const extensions = [".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp"];
    const ext = fileName.toLowerCase().substring(fileName.lastIndexOf("."));
    return extensions.includes(ext);
  }

  getFileType(fileName) {
    return fileName.toLowerCase().substring(fileName.lastIndexOf(".") + 1);
  }
}
