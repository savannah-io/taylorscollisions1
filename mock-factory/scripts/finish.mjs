#!/usr/bin/env node
/**
 * Last step of every build (after `next build`):
 *   1. Safety-audits every built page (brief Part 4). A page that fails is
 *      REMOVED from out/ so it can never go live — the rest still deploy.
 *   2. Writes out/_report.json and out/_links.txt — the live status Muse reads.
 *   3. Prints the link list.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { MOCK_FOOTER_LINE } from '../src/lib/constants.js'
import { TAYLORS_FINGERPRINTS } from './lib/validate.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'out')
const report = JSON.parse(fs.readFileSync(path.join(ROOT, '.mockdata', 'report.json'), 'utf8'))
const mocks = JSON.parse(fs.readFileSync(path.join(ROOT, '.mockdata', 'mocks.json'), 'utf8'))

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')

/** Returns a list of plain-English problems for one built page. */
export function auditPage(slug, html) {
  const problems = []
  const text = decode(html)
  if (!text.includes(MOCK_FOOTER_LINE)) problems.push('the mandatory mock footer line is missing')
  if (!/<meta name="robots" content="[^"]*noindex[^"]*nofollow/i.test(html)) problems.push('the noindex, nofollow robots meta tag is missing')
  if (!/http-equiv="Content-Security-Policy"[^>]*form-action 'none'/i.test(text)) problems.push("the Content-Security-Policy (form-action 'none') is missing")
  const forms = html.match(/<form\b[^>]*>/gi) || []
  for (const f of forms) if (/\saction=/i.test(f) && !/action="javascript:/i.test(f)) problems.push(`a form has a real action (${f.slice(0, 80)}…)`)
  if (/supabase|sendgrid|formspree|getform|hooks\.zapier|api\.emailjs/i.test(text)) problems.push('the page references a real form/email/database service')
  if (slug !== 'taylors') {
    for (const fp of TAYLORS_FINGERPRINTS) if (fp.re.test(text)) problems.push(`it contains ${fp.label}`)
  }
  return problems
}

function main() {
  const base = report.baseUrl
  const link = (slug) => `${base}/${slug}/`
  const bySlug = new Map(report.mocks.filter((r) => r.slug).map((r) => [r.slug, r]))

  for (const m of mocks) {
    const r = bySlug.get(m.slug)
    const file = path.join(OUT, m.slug, 'index.html')
    if (!fs.existsSync(file)) {
      r.status = 'error'
      r.errors.push({ field: '(build)', message: 'The page was not generated.' })
      continue
    }
    const problems = auditPage(m.slug, fs.readFileSync(file, 'utf8'))
    if (problems.length) {
      fs.rmSync(path.join(OUT, m.slug), { recursive: true, force: true })
      r.status = 'error'
      for (const p of problems) r.errors.push({ field: '(safety audit)', message: `Page removed before going live: ${p}.` })
    } else {
      r.status = 'live'
      r.url = link(m.slug)
      r.model3d = m.model?.id ?? null
      r.heroImage = Boolean(m.hero)
    }
  }

  // Never leave a stray placeholder page behind when there are no mocks.
  fs.rmSync(path.join(OUT, 'no-mocks-yet'), { recursive: true, force: true })

  const live = report.mocks.filter((r) => r.status === 'live')
  const broken = report.mocks.filter((r) => r.status !== 'live')

  const publicReport = {
    _readme: 'Live status of every mock JSON in this deploy. status "live" = the url works; "error" = the file was skipped — read errors[] for what to fix. doNotSend (when set) = never send this mock to the prospect. "commit" is the git commit this deploy was built from.',
    generatedAt: report.generatedAt,
    commit: report.commit,
    baseUrl: base,
    counts: { live: live.length, error: broken.length },
    mocks: report.mocks.map((r) => ({
      slug: r.slug, file: r.file, businessName: r.businessName, status: r.status,
      url: r.url ?? null, model3d: r.model3d ?? null, heroImage: r.heroImage ?? false, doNotSend: r.doNotSend ?? null, preview: Boolean(r.preview),
      errors: r.errors.map((e) => `${e.field}: ${e.message}`),
      warnings: r.warnings.map((w) => `${w.field}: ${w.message}`),
    })),
  }
  fs.writeFileSync(path.join(OUT, '_report.json'), JSON.stringify(publicReport, null, 2))
  fs.writeFileSync(path.join(ROOT, '.mockdata', 'final-report.json'), JSON.stringify(publicReport, null, 2))

  const lines = [
    ...live.filter((r) => !r.preview).map((r) => `${r.slug} → ${r.url}`),
    ...(broken.length ? ['', 'NOT LIVE (fix and push again):', ...broken.map((r) => `${r.file} → ${r.errors.map((e) => `${e.field}: ${e.message}`).join(' | ')}`)] : []),
  ]
  fs.writeFileSync(path.join(OUT, '_links.txt'), lines.join('\n') + '\n')

  console.log('\n── Safety audit + links ' + '─'.repeat(34))
  for (const r of live.filter((x) => !x.preview)) console.log(`${r.slug} → ${r.url}`)
  const previews = live.filter((x) => x.preview)
  if (previews.length) console.log(`(+ ${previews.length} colour previews of the starter: ${base}/starter-<colour>/)`)
  if (broken.length) {
    console.log('\nNot built:')
    for (const r of broken) for (const e of r.errors) console.log(`  ${r.file} → ${e.field}: ${e.message}`)
  }
  console.log(`\n${live.length} live, ${broken.length} not built. Report: out/_report.json · links: out/_links.txt`)
  console.log('─'.repeat(58) + '\n')
}

main()
