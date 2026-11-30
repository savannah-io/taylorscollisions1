#!/usr/bin/env node
/**
 * Remote operations, run by the "Mock factory — ops" GitHub workflow (Muse
 * triggers it with one API call — no shell needed). Also runnable locally.
 *
 * Reads its inputs from environment variables (never from the command line,
 * so nothing typed into the workflow form can inject shell commands):
 *   TASK            validate | status | remove-mock | rename-mock | stockpile-add | stockpile-fetch
 *   SLUG            remove-mock, rename-mock (the current slug)
 *   NEW_SLUG        rename-mock
 *   SKETCHFAB_URL   stockpile-add
 *   MODEL_ID        stockpile-add (new id) / stockpile-fetch (optional: only this id)
 *   TRADE, MATCH    stockpile-add
 *   SKETCHFAB_API_TOKEN  stockpile-add / stockpile-fetch (repo secret; never printed)
 *
 * Stockpile tasks: the model is downloaded to a temp folder outside the repo and baked into a
 * dot figure (assets-3d/points/<id>.bin, see bake-points.mjs). Only that .bin and the INDEX
 * entry change; the workflow commits nothing else for these tasks.
 *
 * Changes files only. The workflow then commits + pushes them to main and
 * rebuilds the status board. Writes `changed` and `message` to $GITHUB_OUTPUT.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const env = (k) => (process.env[k] || '').trim()
const TASK = env('TASK')
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/

function output(changed, message) {
  console.log(`\n${changed ? 'CHANGED' : 'NO CHANGE'}: ${message}`)
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\nmessage=${message.replace(/\n/g, ' ')}\n`)
}
function fail(msg) { console.log(`✘ ${msg}`); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### ✘ Ops task "${TASK}" failed\n\n${msg}\n`); process.exit(1) }
function run(script, args = [], extraEnv = {}) {
  const r = spawnSync('node', [path.join(ROOT, 'scripts', script), ...args], { cwd: ROOT, stdio: 'inherit', env: { ...process.env, ...extraEnv } })
  return r.status ?? 1
}
const genFiles = (slug) => {
  const dir = path.join(ROOT, 'generated')
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.startsWith(`${slug}-`)) : []
}

switch (TASK) {
  case 'validate': {
    process.exit(run('check.mjs', ['--ci']))
  }
  case 'status': {
    output(false, 'status refresh only')
    break
  }
  case 'remove-mock': {
    const slug = env('SLUG')
    if (!SLUG_RE.test(slug)) fail(`"slug" must be the mock's slug, e.g. eclipse-studio — got "${slug}".`)
    const removed = []
    const json = path.join(ROOT, 'mocks', `${slug}.json`)
    if (fs.existsSync(json)) { fs.rmSync(json); removed.push(`mocks/${slug}.json`) }
    for (const f of genFiles(slug)) { fs.rmSync(path.join(ROOT, 'generated', f)); removed.push(`generated/${f}`) }
    if (!removed.length) fail(`Nothing to remove: there is no mocks/${slug}.json. Check the slug on the status board.`)
    output(true, `mocks: take down ${slug} (removed ${removed.join(', ')})`)
    break
  }
  case 'rename-mock': {
    const from = env('SLUG'), to = env('NEW_SLUG')
    if (!SLUG_RE.test(from) || !SLUG_RE.test(to)) fail('"slug" and "new_slug" must both be lowercase-hyphen slugs, e.g. mugsys-coffee-co → mugsys.')
    const src = path.join(ROOT, 'mocks', `${from}.json`)
    const dest = path.join(ROOT, 'mocks', `${to}.json`)
    if (!fs.existsSync(src)) fail(`There is no mocks/${from}.json.`)
    if (fs.existsSync(dest)) fail(`mocks/${to}.json already exists — pick another new slug.`)
    let text = fs.readFileSync(src, 'utf8')
    let j
    try { j = JSON.parse(text) } catch { fail(`mocks/${from}.json isn't valid JSON — fix it first.`) }
    j.slug = to
    for (const k of ['heroImage', 'logoUrl']) if (typeof j[k] === 'string') j[k] = j[k].replaceAll(`${from}-`, `${to}-`)
    if (Array.isArray(j.imageUrls)) j.imageUrls = j.imageUrls.map((u) => (typeof u === 'string' ? u.replaceAll(`${from}-`, `${to}-`) : u))
    fs.writeFileSync(dest, JSON.stringify(j, null, 2) + '\n')
    fs.rmSync(src)
    for (const f of genFiles(from)) fs.renameSync(path.join(ROOT, 'generated', f), path.join(ROOT, 'generated', f.replace(`${from}-`, `${to}-`)))
    output(true, `mocks: rename ${from} → ${to} (old link /${from}/ goes offline, new link /${to}/)`)
    break
  }
  case 'stockpile-add': {
    const url = env('SKETCHFAB_URL'), id = env('MODEL_ID'), trade = env('TRADE'), match = env('MATCH')
    if (!/^https:\/\/sketchfab\.com\//.test(url)) fail('"sketchfab_url" must be a https://sketchfab.com/3d-models/… link.')
    if (!SLUG_RE.test(id)) fail('"model_id" must be lowercase letters, numbers and hyphens, e.g. barber-pole.')
    if (!trade || trade.length > 80) fail('"trade" is required (e.g. "salon/beauty — barber").')
    if (match && !/^[\w\s,&*/'-]{1,200}$/.test(match)) fail('"match" must be comma-separated keywords, e.g. "barber,barbershop".')
    if (run('stockpile-add.mjs', [url, '--id', id, '--trade', trade, ...(match ? ['--match', match] : [])]) !== 0) fail('The model was not added (see the reason above — usually its licence).')
    let baked = false
    if (env('SKETCHFAB_API_TOKEN')) {
      baked = run('stockpile-fetch.mjs', ['--id', id]) === 0
      if (!baked) console.log('Added to the index, but the download or bake failed (reason above). Run task stockpile-fetch with this model_id later.')
    } else console.log('Added to the index. No SKETCHFAB_API_TOKEN secret, so its dots were not baked yet.')
    output(true, `stockpile: add ${id}${baked ? ' (dot figure baked)' : ' (not baked yet)'}`)
    break
  }
  case 'stockpile-fetch': {
    if (!env('SKETCHFAB_API_TOKEN')) fail('The repo secret SKETCHFAB_API_TOKEN is not set. Ju adds it once: GitHub → Settings → Secrets and variables → Actions → New repository secret.')
    const id = env('MODEL_ID')
    if (id && !SLUG_RE.test(id)) fail(`"model_id" "${id}" isn't a valid id.`)
    const code = run('stockpile-fetch.mjs', id ? ['--id', id] : [])
    output(true, `stockpile: bake dot figures${id ? ` (${id})` : ''}`)
    if (code !== 0) console.log('Some figures failed (listed above); any that succeeded will still be committed.')
    break
  }
  default:
    fail(`Unknown task "${TASK}". Use one of: validate, status, remove-mock, rename-mock, stockpile-add, stockpile-fetch.`)
}
