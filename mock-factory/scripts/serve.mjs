#!/usr/bin/env node
/**
 * Zero-dependency local preview of out/ — applies the SAME response headers as
 * vercel.json (CSP, X-Robots-Tag, …) so local testing matches production.
 *   node scripts/serve.mjs [port]     (default 4173)
 */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'out')
const PORT = Number(process.argv[2] || process.env.PORT || 4173)
const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'))
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.glb': 'model/gltf-binary', '.ico': 'image/x-icon' }

const toRegex = (src) => new RegExp('^' + src.replace(/\(\.\*\)/g, '.*') + '$')
function headersFor(urlPath) {
  const h = {}
  for (const rule of vercel.headers || []) if (toRegex(rule.source).test(urlPath)) for (const { key, value } of rule.headers) h[key] = value
  return h
}

http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  let file = path.join(OUT, urlPath)
  if (!file.startsWith(OUT)) { res.writeHead(400).end(); return }
  // trailingSlash: true → /slug redirects to /slug/
  if (!path.extname(urlPath) && !urlPath.endsWith('/') && fs.existsSync(path.join(file, 'index.html'))) {
    res.writeHead(308, { Location: urlPath + '/' }).end(); return
  }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html')
  let status = 200
  if (!fs.existsSync(file)) { file = path.join(OUT, '404.html'); status = 404 }
  res.writeHead(status, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', ...headersFor(urlPath) })
  fs.createReadStream(file).pipe(res)
}).listen(PORT, () => console.log(`Preview: http://localhost:${PORT}/<slug>/   (Ctrl+C to stop)`))
