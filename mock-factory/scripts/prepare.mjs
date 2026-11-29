#!/usr/bin/env node
/**
 * Step 1 of every build: validate every mocks/*.json, then turn the valid ones
 * into page data + optimised assets for Next.js.
 *
 *   - Bad JSON files are reported in plain words and SKIPPED. Never fatal.
 *   - Writes .mockdata/mocks.json   (what the page template renders)
 *            .mockdata/report.json  (every file's status, for finish.mjs)
 *            public/<slug>/…        (hero / logo / gallery images, as WebP)
 *            public/_models/<id>.glb (only the 3D models actually used)
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execSync } from 'node:child_process'
import sharp from 'sharp'
import { loadAll, formatReport } from './lib/validate.mjs'
import { buildTheme } from './lib/theme.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = path.join(ROOT, 'public')
const DATA = path.join(ROOT, '.mockdata')
const isTTY = process.stdout.isTTY

export function resolveBaseUrl(site) {
  const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  if (fromVercel) return `https://${fromVercel.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`
  return (site.baseUrl || '').replace(/\/+$/, '')
}

function currentCommit() {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA
  try { return execSync('git rev-parse HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() } catch { return null }
}

async function processHero(src, slug, warnings) {
  const outDir = path.join(PUBLIC, slug)
  fs.mkdirSync(outDir, { recursive: true })
  const img = sharp(src, { failOn: 'none' }).rotate()
  const meta = await img.metadata()
  if (!meta.width || !meta.height) throw new Error('could not read the image')
  if (meta.width < 1200) warnings.push({ field: 'heroImage', message: `The hero image is only ${meta.width}px wide — it will look soft on desktop. Aim for 1920×1080.` })
  if (meta.height > meta.width) warnings.push({ field: 'heroImage', message: 'The hero image is portrait. Heroes are wide — generate it landscape (about 1920×1080).' })
  const variants = {}
  for (const w of [1920, 960]) {
    const file = `hero-${w}.webp`
    const info = await sharp(src, { failOn: 'none' }).rotate()
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: w > 1000 ? 74 : 70, effort: 5 })
      .toFile(path.join(outDir, file))
    variants[w] = { src: `/${slug}/${file}`, width: info.width, height: info.height }
  }
  const { dominant } = await sharp(src, { failOn: 'none' }).resize(64).stats()
  return {
    src: variants[1920].src,
    srcSmall: variants[960].src,
    width: variants[1920].width,
    height: variants[1920].height,
    smallWidth: variants[960].width,
    dominant: `rgb(${dominant.r} ${dominant.g} ${dominant.b})`,
  }
}

async function processLogo(src, slug) {
  const outDir = path.join(PUBLIC, slug)
  fs.mkdirSync(outDir, { recursive: true })
  if (path.extname(src).toLowerCase() === '.svg') {
    fs.copyFileSync(src, path.join(outDir, 'logo.svg'))
    return { src: `/${slug}/logo.svg` }
  }
  const info = await sharp(src, { failOn: 'none' }).rotate().resize({ height: 160, withoutEnlargement: true }).webp({ quality: 90, alphaQuality: 100 }).toFile(path.join(outDir, 'logo.webp'))
  return { src: `/${slug}/logo.webp`, width: info.width, height: info.height }
}

async function processGallery(srcs, slug) {
  const outDir = path.join(PUBLIC, slug)
  fs.mkdirSync(outDir, { recursive: true })
  const out = []
  for (const [i, src] of srcs.entries()) {
    const file = `photo-${i + 1}.webp`
    const info = await sharp(src, { failOn: 'none' }).rotate().resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 74 }).toFile(path.join(outDir, file))
    out.push({ src: `/${slug}/${file}`, width: info.width, height: info.height })
  }
  return out
}

async function main() {
  const { site, results, strays } = loadAll(ROOT)
  const baseUrl = resolveBaseUrl(site)

  fs.rmSync(PUBLIC, { recursive: true, force: true })
  fs.rmSync(DATA, { recursive: true, force: true })
  fs.mkdirSync(PUBLIC, { recursive: true })
  fs.mkdirSync(DATA, { recursive: true })

  const mocks = []
  const modelsUsed = new Map()

  for (const r of results) {
    if (!r.ok) continue
    const d = r.data
    try {
      const theme = buildTheme(d.colors.primary, d.colors.accent)
      let hero = null
      if (d.heroImageSource) {
        try { hero = await processHero(d.heroImageSource, d.slug, r.warnings) }
        catch (e) { r.warnings.push({ field: 'heroImage', message: `The hero image couldn't be read (${e.message}) — the theme-colour hero was used.` }) }
      }
      let logo = null
      if (d.logoSource) {
        try { logo = await processLogo(d.logoSource, d.slug) }
        catch (e) { r.warnings.push({ field: 'logoUrl', message: `The logo couldn't be read (${e.message}) — the text wordmark was used.` }) }
      }
      let gallery = []
      if (d.imageSources.length) {
        try { gallery = await processGallery(d.imageSources, d.slug) }
        catch (e) { r.warnings.push({ field: 'imageUrls', message: `A photo couldn't be read (${e.message}) — the gallery was hidden.` }) }
      }
      let model = null
      if (d.model) {
        modelsUsed.set(d.model.id, d.model.file)
        model = { ...d.model, src: `/_models/${d.model.id}.glb` }
      }
      const { heroImageSource, heroImageRel, logoSource, imageSources, ...rest } = d
      mocks.push({ ...rest, theme, hero, logo, gallery, model })
    } catch (e) {
      r.ok = false
      r.errors.push({ field: '(build)', message: `Unexpected problem while preparing this mock: ${e.message}` })
    }
  }

  if (modelsUsed.size) {
    fs.mkdirSync(path.join(PUBLIC, '_models'), { recursive: true })
    for (const [id, file] of modelsUsed) fs.copyFileSync(path.join(ROOT, 'assets-3d', file), path.join(PUBLIC, '_models', `${id}.glb`))
  }

  const report = {
    generatedAt: new Date().toISOString(),
    commit: currentCommit(),
    baseUrl,
    mocks: results.map((r) => ({
      file: r.file,
      slug: r.slug,
      businessName: r.data?.businessName ?? null,
      status: r.ok ? 'built' : 'error',
      doNotSend: r.doNotSend ?? null,
      errors: r.errors,
      warnings: r.warnings,
      tips: r.tips,
    })),
    strays,
  }
  fs.writeFileSync(path.join(DATA, 'mocks.json'), JSON.stringify(mocks, null, 1))
  fs.writeFileSync(path.join(DATA, 'report.json'), JSON.stringify(report, null, 2))

  const { text, counts } = formatReport(results, { color: isTTY })
  console.log('\n── Mock JSON check ' + '─'.repeat(40))
  console.log(text || '(no mock JSON files in mocks/)')
  if (strays.length) console.log(`\n  note: ignored non-JSON file(s) in mocks/: ${strays.join(', ')}`)
  console.log(`\n${counts.ok} of ${counts.total} mock(s) will be built${counts.bad ? `, ${counts.bad} skipped because of errors` : ''}.`)
  if (!baseUrl) console.log('note: config/site.json "baseUrl" is empty — links print as /<slug>/ until it is set (the live Vercel build fills it in itself).')
  console.log('─'.repeat(58) + '\n')
}

main().catch((e) => {
  console.error('prepare failed:', e)
  process.exit(1)
})
