// Minimal static server for the production build (dist/spa), no extra dependencies.
// Also mounts the local mock API under /server (server/api.mjs).
// Usage: node scripts/serve-dist.mjs [port]   (default 4000)
import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { apiMiddleware } from "../server/api.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "dist", "spa");
const port = Number(process.argv[2]) || 4000;
const types = {
  ".html": "text/html; charset=utf-8", ".js": "application/javascript", ".css": "text/css",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon",
  ".woff": "font/woff", ".woff2": "font/woff2", ".json": "application/json",
  ".webmanifest": "application/manifest+json", ".xml": "text/xml",
};

if (!fs.existsSync(path.join(root, "index.html"))) {
  console.error("dist/spa/index.html not found - run `npm run build` first.");
  process.exit(1);
}

const api = apiMiddleware();
http
  .createServer((req, res) => api(req, res, () => serveStatic(req, res)))
  .listen(port, () => console.log(`Serving dist/spa + mock API at http://localhost:${port}/`));

function serveStatic(req, res) {
  const urlPath = decodeURIComponent(req.url.split("?")[0]);
  let file = path.normalize(path.join(root, urlPath));
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, "index.html");
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
}
