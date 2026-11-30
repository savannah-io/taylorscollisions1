#!/usr/bin/env node
/**
 * Add a Sketchfab model to the 3D stockpile as a dot figure — licence-checked.
 *
 *   npm run stockpile:add -- <sketchfab-url> --id barber-pole --trade "salon/beauty — barber" --match "barber,barbershop"
 *        [--rotation-y 35]      which side faces the visitor (view.rotationY, degrees; default 35)
 *        [--rotate "x,y,z"]     bake-time fix for a model stored lying down/sideways (degrees,
 *                               or steps such as "y90 x40")
 *        [--exclude "regex"]    bake-time: skip parts whose name matches (ground plane, backdrop)
 *        [--only "regex"]       bake-time: keep only parts whose name matches
 *
 * Refuses (in plain words) anything that is not a free download licensed CC0 or CC-BY, or that
 * is too heavy (over 300,000 faces). It writes the INDEX entry; then
 * `npm run stockpile:fetch` downloads the model to a temp folder and bakes
 * assets-3d/points/<id>.bin. No GLB is ever kept in the repo for new figures.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseUid, getModel, licenceVerdict, attributionFor } from './lib/sketchfab.mjs'

// Same pattern as ROTATE_RE in bake-points.mjs (repeated so this script needs no packages).
const ROTATE_RE = /^(-?\d{1,3}(\.\d+)?,-?\d{1,3}(\.\d+)?,-?\d{1,3}(\.\d+)?|[xyz]-?\d{1,3}(\.\d+)?( [xyz]-?\d{1,3}(\.\d+)?){0,5})$/

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const INDEX = path.join(ROOT, 'assets-3d', 'INDEX.json')
const args = process.argv.slice(2)
const opt = (n) => { const i = args.indexOf(n); return i === -1 ? null : args[i + 1] }

const uid = parseUid(args.find((a) => !a.startsWith('--') && parseUid(a)))
const id = opt('--id')
const trade = opt('--trade')
const match = (opt('--match') || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
const rotY = opt('--rotation-y')
const bake = {}
if (opt('--rotate')) bake.rotate = opt('--rotate')
if (opt('--exclude')) bake.exclude = opt('--exclude')
if (opt('--only')) bake.only = opt('--only')

if (!uid || !id || !trade) {
  console.log('Usage: npm run stockpile:add -- <sketchfab-url> --id <short-id> --trade "<trade>" --match "keyword1,keyword2" [--rotation-y 35]')
  process.exit(1)
}
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) { console.log(`--id "${id}" must be lowercase letters, numbers and hyphens.`); process.exit(1) }
const view = { rotationY: rotY == null ? 35 : Number(rotY) }
if (!Number.isFinite(view.rotationY) || view.rotationY < -360 || view.rotationY > 360) { console.log('--rotation-y must be a number of degrees, e.g. 35.'); process.exit(1) }
if (bake.rotate && !ROTATE_RE.test(bake.rotate)) { console.log('--rotate must be three angles in degrees, e.g. "-90,0,0", or steps like "y90 x40".'); process.exit(1) }
for (const k of ['exclude', 'only']) if (bake[k]) { try { new RegExp(bake[k]) } catch { console.log(`--${k} must be a valid pattern.`); process.exit(1) } }

const doc = JSON.parse(fs.readFileSync(INDEX, 'utf8'))
if (doc.models.some((m) => m.id === id)) { console.log(`The id "${id}" is already in the stockpile. Pick another.`); process.exit(1) }
if (doc.models.some((m) => m.sketchfabUid === uid)) { console.log(`That model is already in the stockpile as "${doc.models.find((m) => m.sketchfabUid === uid).id}".`); process.exit(1) }

const m = await getModel(uid)
const v = licenceVerdict(m)
if (!v.ok) { console.log(`REFUSED: "${m.name}" can't go in the stockpile because ${v.why}.`); process.exit(1) }

doc.models.push({
  id, trade, matchKeywords: match.length ? match : [trade.toLowerCase()],
  title: m.name.trim(), sketchfabUid: uid, sketchfabUrl: m.viewerUrl,
  author: m.user?.displayName || m.user?.username, authorUrl: m.user?.profileUrl,
  licence: m.license.label, licenceSlug: v.slug, licenceUrl: m.license.url || (v.slug === 'cc0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : 'http://creativecommons.org/licenses/by/4.0/'),
  attributionRequired: v.slug === 'by', attributionText: attributionFor(m),
  file: null, licenceCheckedAt: new Date().toISOString().slice(0, 10), sourceFaceCount: m.faceCount,
  points: `points/${id}.bin`, view, ...(Object.keys(bake).length ? { bake } : {}),
})
fs.writeFileSync(INDEX, JSON.stringify(doc, null, 2) + '\n')
console.log(`Added "${id}" — "${m.name}" by ${m.user?.displayName} (${v.label}).`)
console.log('Next: bake its dots with  SKETCHFAB_API_TOKEN=<your token> npm run stockpile:fetch -- --id ' + id)
