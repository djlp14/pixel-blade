"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.K_SERVICE ? "0.0.0.0" : "127.0.0.1";

const STATIC_FILES = {
  "/": { file: "index.html", type: "text/html; charset=utf-8", cache: "no-cache" },
  "/index.html": { file: "index.html", type: "text/html; charset=utf-8", cache: "no-cache" },
  "/manifest.webmanifest": { file: "manifest.webmanifest", type: "application/manifest+json; charset=utf-8", cache: "public, max-age=3600" },
  "/sw.js": { file: "sw.js", type: "application/javascript; charset=utf-8", cache: "no-cache" },
  "/icon-192.png": { file: "icon-192.png", type: "image/png", cache: "public, max-age=86400" },
  "/icon-512.png": { file: "icon-512.png", type: "image/png", cache: "public, max-age=86400" }
};

const CACHE_DATA = new Map();
for (const [route, meta] of Object.entries(STATIC_FILES)) {
  const full = path.join(__dirname, meta.file);
  if (fs.existsSync(full)) CACHE_DATA.set(route, fs.readFileSync(full));
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  if (urlPath === "/health") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("ok");
    return;
  }

  if (urlPath === "/favicon.ico") {
    res.writeHead(204);
    res.end();
    return;
  }

  const meta = STATIC_FILES[urlPath];
  if (meta && CACHE_DATA.has(urlPath)) {
    const headers = {
      "Content-Type": meta.type,
      "Cache-Control": meta.cache
    };
    if (urlPath === "/sw.js") headers["Service-Worker-Allowed"] = "./";
    res.writeHead(200, headers);
    res.end(CACHE_DATA.get(urlPath));
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found");
});

server.listen(PORT, HOST, () => {
  console.log(`Pixel Blade listening on http://localhost:${PORT}`);
});
