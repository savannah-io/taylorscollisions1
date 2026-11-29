#!/usr/bin/env node
/**
 * Takedown — "kill the mock for [business]".
 *   npm run mock:remove -- <slug>            delete + publish (goes offline)
 *   npm run mock:remove -- <slug> --local    delete locally only
 *
 * Deletes mocks/<slug>.json and every generated/<slug>-* file, then runs the
 * batch publish. Once Vercel finishes, /<slug>/ shows "This mock isn't available".
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const slug = (args.find((a) => !a.startsWith('--')) || '').replace(/^mocks\//, '').replace(/\.json$/, '')
if (!slug) { console.log('Usage: npm run mock:remove -- <slug>'); process.exit(1) }

const removed = []
const json = path.join(ROOT, 'mocks', `${slug}.json`)
if (fs.existsSync(json)) { fs.rmSync(json); removed.push(`mocks/${slug}.json`) }
const gen = path.join(ROOT, 'generated')
for (const f of fs.existsSync(gen) ? fs.readdirSync(gen) : []) {
  if (f.startsWith(`${slug}-`)) { fs.rmSync(path.join(gen, f)); removed.push(`generated/${f}`) }
}
if (!removed.length) { console.log(`Nothing to remove: no mocks/${slug}.json and no generated/${slug}-* files.`); process.exit(1) }
console.log(`Removed: ${removed.join(', ')}`)

const r = spawnSync('node', [path.join(ROOT, 'scripts', 'batch.mjs'), ...args.filter((a) => a.startsWith('--'))], { cwd: ROOT, stdio: 'inherit' })
console.log(r.status === 0 ? `\n/${slug}/ is taken down once the deploy above is live.` : '\nThe files are deleted locally; publish again to take the page down.')
process.exit(r.status ?? 1)
