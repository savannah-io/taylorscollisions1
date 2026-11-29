#!/usr/bin/env node
/**
 * THE command.
 *
 *   npm run mocks:batch                 every mocks/*.json → build → safety audit
 *                                       → publish (git push → Vercel deploys)
 *                                       → wait until live → print the link list
 *   npm run mock -- mocks/<slug>.json   same, for one new/changed mock (stops
 *                                       early, in plain words, if that file is bad)
 *
 * Flags:  --local    build + audit only, don't publish
 *         --serve    after building, preview at http://localhost:4173
 *         --no-wait  publish but don't wait for Vercel to finish
 *
 * Publishing = committing ONLY mock-factory/{mocks,generated,assets-3d,config}
 * and pushing to the deploy branch (config/site.json → deployBranch, "main").
 * GitHub is the single source of truth: what's on main is what's live, whether
 * the push came from this command or from Muse's GitHub app.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync, execFileSync } from 'node:child_process'
import { loadAll, formatReport } from './lib/validate.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const flag = (f) => args.includes(f)
const onlyIdx = args.indexOf('--only')
const onlyFile = onlyIdx !== -1 ? args[onlyIdx + 1] : null
const LOCAL = flag('--local')
const SERVE = flag('--serve')
const NO_WAIT = flag('--no-wait')
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'site.json'), 'utf8'))
const BRANCH = site.deployBranch || 'main'
const DATA_PATHS = ['mocks', 'generated', 'assets-3d', 'config']

const say = (s = '') => console.log(s)
const bar = (t) => say(`\n── ${t} ${'─'.repeat(Math.max(4, 54 - t.length))}`)
const git = (...a) => execFileSync('git', a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim()
const tryGit = (...a) => { try { return git(...a) } catch { return null } }

function printLinks(report, focusSlug) {
  const base = report.baseUrl || site.baseUrl?.replace(/\/+$/, '') || ''
  const live = report.mocks.filter((m) => m.status === 'live')
  const broken = report.mocks.filter((m) => m.status !== 'live')
  bar('Mock links')
  const list = focusSlug ? live.filter((m) => m.slug === focusSlug) : live
  for (const m of list) say(`${m.slug} → ${m.url || `${base}/${m.slug}/`}`)
  if (!list.length) say('(none live)')
  if (broken.length && !focusSlug) {
    say('\nNOT LIVE — fix these files and run again:')
    for (const m of broken) for (const e of m.errors) say(`  ${m.file} → ${typeof e === 'string' ? e : `${e.field}: ${e.message}`}`)
  }
  if (!base) say('\n(baseUrl is not set in config/site.json yet, so links are shown without the domain.)')
  else say('\nCopy these into the Master Tracker (Outreach Tracker → mock-link column).')
}

async function waitForLive(base, sha) {
  if (!base) { say('Not waiting: config/site.json "baseUrl" is empty, so there is no live address to check yet.'); return null }
  const deadline = Date.now() + 10 * 60 * 1000
  process.stdout.write(`Waiting for Vercel to publish ${sha.slice(0, 7)} `)
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${base}/_report.json?t=${Date.now()}`, { cache: 'no-store' })
      if (res.ok) {
        const live = await res.json()
        if (live.commit === sha) { say(' live ✔'); return live }
      }
    } catch { /* not up yet */ }
    process.stdout.write('.')
    await new Promise((r) => setTimeout(r, 10000))
  }
  say(`\nStill not live after 10 minutes. Check the Vercel dashboard, or open ${base}/_report.json later — it shows which commit is live.`)
  return null
}

async function main() {
  // ---- 1. Single-mock mode: refuse early if that one file is broken -------
  let focusSlug = null
  if (onlyFile !== null) {
    if (!onlyFile) { say('Usage: npm run mock -- mocks/<slug>.json'); process.exit(1) }
    const name = path.basename(onlyFile)
    if (!fs.existsSync(path.join(ROOT, 'mocks', name))) { say(`No file mocks/${name}. Save the JSON in mock-factory/mocks/ first.`); process.exit(1) }
    const { focus } = loadAll(ROOT, { only: name })
    const { text } = formatReport(focus, { color: process.stdout.isTTY })
    if (!focus[0]?.ok) { bar(`Can't build ${name}`); say(text); say('\nFix the errors above and run the command again. Nothing was published.'); process.exit(1) }
    focusSlug = focus[0].slug
  }

  // ---- 2. Build everything (prepare → next build → safety audit) ---------
  bar('Building')
  const build = spawnSync('npm', ['run', '--silent', 'build'], { cwd: ROOT, stdio: 'inherit', env: process.env })
  if (build.status !== 0) { say('\nThe build failed (see above). Nothing was published.'); process.exit(build.status || 1) }
  const report = JSON.parse(fs.readFileSync(path.join(ROOT, '.mockdata', 'final-report.json'), 'utf8'))

  if (LOCAL || SERVE) {
    printLinks(report, focusSlug)
    say('\nBuilt locally only (--local) — nothing was published.')
    if (SERVE) spawnSync('node', [path.join(ROOT, 'scripts', 'serve.mjs')], { cwd: ROOT, stdio: 'inherit' })
    return
  }

  // ---- 3. Publish: commit mock data only, push to the deploy branch ------
  bar('Publishing')
  if (!tryGit('rev-parse', '--show-toplevel')) { say('This folder is not a git checkout, so it cannot publish. Built locally only.'); printLinks(report, focusSlug); return }
  const branch = git('rev-parse', '--abbrev-ref', 'HEAD')
  if (branch !== BRANCH) {
    say(`You're on branch "${branch}". Mocks go live from "${BRANCH}" only — switch with:  git checkout ${BRANCH} && git pull`)
    say('Built locally only.')
    printLinks(report, focusSlug)
    return
  }
  const changed = tryGit('status', '--porcelain', '--', ...DATA_PATHS) || ''
  if (changed) {
    git('add', '-A', '--', ...DATA_PATHS)
    const staged = (tryGit('diff', '--cached', '--name-only', '--', ...DATA_PATHS) || '').split('\n').filter(Boolean)
    const slugs = [...new Set(staged
      .filter((p) => /\/(mocks|generated)\//.test(p))
      .map((p) => path.basename(p).replace(/\.[a-z0-9]+$/i, '').replace(/-(hero|logo|photo.*)$/, ''))
      .filter((s) => s && !s.startsWith('_') && s !== '.gitkeep'))]
    if (!slugs.length) slugs.push('stockpile/config')
    const msg = `mocks: publish ${slugs.slice(0, 8).join(', ')}${slugs.length > 8 ? ` +${slugs.length - 8} more` : ''}`
    git('commit', '-m', msg, '--', ...DATA_PATHS)
    say(`Committed: ${msg}`)
  } else {
    say('No changed mock files to commit.')
  }
  const pull = spawnSync('git', ['pull', '--rebase', '--autostash', 'origin', BRANCH], { cwd: ROOT, stdio: 'inherit' })
  if (pull.status !== 0) { say(`\nCouldn't sync with GitHub (git pull failed). Resolve it, then run "git push origin ${BRANCH}". The mocks are committed locally.`); process.exit(1) }
  const push = spawnSync('git', ['push', 'origin', `HEAD:${BRANCH}`], { cwd: ROOT, stdio: 'inherit' })
  if (push.status !== 0) { say('\nThe push to GitHub failed (see above). The mocks are committed locally — push again once fixed.'); process.exit(1) }
  const sha = git('rev-parse', 'HEAD')
  say(`Pushed ${sha.slice(0, 7)} to ${BRANCH}. Vercel deploys it automatically.`)

  // ---- 4. Wait for it to be live, then print the list --------------------
  const base = (site.baseUrl || '').replace(/\/+$/, '')
  const live = NO_WAIT ? null : await waitForLive(base, sha)
  printLinks(live || report, focusSlug)
}

main().catch((e) => { console.error(e); process.exit(1) })
