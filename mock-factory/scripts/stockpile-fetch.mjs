#!/usr/bin/env node
/**
 * Bake every stockpile figure whose dot file (assets-3d/points/<id>.bin) is missing:
 * re-check the licence, download the model from Sketchfab into a temp folder OUTSIDE the
 * repo, bake 40,000 dots with bake-points.mjs, delete the download. Only the .bin and the
 * INDEX entry's numbers (points, pointsCount, w, h) change in the repo.
 * Older entries that still ship a GLB in assets-3d/models/ are baked from it (no download).
 *
 *   SKETCHFAB_API_TOKEN=xxxx npm run stockpile:fetch                  every missing figure
 *   SKETCHFAB_API_TOKEN=xxxx npm run stockpile:fetch -- --id toolbox --force   re-bake one
 *
 * Token: free Sketchfab account → Settings → Password & API → API token. It is only sent to
 * Sketchfab's download API; it is never printed or written to disk.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getModel, licenceVerdict, attributionFor, downloadModel } from './lib/sketchfab.mjs'
import { bakeFile, DEFAULT_COUNT } from './bake-points.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const A3D = path.join(ROOT, 'assets-3d')
const INDEX = path.join(A3D, 'INDEX.json')
const args = process.argv.slice(2)
const onlyId = args.includes('--id') ? args[args.indexOf('--id') + 1] : null
const force = args.includes('--force')
const token = process.env.SKETCHFAB_API_TOKEN

const doc = JSON.parse(fs.readFileSync(INDEX, 'utf8'))
const pointsPath = (m) => m.points || `points/${m.id}.bin`
const localGlb = (m) => (typeof m.file === 'string' && m.file && fs.existsSync(path.join(A3D, m.file)) ? path.join(A3D, m.file) : null)
if (onlyId && !doc.models.some((m) => m.id === onlyId)) { console.log(`There is no "${onlyId}" in assets-3d/INDEX.json.`); process.exit(1) }
const todo = doc.models.filter((m) => (onlyId ? m.id === onlyId : true) && (force || !fs.existsSync(path.join(A3D, pointsPath(m)))))
if (!todo.length) { console.log(onlyId ? `"${onlyId}" is already baked (add --force to bake it again).` : 'Every stockpile figure is already baked.'); process.exit(0) }
if (!token && todo.some((m) => !localGlb(m))) {
  console.log('Set SKETCHFAB_API_TOKEN first (free Sketchfab account → Settings → Password & API).')
  console.log('Example: SKETCHFAB_API_TOKEN=abc123 npm run stockpile:fetch')
  if (!todo.some(localGlb)) process.exit(1)
}

let ok = 0, failed = 0
for (const entry of todo) {
  const label = `${entry.id} (${entry.title})`
  let tmp = null
  try {
    let src = localGlb(entry)
    if (!src) {
      if (!token) throw new Error('needs SKETCHFAB_API_TOKEN to download')
      const meta = await getModel(entry.sketchfabUid)
      const v = licenceVerdict(meta)
      if (!v.ok) { console.log(`✘ ${label}: SKIPPED — ${v.why}. Remove it from INDEX.json.`); failed++; continue }
      entry.licence = meta.license.label
      entry.licenceSlug = v.slug
      entry.attributionRequired = v.slug === 'by'
      entry.attributionText = attributionFor(meta)
      entry.licenceCheckedAt = new Date().toISOString().slice(0, 10)
      tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'stockpile-'))
      src = await downloadModel(entry.sketchfabUid, token, tmp)
    }
    const r = await bakeFile(src, entry.id, { count: DEFAULT_COUNT, bake: entry.bake || {} })
    const dest = path.join(A3D, pointsPath(entry))
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(dest, r.buf)
    entry.points = pointsPath(entry)
    entry.pointsCount = DEFAULT_COUNT
    entry.w = Number(r.w.toFixed(4))
    entry.h = Number(r.h.toFixed(4))
    if (!entry.view) entry.view = { rotationY: 35 }
    console.log(`✔ ${label}: ${DEFAULT_COUNT.toLocaleString('en')} dots from ${r.triangles.toLocaleString('en')} triangles → assets-3d/${entry.points} (${Math.round(r.buf.length / 1024)} KB)`)
    ok++
  } catch (e) {
    console.log(`✘ ${label}: ${e.message}`)
    failed++
  } finally {
    if (tmp) fs.rmSync(tmp, { recursive: true, force: true })
  }
  fs.writeFileSync(INDEX, JSON.stringify(doc, null, 2) + '\n')
}
console.log(`\n${ok} baked, ${failed} failed.${ok ? ' Commit assets-3d/INDEX.json and assets-3d/points/ (the ops workflow does this for you).' : ''}`)
process.exit(failed && !ok ? 1 : 0)
