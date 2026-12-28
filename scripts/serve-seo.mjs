// Strict static server: no SPA fallback, so missing GitHub Pages routes cannot pass by accident.
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { resolve, join, extname, sep } from "node:path";
import { GITHUB_BASE } from "../src/seo/routes.js";
const root = resolve("dist");
const base = process.env.CF_PAGES === "1" ? "/" : GITHUB_BASE;
const port = Number(process.env.SEO_TEST_PORT || 4175);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".7z": "application/x-7z-compressed",
  ".zip": "application/zip",
};


// يخدم ملفات البناء ويعيد حالة الصفحة المطلوبة
createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (!url.pathname.startsWith(base)) {
    res.writeHead(404).end();
    return;
  }
  let target;
  try {
    target = resolve(root, decodeURIComponent(url.pathname.slice(base.length)));
    if (target !== root && !target.startsWith(root + sep)) throw new Error("Outside build");
    const info = await stat(target);
    if (info.isDirectory()) {
      if (!url.pathname.endsWith("/")) {
        res.writeHead(301, { Location: url.pathname + "/" + url.search }).end();
        return;
      }
      target = join(target, "index.html");
      await stat(target);
    }
    res.writeHead(200, { "Content-Type": types[extname(target)] ?? "application/octet-stream" });
  } catch {
    target = join(root, "404.html");
    res.writeHead(404, { "Content-Type": types[".html"] });
  }
  if (req.method === "HEAD") res.end();
  else createReadStream(target).pipe(res);
}).listen(port, "127.0.0.1", () =>
  console.log(`Static SEO test server: http://127.0.0.1:${port}${base}`),
);
