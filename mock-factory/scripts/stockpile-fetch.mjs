#!/usr/bin/env node
/**
 * Download every stockpile model whose file is missing, re-checking its licence
 * first, then compress it for phones (meshopt geometry + WebP textures — the
 * same treatment as the Taylor's hero car).
 *
 *   SKETCHFAB_API_TOKEN=xxxx npm run stockpile:fetch            all missing
 *   SKETCHFAB_API_TOKEN=xxxx npm run stockpile:fetch -- --id toolbox --force
 *
 * Token: free Sketchfab account → Settings → Password & API → API token.
 * The token is only used for this download; it is never written to disk.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { getModel, licenceVerdict, attributionFor } from './lib/sketchfab.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const INDEX = path.join(ROOT, 'assets-3d', 'INDEX.json')
const args = process.argv.slice(2)
const onlyId = args.includes('--id') ? args[args.indexOf('--id') + 1] : null
const force = args.includes('--force')
const token = process.env.SKETCHFAB_API_TOKEN

if (!token) {
  console.log('Set SKETCHFAB_API_TOKEN first (free Sketchfab account → Settings → Password & API).')
  console.log('Example: SKETCHFAB_API_TOKEN=abc123 npm run stockpile:fetch')
  process.exit(1)
}

const MAX_BYTES = 4.5 * 1024 * 1024
const doc = JSON.parse(fs.readFileSync(INDEX, 'utf8'))
const todo = doc.models.filter((m) => (onlyId ? m.id === onlyId : true) && (force || !fs.existsSync(path.join(ROOT, 'assets-3d', m.file))))
if (!todo.length) { console.log(onlyId ? `Nothing to do for "${onlyId}" (already downloaded? add --force).` : 'Every stockpile model is already downloaded.'); process.exit(0) }

function optimize(src, dest, textureSize) {
  const r = spawnSync('npx', ['--yes', '@gltf-transform/cli@4', 'optimize', src, dest,
    '--compress', 'meshopt', '--texture-compress', 'webp', '--texture-size', String(textureSize)], { stdio: ['ignore', 'pipe', 'pipe'] })
  if (r.status !== 0) throw new Error(`gltf-transform failed: ${r.stderr.toString().slice(-400)}`)
}

let ok = 0, failed = 0
for (const entry of todo) {
  const label = `${entry.id} (${entry.title})`
  try {
    const meta = await getModel(entry.sketchfabUid)
    const v = licenceVerdict(meta)
    if (!v.ok) { console.log(`✘ ${label}: SKIPPED — ${v.why}. Remove it from INDEX.json.`); failed++; continue }
    entry.licence = meta.license.label
    entry.licenceSlug = v.slug
    entry.attributionRequired = v.slug !== 'cc0'
    entry.attributionText = attributionFor(meta)
    entry.licenceCheckedAt = new Date().toISOString().slice(0, 10)

    const dl = await fetch(`https://api.sketchfab.com/v3/models/${entry.sketchfabUid}/download`, { headers: { Authorization: `Token ${token}` } })
    if (dl.status === 401 || dl.status === 403) throw new Error('Sketchfab rejected the token (check SKETCHFAB_API_TOKEN)')
    if (!dl.ok) throw new Error(`download API returned ${dl.status}`)
    const links = await dl.json()
    if (!links.glb?.url) throw new Error('Sketchfab offers no .glb for this model')

    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'stockpile-'))
    const raw = path.join(tmp, 'source.glb')
    const file = await fetch(links.glb.url)
    if (!file.ok) throw new Error(`file download returned ${file.status}`)
    fs.writeFileSync(raw, Buffer.from(await file.arrayBuffer()))

    const dest = path.join(ROOT, 'assets-3d', entry.file)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    optimize(raw, dest, 1024)
    if (fs.statSync(dest).size > MAX_BYTES) optimize(raw, dest, 512)
    fs.rmSync(tmp, { recursive: true, force: true })

    entry.fileSizeKB = Math.round(fs.statSync(dest).size / 1024)
    entry.downloadedAt = new Date().toISOString().slice(0, 10)
    console.log(`✔ ${label}: ${entry.fileSizeKB} KB (${v.label})`)
    ok++
  } catch (e) {
    console.log(`✘ ${label}: ${e.message}`)
    failed++
  }
  fs.writeFileSync(INDEX, JSON.stringify(doc, null, 2) + '\n')
}
console.log(`\n${ok} downloaded, ${failed} failed.${ok ? ' Commit assets-3d/ so the live build has them (npm run mocks:batch does this).' : ''}`)
process.exit(failed && !ok ? 1 : 0)
