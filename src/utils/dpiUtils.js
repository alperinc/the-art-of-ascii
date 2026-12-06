// Recovered from assets/dpiUtils.5d265010.js. Function names are reconstructed
// (the bundle only keeps export letters); the algorithms are unchanged.
import piexif from "piexifjs";

/**
 * Inserts (or adds) a pHYs chunk right after IHDR so the PNG carries the given DPI.
 * @param {string} dataUrl  data:image/png;base64,...
 * @param {number} dpi
 * @returns {string} new PNG data URL
 */
export function setPngDpi(dataUrl, dpi = 300) {
  const base64 = dataUrl.split(",")[1];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < 8; i++) if (bytes[i] !== signature[i]) throw new Error("Not a PNG");

  const readUint32 = (offset) =>
    (bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3];
  const uint32Bytes = (value) =>
    new Uint8Array([(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255]);

  let crcTable;
  function crc32(data) {
    if (!crcTable) {
      crcTable = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ (c >>> 1) : c >>> 1;
        crcTable[n] = c >>> 0;
      }
    }
    let crc = 4294967295;
    for (let i = 0; i < data.length; i++) crc = crcTable[(crc ^ data[i]) & 255] ^ (crc >>> 8);
    return (crc ^ 4294967295) >>> 0;
  }

  let ihdrOffset = 8;
  const ihdrLength = readUint32(ihdrOffset);
  if (
    String.fromCharCode(bytes[ihdrOffset + 4], bytes[ihdrOffset + 5], bytes[ihdrOffset + 6], bytes[ihdrOffset + 7]) !==
    "IHDR"
  )
    throw new Error("Bad PNG: no IHDR");

  const ihdrChunkSize = 12 + ihdrLength;
  const insertAt = ihdrOffset + ihdrChunkSize;
  const pixelsPerMeter = Math.round(dpi / 0.0254);
  const physData = new Uint8Array([...uint32Bytes(pixelsPerMeter), ...uint32Bytes(pixelsPerMeter), 1]);
  const physType = new TextEncoder().encode("pHYs");
  const physLength = uint32Bytes(physData.length);
  const physCrc = uint32Bytes(crc32(new Uint8Array([...physType, ...physData])));
  const physChunk = new Uint8Array([...physLength, ...physType, ...physData, ...physCrc]);

  const output = new Uint8Array(bytes.length + physChunk.length);
  output.set(bytes.slice(0, insertAt), 0);
  output.set(physChunk, insertAt);
  output.set(bytes.slice(insertAt), insertAt + physChunk.length);

  let result = "";
  for (let i = 0; i < output.length; i++) result += String.fromCharCode(output[i]);
  return "data:image/png;base64," + btoa(result);
}

/**
 * Writes X/YResolution (inches) EXIF tags into a JPEG data URL.
 * @param {string} dataUrl  data:image/jpeg;base64,...
 * @param {number} dpi
 * @returns {string} new JPEG data URL
 */
export function setJpegDpi(dataUrl, dpi = 300) {
  const exif = { "0th": {}, Exif: {}, GPS: {}, Interop: {}, "1st": {} };
  exif["0th"][piexif.ImageIFD.XResolution] = [dpi, 1];
  exif["0th"][piexif.ImageIFD.YResolution] = [dpi, 1];
  exif["0th"][piexif.ImageIFD.ResolutionUnit] = 2;
  const exifBytes = piexif.dump(exif);
  return piexif.insert(exifBytes, dataUrl);
}
