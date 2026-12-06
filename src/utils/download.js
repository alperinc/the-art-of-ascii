// Small download helpers shared by new tools (existing pages keep their recovered code).

/** "PeekMarket_<kind>_YYYY_MM_DD_HH_MM.<ext>", same timestamp format as the other exports. */
export function exportFileName(kind, ext) {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `PeekMarket_${kind}_${d.getFullYear()}_${p(d.getMonth() + 1)}_${p(d.getDate())}_${p(d.getHours())}_${p(d.getMinutes())}.${ext}`;
}

export function saveBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function saveText(text, fileName, type = "text/plain") {
  saveBlob(new Blob([text], { type: `${type};charset=utf-8` }), fileName);
}
