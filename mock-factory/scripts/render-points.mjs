#!/usr/bin/env node
/**
 * Draw baked dot figures (assets-3d/points/*.bin) the way the hero does, for checking them by eye.
 * Same light, the same "ink in the shadows" stipple as the light-ground shader, back-facing
 * dots hidden, the INDEX "view" applied, and the hero's fit (w × 0.92, h × 1.12).
 *
 *   node scripts/render-points.mjs <id-or-file.bin> [--out fig.png] [--rot 35] [--size 512]
 *   node scripts/render-points.mjs --sheet sheet.png [--ids a,b,c] [--cols 4] [--cell 256]
 *        each figure twice: at its view.rotationY and turned a further 90°
 *   node scripts/render-points.mjs --turn turn.png --ids a,b,c [--angles 0,90,180,270] [--tilt 80]
 *        each figure at 8 angles (0°, 45° … 315°), to choose view.rotationY
 *   --manifest list.json   read figures from [{ id, points, view, title }] instead of INDEX.json
 *                          (points paths relative to the manifest file)
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { decodeBin } from './bake-points.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CAM_Z = 7.4, TILT = 0.1, BOX_WORLD = 2.84 // the desktop hero box is about half the 42° view
const LIGHT = (() => { const l = [-0.45, 0.6, 0.7], k = Math.hypot(...l); return l.map((x) => x / k) })()
const BG = [244, 241, 234], INK = [22, 22, 26]

/** Render one figure into an RGB buffer (size × size). rotY in degrees (view + turn). */
export function render(fig, { size = 512, rotY = 0, view = {}, count = Infinity, tilt = TILT } = {}) {
  const { pos, nrm, w, h } = fig
  const n = Math.min(fig.n, count)
  const acc = new Float32Array(size * size).fill(1) // remaining background transmittance
  const sc = Math.min(BOX_WORLD / (h * 1.12), BOX_WORLD / (w * 0.92)) * 0.94 * (view.scale ?? 1)
  const ppu = size / BOX_WORLD
  const a = (rotY * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt)
  const yOff = (view.yOffset ?? 0) * 0.5
  const dotK = (size / 512) * 1.25
  for (let i = 0; i < n; i++) {
    let x = pos[i * 3], y = pos[i * 3 + 1] + yOff, z = pos[i * 3 + 2]
    let nx = nrm[i * 3], ny = nrm[i * 3 + 1], nz = nrm[i * 3 + 2]
    // turntable (Y), then the hero's tilt (X), like three's Euler XYZ on the group
    let x1 = x * ca + z * sa, z1 = -x * sa + z * ca
    const y2 = y * ct - z1 * st, z2 = y * st + z1 * ct
    const nx1 = nx * ca + nz * sa, nz1 = -nx * sa + nz * ca
    const ny2 = ny * ct - nz1 * st, nz2 = ny * st + nz1 * ct
    const nl = Math.hypot(nx1, ny2, nz2) || 1
    const nvz = nz2 / nl
    if (nvz < 0.02) continue // back-facing: the shader hides these
    const diff = Math.max(0, (nx1 * LIGHT[0] + ny2 * LIGHT[1] + nz2 * LIGHT[2]) / nl)
    const ink = Math.pow(1 - diff, 1.3)
    const alpha = 0.88 * (0.36 + 0.64 * ink)
    const persp = CAM_Z / (CAM_Z - z2 * sc)
    const px = size / 2 + x1 * sc * ppu * persp, py = size / 2 - y2 * sc * ppu * persp
    const r = 0.5 * dotK * (1.15 + 0.22) * (0.75 + 0.5 * ink)
    const x0 = Math.max(0, Math.floor(px - r - 1)), x9 = Math.min(size - 1, Math.ceil(px + r + 1))
    const y0 = Math.max(0, Math.floor(py - r - 1)), y9 = Math.min(size - 1, Math.ceil(py + r + 1))
    for (let yy = y0; yy <= y9; yy++) for (let xx = x0; xx <= x9; xx++) {
      const d = Math.hypot(xx + 0.5 - px, yy + 0.5 - py)
      const cov = Math.max(0, Math.min(1, r + 0.5 - d)) * alpha
      if (cov > 0) acc[yy * size + xx] *= 1 - cov
    }
  }
  const out = Buffer.alloc(size * size * 3)
  for (let p = 0; p < size * size; p++) for (let c = 0; c < 3; c++) out[p * 3 + c] = Math.round(INK[c] + (BG[c] - INK[c]) * acc[p])
  return out
}

const esc = (s) => String(s).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c])
const label = (text, width, height, sizePx = 13, bold = false) => Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><text x="6" y="${Math.round(height * 0.72)}" font-family="DejaVu Sans, sans-serif" font-size="${sizePx}" ${bold ? 'font-weight="bold"' : ''} fill="#222">${esc(text)}</text></svg>`)

function loadList(manifestPath) {
  if (manifestPath) {
    const base = path.dirname(path.resolve(manifestPath))
    return JSON.parse(fs.readFileSync(manifestPath, 'utf8')).map((m) => ({ ...m, file: path.resolve(base, m.points) }))
  }
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets-3d', 'INDEX.json'), 'utf8'))
  return doc.models.filter((m) => m.points).map((m) => ({ ...m, file: path.join(ROOT, 'assets-3d', m.points) }))
}

async function sheet(out, list, { cols = 4, cell = 256, angles = (v) => [v, v + 90], title = '', tilt = TILT }) {
  const per = angles(0).length
  const lab = 34
  const W = cols * per * cell + (cols - 1) * 8, rows = Math.ceil(list.length / cols)
  const H = rows * (cell + lab) + 30
  const comps = [{ input: label(title, W, 30, 16, true), left: 0, top: 0 }]
  for (const [k, m] of list.entries()) {
    const fig = decodeBin(fs.readFileSync(m.file))
    const rot = m.view?.rotationY ?? 0
    const cx = (k % cols) * (per * cell + 8), cy = 30 + Math.floor(k / cols) * (cell + lab)
    for (const [j, ang] of angles(rot).entries()) {
      const raw = render(fig, { size: cell, rotY: ang, view: m.view || {}, tilt })
      comps.push({ input: await sharp(raw, { raw: { width: cell, height: cell, channels: 3 } }).png().toBuffer(), left: cx + j * cell, top: cy })
      if (per > 2) comps.push({ input: label(`${((ang % 360) + 360) % 360}°`, 60, 18, 11), left: cx + j * cell, top: cy })
    }
    comps.push({ input: label(`${k + 1}. ${m.id}  (rotY ${rot})`, per * cell, 18, 12, true), left: cx, top: cy + cell })
    comps.push({ input: label(`${m.trade || ''} · w ${fig.w.toFixed(2)} h ${fig.h.toFixed(2)}`, per * cell, 16, 10), left: cx, top: cy + cell + 17 })
  }
  await sharp({ create: { width: W, height: H, channels: 3, background: { r: 255, g: 255, b: 255 } } }).composite(comps).png().toFile(out)
  console.log(`${out}: ${list.length} figures`)
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const args = process.argv.slice(2)
  const opt = (k) => { const i = args.indexOf(k); return i === -1 ? null : args[i + 1] }
  let list = loadList(opt('--manifest'))
  if (opt('--ids')) { const ids = opt('--ids').split(','); list = ids.map((id) => list.find((m) => m.id === id) || console.log(`(no figure ${id})`)).filter(Boolean) }
  const cols = Number(opt('--cols') || 0), cell = Number(opt('--cell') || 0)
  if (opt('--sheet')) await sheet(opt('--sheet'), list, { cols: cols || 4, cell: cell || 256, title: opt('--title') || `Dot figures — ${list.length}` })
  else if (opt('--turn')) {
    const angs = (opt('--angles') || '0,45,90,135,180,225,270,315').split(',').map(Number)
    const tilt = opt('--tilt') != null ? (Number(opt('--tilt')) * Math.PI) / 180 : TILT
    await sheet(opt('--turn'), list, { cols: cols || 1, cell: cell || 150, angles: () => angs, tilt, title: opt('--title') || 'Turn sheet: pick view.rotationY' })
  }
  else {
    const target = args[0]
    const m = list.find((x) => x.id === target) || { id: path.basename(target || '', '.bin'), file: target, view: {} }
    if (!m.file || !fs.existsSync(m.file)) { console.log('Usage: node scripts/render-points.mjs <id|file.bin> [--out fig.png] [--rot deg] | --sheet out.png | --turn out.png'); process.exit(1) }
    const size = Number(opt('--size') || 512)
    const rot = opt('--rot') != null ? Number(opt('--rot')) : (m.view?.rotationY ?? 0)
    const raw = render(decodeBin(fs.readFileSync(m.file)), { size, rotY: rot, view: m.view || {} })
    const out = opt('--out') || `${m.id}.png`
    await sharp(raw, { raw: { width: size, height: size, channels: 3 } }).png().toFile(out)
    console.log(out)
  }
}
