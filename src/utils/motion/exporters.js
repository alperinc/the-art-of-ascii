// Video and HTML exports for the MOTION tool.

/** First video container the browser can record a canvas into, or null. */
export function pickVideoType() {
  if (typeof MediaRecorder === "undefined") return null;
  const types = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"];
  return types.find((t) => MediaRecorder.isTypeSupported(t)) || null;
}

/**
 * Records one loop of an animation in real time with MediaRecorder.
 * drawAt(p) must draw phase p ∈ [0, 1) onto `canvas`.
 * @returns {Promise<{blob: Blob, type: string}>}
 */
export function recordLoop(canvas, drawAt, { seconds, fps, bitsPerSecond = 8e6, onProgress }) {
  const type = pickVideoType();
  if (!type || !canvas.captureStream) return Promise.reject(new Error("This browser cannot record video from a canvas."));
  return new Promise((resolve, reject) => {
    drawAt(0);
    const stream = canvas.captureStream(fps);
    const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: bitsPerSecond });
    const chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onerror = (e) => reject(e.error || new Error("Recording failed."));
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      resolve({ blob: new Blob(chunks, { type: type.split(";")[0] }), type });
    };
    rec.start();
    const start = performance.now();
    const step = () => {
      const p = (performance.now() - start) / (seconds * 1000);
      if (p >= 1) {
        rec.stop();
        return;
      }
      drawAt(p);
      onProgress?.(p);
      setTimeout(step, 1000 / fps);
    };
    setTimeout(step, 1000 / fps);
  });
}

const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Self-contained HTML page that plays text frames in a <pre>. Repeated frames are stored once
 * (a frame table plus a sequence of indices). Honours prefers-reduced-motion (shows frame 0)
 * and pauses while the tab is hidden.
 * @param frames  array of frame strings (rows joined with "\n")
 */
export function toAnimatedHtml(frames, { fps, fg, bg, fontSize = 12, fontFamily, title = "ASCII animation" }) {
  const table = [];
  const seen = new Map();
  const seq = frames.map((f) => {
    if (!seen.has(f)) {
      seen.set(f, table.length);
      table.push(f);
    }
    return seen.get(f);
  });
  // JSON is valid JavaScript; escaping "<" keeps "</script>" in a frame from closing the tag
  const json = (v) => JSON.stringify(v).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
<style>body{margin:0;background:${bg};display:flex;min-height:100vh;align-items:center;justify-content:center}pre{margin:0;font:${fontSize}px/1 ${fontFamily};color:${fg};white-space:pre}</style>
</head><body><pre id="art" role="img" aria-label="${escapeHtml(title)}"></pre>
<script>
(function(){var F=${json(table)},S=${json(seq)},fps=${fps},el=document.getElementById("art"),i=0,t=null;
el.textContent=F[S[0]];
if(S.length<2||(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches))return;
function play(){if(!t)t=setInterval(function(){i=(i+1)%S.length;el.textContent=F[S[i]];},1000/fps);}
function stop(){clearInterval(t);t=null;}
document.addEventListener("visibilitychange",function(){document.hidden?stop():play();});
play();})();
</script></body></html>
`;
}
