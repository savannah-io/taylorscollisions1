#!/usr/bin/env node
/**
 * Add a Sketchfab model to the 3D stockpile — licence-checked.
 *
 *   npm run stockpile:add -- <sketchfab-url> --id barber-pole --trade "salon/beauty — barber" --match "barber,barbershop"
 *
 * Refuses (in plain words) anything that is not a free download licensed
 * CC0 or CC-BY. Then run `npm run stockpile:fetch` to download the file.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseUid, getModel, licenceVerdict, attributionFor } from './lib/sketchfab.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const INDEX = path.join(ROOT, 'assets-3d', 'INDEX.json')
const args = process.argv.slice(2)
const opt = (n) => { const i = args.indexOf(n); return i === -1 ? null : args[i + 1] }

const uid = parseUid(args.find((a) => !a.startsWith('--') && parseUid(a)))
const id = opt('--id')
const trade = opt('--trade')
const match = (opt('--match') || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)

if (!uid || !id || !trade) {
  console.log('Usage: npm run stockpile:add -- <sketchfab-url> --id <short-id> --trade "<trade>" --match "keyword1,keyword2"')
  process.exit(1)
}
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) { console.log(`--id "${id}" must be lowercase letters, numbers and hyphens.`); process.exit(1) }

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
  attributionRequired: v.slug !== 'cc0', attributionText: attributionFor(m),
  file: `models/${id}.glb`, licenceCheckedAt: new Date().toISOString().slice(0, 10), sourceFaceCount: m.faceCount,
})
fs.writeFileSync(INDEX, JSON.stringify(doc, null, 2) + '\n')
console.log(`Added "${id}" — "${m.name}" by ${m.user?.displayName} (${v.label}).`)
console.log('Next: download it with  SKETCHFAB_API_TOKEN=<your token> npm run stockpile:fetch')
