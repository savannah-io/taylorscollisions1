#!/usr/bin/env node
/**
 * Step 1 of every build: validate every mocks/*.json, then turn the valid ones
 * into page data + optimised assets for the Taylor's template.
 *
 *   - Bad JSON files are reported in plain words and SKIPPED. Never fatal.
 *   - Writes .mockdata/mocks.json   (what the template renders)
 *            .mockdata/report.json  (every file's status, for finish.mjs)
 *            public/<slug>/…         (hero image/video, logo, badges, cursor)
 *            public/_fonts/…         (only the fonts the mocks use)
 *            public/_points/<id>.bin (only the dot figures the mocks use)
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execSync } from 'node:child_process'
import sharp from 'sharp'
import { loadAll, formatReport } from './lib/validate.mjs'
import { processLogo } from './lib/logo.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = path.join(ROOT, 'public')
const DATA = path.join(ROOT, '.mockdata')
const isTTY = process.stdout.isTTY
const MAX_VIDEO_MB = 15

export function resolveBaseUrl(site) {
  const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  if (fromVercel) return `https://${fromVercel.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`
  return (site.baseUrl || '').replace(/\/+$/, '')
}

function currentCommit() {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA
  try { return execSync('git rev-parse HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() } catch { return null }
}

const dir = (slug) => { const d = path.join(PUBLIC, slug); fs.mkdirSync(d, { recursive: true }); return d }

async function webp(src, dest, { width, height, quality = 74, trim = false }) {
  let img = sharp(src, { failOn: 'none' }).rotate()
  if (trim) img = img.trim({ threshold: 12 })
  const info = await img.resize({ width, height, withoutEnlargement: true, fit: 'inside' }).webp({ quality, alphaQuality: 100, effort: 5 }).toFile(dest)
  return { width: info.width, height: info.height }
}

async function processAssets(slug, a, warnings) {
  const out = { hero: {}, logo: null, certifications: [], cursor: {}, gallery: [], products: [] }
  const d = () => dir(slug)
  // Hero background — desktop (wide) + mobile (portrait). Mobile falls back to desktop.
  if (a.hero.desktop) {
    const m = await sharp(a.hero.desktop, { failOn: 'none' }).metadata()
    if (m.width < 1200) warnings.push({ field: 'hero.background.desktop', message: `The desktop hero image is only ${m.width}px wide — it will look soft. Aim for 1920×1080.` })
    const i = await webp(a.hero.desktop, path.join(d(), 'hero-desktop.webp'), { width: 1920, quality: 76 })
    out.hero.desktop = { src: `/${slug}/hero-desktop.webp`, ...i }
  }
  const mobileSrc = a.hero.mobile || a.hero.desktop
  if (mobileSrc) {
    const i = await webp(mobileSrc, path.join(d(), 'hero-mobile.webp'), { width: a.hero.mobile ? 900 : 1200, quality: 72 })
    out.hero.mobile = { src: `/${slug}/hero-mobile.webp`, ...i }
  }
  for (const [key, file] of [['video', 'hero.mp4'], ['videoMobile', 'hero-mobile.mp4']]) {
    const src = a.hero[key]
    if (!src) continue
    const mb = fs.statSync(src).size / 1e6
    if (mb > MAX_VIDEO_MB) { warnings.push({ field: `hero.background.${key}`, message: `The video is ${mb.toFixed(1)} MB — over ${MAX_VIDEO_MB} MB it loads too slowly on phones, so it was skipped. Export a shorter/smaller clip (720p, ~10 s, no audio).` }); continue }
    const ext = path.extname(src).toLowerCase()
    const name = file.replace('.mp4', ext)
    fs.copyFileSync(src, path.join(d(), name))
    out.hero[key] = { src: `/${slug}/${name}`, type: ext === '.webm' ? 'video/webm' : 'video/mp4' }
  }
  // Logo — a screenshot's background is keyed out so it blends in (scripts/lib/logo.mjs);
  // busy backgrounds are kept and shown as a badge.
  if (a.logo) {
    if (path.extname(a.logo).toLowerCase() === '.svg') { fs.copyFileSync(a.logo, path.join(d(), 'logo.svg')); out.logo = { src: `/${slug}/logo.svg`, width: 496, height: 111, mode: 'alpha', luma: 0.4 } }
    else {
      const i = await processLogo(a.logo, path.join(d(), 'logo.webp'))
      out.logo = { src: `/${slug}/logo.webp`, ...i }
      if (i.mode === 'badge') warnings.push({ field: 'logo', message: 'The logo sits on a busy background that could not be removed cleanly, so it is shown as a framed badge. A version on a plain background (or a transparent PNG) blends in better.' })
    }
  }
  for (const [n, c] of a.certifications.entries()) {
    const i = await webp(c.abs, path.join(d(), `cert-${n + 1}.webp`), { height: 200, quality: 88 })
    out.certifications.push({ src: `/${slug}/cert-${n + 1}.webp`, ...i })
  }
  out.services = []
  for (const [n, abs] of (a.services || []).entries()) {
    if (!abs) { out.services.push(null); continue }
    const i = await webp(abs, path.join(d(), `service-${n + 1}.webp`), { width: 1100, quality: 76 })
    out.services.push({ src: `/${slug}/service-${n + 1}.webp`, ...i })
  }
  out.products = []
  for (const [n, abs] of (a.products || []).entries()) {
    if (!abs) { out.products.push(null); continue }
    const i = await webp(abs, path.join(d(), `product-${n + 1}.webp`), { width: 1100, quality: 76 })
    out.products.push({ src: `/${slug}/product-${n + 1}.webp`, ...i })
  }
  for (const [n, g] of a.gallery.entries()) {
    const i = await webp(g.abs, path.join(d(), `photo-${n + 1}.webp`), { width: 1200, quality: 76 })
    out.gallery.push({ src: `/${slug}/photo-${n + 1}.webp`, alt: g.alt, ...i })
  }
  for (const k of ['light', 'dark']) if (a.cursor[k]) {
    await sharp(a.cursor[k]).resize({ width: 32, height: 32, fit: 'inside', withoutEnlargement: true }).png().toFile(path.join(d(), `cursor-${k}.png`))
    out.cursor[k] = `/${slug}/cursor-${k}.png`
  }
  return out
}

/**
 * A real Google Map for the footer. With GOOGLE_MAPS_EMBED_KEY (a browser key restricted to the mocks
 * domain, set in Vercel) it uses the official Maps Embed API; without one, Google's keyless embed.
 */
function mapSrc({ query, zoom }) {
  const q = encodeURIComponent(query)
  const key = (process.env.GOOGLE_MAPS_EMBED_KEY || '').trim()
  return key ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&q=${q}&zoom=${zoom}` : `https://maps.google.com/maps?q=${q}&z=${zoom}&output=embed`
}

/** Copy only the font files a mock uses; return its @font-face CSS. */
function fontFaces(fontSpecs, copied, preload = []) {
  const css = []
  const face = (family, file, weight, style) => `@font-face{font-family:"${family}";font-style:${style};font-display:swap;font-weight:${weight};src:url(/_fonts/${file}) format("woff2");}`
  for (const role of ['display', 'body', 'accent', 'mono']) {
    const f = fontSpecs[role]
    if (!f) continue
    const pkgDir = path.join(ROOT, 'node_modules', f.package, 'files')
    const style = f.italic ? 'italic' : 'normal'
    if (f.variable) {
      const file = `${f.id}-latin-wght-${style}.woff2`
      if (!copied.has(file)) { fs.copyFileSync(path.join(pkgDir, file), path.join(PUBLIC, '_fonts', file)); copied.add(file) }
      css.push(face(f.name, file, '100 900', style))
      if (role === 'display' || role === 'body') preload.push(`/_fonts/${file}`)
    } else {
      for (const w of f.weights) {
        const file = `${f.id}-latin-${w}-${style}.woff2`
        if (!copied.has(file)) { fs.copyFileSync(path.join(pkgDir, file), path.join(PUBLIC, '_fonts', file)); copied.add(file) }
        css.push(face(f.name, file, w, style))
        if ((role === 'display' && w === f.weight) || (role === 'body' && (w === 400 || w === 500))) preload.push(`/_fonts/${file}`)
      }
    }
  }
  return [...new Set(css)].join('')
}

async function main() {
  const { site, results, strays } = loadAll(ROOT)
  const baseUrl = resolveBaseUrl(site)

  fs.rmSync(PUBLIC, { recursive: true, force: true })
  fs.rmSync(DATA, { recursive: true, force: true })
  fs.mkdirSync(path.join(PUBLIC, '_fonts'), { recursive: true })
  fs.mkdirSync(DATA, { recursive: true })
  fs.cpSync(path.join(ROOT, 'static'), path.join(PUBLIC, '_static'), { recursive: true })

  const mocks = []
  const pointsUsed = new Map()
  const fontsCopied = new Set()

  for (const r of results) {
    if (!r.ok) continue
    const d = r.data
    try {
      let files = { hero: {}, logo: null, certifications: [], cursor: {}, gallery: [], services: [], products: [] }
      try { files = await processAssets(d.slug, d.siteAssets, r.warnings) }
      catch (e) { r.warnings.push({ field: '(images)', message: `An image couldn't be read (${e.message}) — fallbacks were used.` }) }
      let model = null
      if (d.model) {
        // The stage draws the baked dot figure (/_points/<id>.bin). GLBs never ship to visitors.
        const has = (f) => typeof f === 'string' && f && fs.existsSync(path.join(ROOT, 'assets-3d', f))
        if (has(d.model.points)) pointsUsed.set(d.model.id, d.model.points)
        const { file, ...rest } = d.model
        model = { ...rest, points: has(d.model.points) ? `/_points/${d.model.id}.bin` : null }
      }
      const { siteAssets, fontSpecs, site: s, ...core } = d
      const fontPreload = []
      const fontCss = fontFaces(fontSpecs, fontsCopied, fontPreload)
      const certs = (s.guarantee?.certifications || []).map((c, i) => ({ ...c, ...(files.certifications[i] || {}) })).filter((c) => c.src)
      mocks.push({
        ...core,
        model,
        site: {
          ...s,
          logo: files.logo ? { ...files.logo, alt: s.logoAlt } : null,
          hero: { ...s.hero, background: files.hero },
          guarantee: s.guarantee ? { ...s.guarantee, certifications: certs } : null,
          gallery: s.gallery && files.gallery.length ? { ...s.gallery, images: files.gallery } : null,
          services: s.services.map((sv, i) => ({ ...sv, image: files.services?.[i] || null })),
          shop: s.shop ? { ...s.shop, products: s.shop.products.map((p, i) => ({ ...p, image: files.products?.[i] || null })) } : null,
          map: s.map ? { ...s.map, src: mapSrc(s.map) } : null,
          sections: s.sections.filter((id) => id !== 'gallery' || files.gallery.length),
          cursor: files.cursor.light || files.cursor.dark ? files.cursor : null,
          fontCss,
          fontPreload: [...new Set(fontPreload)].slice(0, 3),
        },
      })
    } catch (e) {
      r.ok = false
      r.errors.push({ field: '(build)', message: `Unexpected problem while preparing this mock: ${e.message}` })
    }
  }

  if (pointsUsed.size) {
    fs.mkdirSync(path.join(PUBLIC, '_points'), { recursive: true })
    for (const [id, file] of pointsUsed) fs.copyFileSync(path.join(ROOT, 'assets-3d', file), path.join(PUBLIC, '_points', `${id}.bin`))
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
      preview: Boolean(r.preview),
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
