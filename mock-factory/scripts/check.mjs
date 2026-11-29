#!/usr/bin/env node
/**
 * Validate mock JSONs WITHOUT building anything. Zero dependencies — works
 * straight after a git clone, no npm install needed.
 *
 *   npm run mocks:check                       → check every mocks/*.json
 *   npm run mocks:check -- mocks/tasties.json → check one file
 *   node scripts/check.mjs --ci               → GitHub Actions mode (annotations)
 *
 * Exit code 1 if any checked file has errors (so CI shows a red ✗), else 0.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadAll, formatReport } from './lib/validate.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const ci = args.includes('--ci')
const only = args.find((a) => !a.startsWith('--')) || null

if (only && !fs.existsSync(path.resolve(process.cwd(), only)) && !fs.existsSync(path.join(ROOT, 'mocks', path.basename(only)))) {
  console.error(`No such file: ${only}. Mock files live in mock-factory/mocks/.`)
  process.exit(1)
}

const { results, focus, strays } = loadAll(ROOT, { only })
const checked = only ? focus : results
const { text, counts } = formatReport(checked, { color: process.stdout.isTTY && !ci })

console.log(text || '(no mock JSON files found in mocks/)')
if (strays.length) console.log(`\nnote: ignored non-JSON file(s) in mocks/: ${strays.join(', ')}`)
console.log(`\n${counts.ok} OK, ${counts.bad} with errors, ${counts.warnings} warning(s).`)

if (ci) {
  const rel = (f) => `mock-factory/mocks/${f}`
  const esc = (s) => s.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')
  for (const r of checked) {
    for (const e of r.errors) console.log(`::error file=${rel(r.file)},title=${esc(r.file)} — ${esc(e.field)}::${esc(e.message)}`)
    for (const w of r.warnings) console.log(`::warning file=${rel(r.file)},title=${esc(r.file)} — ${esc(w.field)}::${esc(w.message)}`)
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    const md = ['## Mock JSON check', '', `**${counts.ok} OK · ${counts.bad} with errors · ${counts.warnings} warnings**`, '',
      '| File | Status | Problems |', '|---|---|---|',
      ...checked.map((r) => `| \`${r.file}\` | ${r.ok ? '✅ builds' : '❌ skipped'} | ${[...r.errors.map((e) => `**${e.field}**: ${e.message}`), ...r.warnings.map((w) => `⚠️ ${w.field}: ${w.message}`)].join('<br>').replace(/\|/g, '\\|') || '—'} |`)]
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md.join('\n') + '\n')
  }
}
process.exit(counts.bad ? 1 : 0)
