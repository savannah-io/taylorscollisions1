#!/usr/bin/env node
/**
 * Mock factory STATUS BOARD — what's in the repo vs what's actually live.
 * Zero dependencies. Runs in GitHub Actions (publishes the pinned issue
 * "📋 Mock factory — live status") or locally (`npm run mocks:status`).
 *
 *   node scripts/status-board.mjs                 print the board
 *   node scripts/status-board.mjs --sha <sha> --wait 12
 *        wait up to 12 min for that commit to be live first
 *   node scripts/status-board.mjs --publish       also update the GitHub issue
 *        (needs GITHUB_TOKEN + GITHUB_REPOSITORY, i.e. inside GitHub Actions)
 *
 * Exit code 1 when a waited-for commit never went live, or any mock is not
 * live because of an error — so the GitHub check turns red and says why.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { loadAll, hasFigure } from './lib/validate.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const opt = (n, d = null) => { const i = args.indexOf(n); return i === -1 ? d : args[i + 1] }
const PUBLISH = args.includes('--publish')
const WAIT_MIN = Number(opt('--wait', '0')) || 0
const REPO = process.env.GITHUB_REPOSITORY || 'savannah-io/taylorscollisions1'
const TOKEN = process.env.GITHUB_TOKEN || ''
const LABEL = 'mock-factory-status'
const TITLE = '📋 Mock factory — live status'
const MANUAL = `https://github.com/${REPO}/blob/main/mock-factory/MUSE.md`

const git = (...a) => { try { return execFileSync('git', a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() } catch { return null } }
const sha = opt('--sha') || process.env.GITHUB_SHA || git('rev-parse', 'HEAD')
const short = (s) => (s ? s.slice(0, 7) : '—')

// ---------------------------------------------------------------- inputs --
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'site.json'), 'utf8'))
const BASE = (process.env.MOCKS_BASE_URL || site.baseUrl || '').replace(/\/+$/, '')
const repoState = loadAll(ROOT) // what the repo (this checkout) contains
const indexDoc = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets-3d', 'INDEX.json'), 'utf8'))
const models = indexDoc.models || []
const downloaded = models.filter((m) => hasFigure(ROOT, m))

async function fetchLive() {
  if (!BASE) return { error: 'no-base-url' }
  try {
    const res = await fetch(`${BASE}/_report.json?t=${Date.now()}`, { cache: 'no-store', headers: { 'cache-control': 'no-cache' } })
    if (!res.ok) return { error: `${BASE}/_report.json returned HTTP ${res.status}` }
    return { report: await res.json() }
  } catch (e) {
    return { error: `couldn't reach ${BASE} (${e.message})` }
  }
}

async function gh(pathname, init = {}) {
  const res = await fetch(`https://api.github.com${pathname}`, {
    ...init,
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${TOKEN}`, 'X-GitHub-Api-Version': '2022-11-28', ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...init.headers },
  })
  if (!res.ok) throw new Error(`GitHub API ${init.method || 'GET'} ${pathname} → ${res.status} ${(await res.text()).slice(0, 200)}`)
  return res.status === 204 ? null : res.json()
}

async function vercelStatus() {
  if (!TOKEN || !sha) return []
  const out = []
  try {
    const st = await gh(`/repos/${REPO}/commits/${sha}/status`)
    for (const s of st.statuses || []) if (/vercel/i.test(s.context)) out.push({ name: s.context, state: s.state, detail: s.description, url: s.target_url })
  } catch { /* no access */ }
  try {
    const cr = await gh(`/repos/${REPO}/commits/${sha}/check-runs?per_page=100`)
    for (const c of cr.check_runs || []) if (/vercel/i.test(c.name) && !out.some((o) => o.name === c.name)) out.push({ name: c.name, state: c.conclusion || c.status, detail: c.output?.title || '', url: c.details_url })
  } catch { /* no access */ }
  return out
}

// ------------------------------------------------------------------ wait --
let live = await fetchLive()
if (WAIT_MIN > 0 && sha && BASE) {
  const deadline = Date.now() + WAIT_MIN * 60_000
  process.stdout.write(`Waiting up to ${WAIT_MIN} min for commit ${short(sha)} to be live at ${BASE} `)
  while (!(live.report && live.report.commit === sha) && Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 15_000))
    process.stdout.write('.')
    live = await fetchLive()
  }
  console.log(live.report?.commit === sha ? ' live ✔' : ' not live yet ✘')
}
const vercel = await vercelStatus()

// ----------------------------------------------------------------- board --
const report = live.report
const fullUrl = (u) => (u && !/^https?:/.test(u) ? `${BASE}${u}` : u)
const allLive = report ? report.mocks.filter((m) => m.status === 'live').map((m) => ({ ...m, url: fullUrl(m.url) })) : []
const liveMocks = allLive.filter((m) => !m.preview)
const previewMocks = allLive.filter((m) => m.preview)
const brokenLive = report ? report.mocks.filter((m) => m.status !== 'live') : []
const brokenRepo = repoState.results.filter((r) => !r.ok && !r.preview)
const repoSlugs = repoState.results.filter((r) => r.ok && !r.preview).map((r) => r.slug)
const liveSlugs = new Set(liveMocks.map((m) => m.slug))
const pendingSlugs = repoSlugs.filter((s) => !liveSlugs.has(s))
const goneButLive = report ? liveMocks.filter((m) => !repoSlugs.includes(m.slug)).map((m) => m.slug) : []
const upToDate = Boolean(report && sha && report.commit === sha)
const waitedAndMissed = WAIT_MIN > 0 && sha && BASE && !upToDate
const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')
const now = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC'

const L = []
L.push(`# ${TITLE}`, '')
L.push(`> Rebuilt automatically after every change to \`mock-factory/\` on \`main\`, and every 6 hours. **Don't edit by hand.**`)
L.push(`> Muse — your operating manual: **[mock-factory/MUSE.md](${MANUAL})**`, '')
L.push(`| | |`, `|---|---|`)
L.push(`| Updated | ${now} |`)
L.push(`| Live site | ${BASE ? BASE : '⚠️ **not set** — see "Setup needed" below'} |`)
L.push(`| Latest commit on main | \`${short(sha)}\` |`)
L.push(`| Commit currently live | ${report ? `\`${short(report.commit)}\` — built ${String(report.generatedAt).replace('T', ' ').slice(0, 16)} UTC` : '—'} |`)
L.push(`| In sync? | ${!BASE ? '—' : live.error ? `❌ ${cell(live.error)}` : upToDate ? '✅ live site matches main' : '⏳ latest commit not live yet (Vercel builds take 1–3 min) — or the deploy failed: see "Deploy" below'} |`)
L.push('')

if (!BASE || live.error === 'no-base-url') {
  L.push('## ⚠️ Setup needed', '', 'No live address is configured. Ju: import this repo in Vercel with **Root Directory = `mock-factory`**, then set `"baseUrl"` in `mock-factory/config/site.json` to the project domain (e.g. `https://boro-mocks.vercel.app`). Until then, links below show the path only.', '')
}

L.push(`## ✅ Live mocks (${liveMocks.length})`, '')
if (liveMocks.length) {
  L.push('| Mock | Business | Link | 3D | Hero image | Send? | Notes |', '|---|---|---|---|---|---|---|')
  for (const m of liveMocks) L.push(`| \`${m.slug}\` | ${cell(m.businessName)} | ${m.url} | ${m.model3d ? cell(m.model3d) : '—'} | ${m.heroImage ? '✅' : '—'} | ${m.doNotSend ? `🚫 ${cell(m.doNotSend)}` : '✅ after checklist'} | ${m.warnings.length ? `⚠️ ${m.warnings.length} warning${m.warnings.length > 1 ? 's' : ''}` : ''} |`)
} else L.push('_None live yet._')
L.push('')
if (previewMocks.length) {
  const vibeNames = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'vibes.json'), 'utf8')).vibes || {})
  const isVibe = (m) => vibeNames.includes(m.slug.replace('starter-', ''))
  const link = (m) => `[${m.slug.replace('starter-', '')}](${m.url})`
  L.push(`**Looks (\`vibe\`) — see each one live:** ${previewMocks.filter(isVibe).map(link).join(' · ')}`, '')
  L.push(`**Colours (\`theme\`) — see each one live:** ${previewMocks.filter((m) => !isVibe(m)).map(link).join(' · ')}  (the starter template: ${fullUrl('/starter/')})`, '')
}

const notLive = [...brokenRepo.map((r) => ({ file: r.file, msgs: r.errors.map((e) => `**${e.field}**: ${e.message}`) }))]
for (const b of brokenLive.filter((x) => !x.preview)) if (!notLive.some((n) => n.file === b.file)) notLive.push({ file: b.file, msgs: b.errors.map((e) => cell(e)) })
L.push(`## ❌ Not live — needs fixing (${notLive.length})`, '')
if (notLive.length) {
  L.push('| File | What to fix |', '|---|---|')
  for (const n of notLive) L.push(`| \`mocks/${n.file}\` | ${n.msgs.map(cell).join('<br>')} |`)
  L.push('', 'Fix the field named, push again. Every other mock stays live meanwhile.')
} else L.push('_Nothing broken._')
L.push('')

if (BASE && report && (pendingSlugs.length || goneButLive.length)) {
  L.push('## ⏳ Waiting for deploy', '')
  if (pendingSlugs.length) L.push(`- In the repo but not live yet: ${pendingSlugs.map((s) => `\`${s}\``).join(', ')}`)
  if (goneButLive.length) L.push(`- Removed from the repo but still live (takedown deploying): ${goneButLive.map((s) => `\`${s}\``).join(', ')}`)
  L.push('')
}

const warned = repoState.results.filter((r) => r.ok && !r.preview && (r.warnings.length || r.tips.length))
if (warned.length) {
  L.push('## ⚠️ Warnings & tips (page is live; nothing faked — something was skipped or fell back)', '')
  for (const r of warned) {
    L.push(`<details><summary><code>${r.slug}</code> — ${r.warnings.length} warning(s), ${r.tips.length} tip(s)</summary>`, '')
    for (const w of r.warnings) L.push(`- ⚠️ **${w.field}**: ${cell(w.message)}`)
    for (const t of r.tips) L.push(`- 💡 **${t.field}**: ${cell(t.message)}`)
    L.push('', '</details>')
  }
  L.push('')
}

L.push('## 🚀 Deploy (Vercel) for the latest commit', '')
if (vercel.length) for (const v of vercel) L.push(`- **${cell(v.name)}**: ${v.state}${v.detail ? ` — ${cell(v.detail)}` : ''}${v.url ? ` · [details](${v.url})` : ''}`)
else L.push('_No Vercel status reported on this commit (normal for commits that only touch files Vercel skips, or before the mocks project is set up)._')
L.push('')

const missing = models.filter((m) => !downloaded.includes(m))
L.push('## 🧊 3D stockpile', '')
L.push(`${models.length} licence-checked dot figures indexed · **${downloaded.length} baked**${missing.length ? ` · not baked yet: ${missing.map((m) => `\`${m.id}\``).join(', ')}` : ''}.`)
if (missing.length) {
  const tokenSet = process.env.HAS_SKETCHFAB_TOKEN
  L.push('', `To bake them: run the **Mock factory — ops** workflow with task \`stockpile-fetch\`. Repo secret \`SKETCHFAB_API_TOKEN\`: ${tokenSet === 'true' ? '✅ set' : tokenSet === 'false' ? '❌ **not set** — Ju adds it once (Settings → Secrets and variables → Actions)' : 'unknown here'}. Until baked, mocks simply show no 3D model.`)
}
L.push('')

if (liveMocks.length) {
  L.push('## 📋 Copy-paste link list (for the Master Tracker)', '', '```')
  for (const m of liveMocks) L.push(`${m.slug} → ${m.url}`)
  L.push('```', '')
}

const body = L.join('\n')
console.log('\n' + body)

// ---------------------------------------------------------- job summary --
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, body + '\n')

// -------------------------------------------------------------- publish --
if (PUBLISH) {
  if (!TOKEN) { console.log('\n--publish needs GITHUB_TOKEN — not published.'); }
  else {
    let issue = (await gh(`/repos/${REPO}/issues?labels=${LABEL}&state=all&per_page=10`)).find((i) => !i.pull_request)
    if (!issue) {
      try { await gh(`/repos/${REPO}/labels`, { method: 'POST', body: JSON.stringify({ name: LABEL, color: 'B9832D', description: 'Auto-updated mock factory status board' }) }) } catch { /* exists */ }
      issue = await gh(`/repos/${REPO}/issues`, { method: 'POST', body: JSON.stringify({ title: TITLE, body, labels: [LABEL] }) })
      try {
        await fetch('https://api.github.com/graphql', { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: `mutation { pinIssue(input: {issueId: "${issue.node_id}"}) { issue { number } } }` }) })
      } catch { /* pinning is a nice-to-have */ }
      console.log(`\nCreated status board: ${issue.html_url}`)
    } else {
      await gh(`/repos/${REPO}/issues/${issue.number}`, { method: 'PATCH', body: JSON.stringify({ body, state: 'open', title: TITLE }) })
      console.log(`\nUpdated status board: ${issue.html_url}`)
    }
  }
}

if (waitedAndMissed) { console.log(`\n✘ Commit ${short(sha)} did not go live within ${WAIT_MIN} min — see the Deploy section.`); process.exit(1) }
if (notLive.length) { console.log(`\n✘ ${notLive.length} mock file(s) are not live — see "Not live — needs fixing".`); process.exit(1) }
process.exit(0)
