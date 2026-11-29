/**
 * Mock JSON validator — ZERO dependencies (runs in CI without npm install).
 *
 * validateMock() never throws. It returns:
 *   { file, slug, ok, errors[], warnings[], tips[], data }
 *   - errors   → this file is SKIPPED (no page). Everything else still builds.
 *   - warnings → page IS built, but something was ignored or fell back.
 *   - tips     → helpful hints (e.g. a stockpile model exists for this trade).
 * Every message is plain English and names the field, so Muse can fix it
 * without reading code.
 */
import fs from 'node:fs'
import path from 'node:path'
import { normalizeHex } from './theme.mjs'

export const KNOWN_FIELDS = [
  'slug', 'businessName', 'trade', 'town', 'headline', 'subHeadline', 'phone', 'email',
  'address', 'hours', 'services', 'whyUs', 'about', 'rating', 'reviewCount', 'reviews',
  'heroImage', 'model3d', 'model3dTrade', 'colors', 'ctaText', 'logoUrl', 'imageUrls',
  'lead', '_meta', '$schema', '_comment', '_comments',
]
const REQUIRED = ['slug', 'businessName', 'trade', 'town', 'headline', 'services']
const RESERVED_SLUGS = new Set(['404', '500', 'index', 'api', 'static', 'assets', 'favicon', 'robots', 'sitemap'])
const IMAGE_EXT = new Set(['.webp', '.jpg', '.jpeg', '.png', '.avif'])
const LOGO_EXT = new Set(['.webp', '.jpg', '.jpeg', '.png', '.avif', '.svg'])

// Taylor's Collision's real details. They may ONLY appear in taylors.json.
export const TAYLORS_FINGERPRINTS = [
  { label: "Taylor's phone number", re: /\(?\s*770\s*\)?[\s.-]*495[\s.-]*0050/ },
  { label: "Taylor's address", re: /2785\s+Buford/i },
  { label: "Taylor's email domain", re: /taylorscollision\.com/i },
  { label: "Taylor's business name", re: /taylor'?s\s+collision/i },
  { label: "Taylor's Supabase project", re: /supabase\.co/i },
]

export function slugify(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function levenshtein(a, b) {
  const m = a.length, n = b.length
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)])
  for (let j = 1; j <= n; j++) d[0][j] = j
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[m][n]
}
function closestField(key) {
  let best = null, bestD = Infinity
  for (const f of KNOWN_FIELDS) {
    if (f.startsWith('_') || f === '$schema') continue
    const dist = f.toLowerCase() === key.toLowerCase() ? 0 : levenshtein(f.toLowerCase(), key.toLowerCase())
    if (dist < bestD) { bestD = dist; best = f }
  }
  return bestD <= Math.max(2, Math.floor(key.length / 4)) ? best : null
}

const isBlank = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '')
const str = (v) => (typeof v === 'string' && v.trim() ? v.trim().replace(/\s+/g, ' ') : null)

/** "line 4, column 12" from a JSON.parse error, across Node versions. */
function jsonErrorWhere(raw, err) {
  const m = /position (\d+)/.exec(err.message)
  if (m) {
    const pos = Number(m[1])
    const before = raw.slice(0, pos)
    const line = before.split('\n').length
    const col = pos - before.lastIndexOf('\n')
    return `line ${line}, column ${col}`
  }
  const lc = /line (\d+) column (\d+)/.exec(err.message)
  return lc ? `line ${lc[1]}, column ${lc[2]}` : 'unknown position'
}

/**
 * Resolve a file path written in a JSON (heroImage / logoUrl / imageUrls) to
 * an absolute path inside the mock-factory folder. Accepts the forms Muse is
 * likely to write: "generated/x.webp", "mock-factory/generated/x.webp",
 * "./generated/x.webp", "/generated/x.webp".
 */
export function resolveLocalAsset(rootDir, value) {
  if (typeof value !== 'string' || !value.trim()) return { kind: 'empty' }
  const v = value.trim()
  if (/^(https?:)?\/\//i.test(v) || /^data:/i.test(v)) return { kind: 'url', value: v }
  let rel = v.replace(/\\/g, '/').replace(/^\.?\//, '').replace(/^mock-factory\//, '')
  const abs = path.resolve(rootDir, rel)
  if (!abs.startsWith(path.resolve(rootDir) + path.sep)) return { kind: 'outside', value: v }
  return { kind: 'file', rel, abs, exists: fs.existsSync(abs) && fs.statSync(abs).isFile() }
}

/** US-style phone → { display, tel } or a warning. */
function parsePhone(raw) {
  const s = str(raw)
  if (!s) return { value: null }
  const digits = s.replace(/\D/g, '')
  let national = null
  if (digits.length === 10) national = digits
  else if (digits.length === 11 && digits.startsWith('1')) national = digits.slice(1)
  if (!national) {
    return { value: digits.length >= 7 ? { display: s, tel: `+${digits}` } : null,
      warn: `"${s}" doesn't look like a 10-digit US phone number${digits.length >= 7 ? ' — shown as written; double-check it' : ' — it was hidden'}.` }
  }
  const display = `(${national.slice(0, 3)}) ${national.slice(3, 6)}-${national.slice(6)}`
  const fake = /^555(01\d\d)$/.test(national.slice(3)) || national.slice(3, 6) === '555'
  return { value: { display, tel: `+1${national}` }, warn: fake ? `"${s}" uses 555 — that's usually a fictional number. Use their real public business phone or null.` : null }
}

/**
 * @param {object} p
 * @param {string} p.file        file name, e.g. "tasties.json"
 * @param {string} p.raw         file contents
 * @param {string} p.rootDir     absolute path of mock-factory/
 * @param {object} p.index       parsed assets-3d/INDEX.json (array)
 * @param {object} p.tradeDefaults parsed config/trade-defaults.json
 * @param {object} p.site        parsed config/site.json
 */
export function validateMock({ file, raw, rootDir, index = [], tradeDefaults, site }) {
  const errors = [], warnings = [], tips = []
  const err = (field, message) => errors.push({ field, message })
  const warn = (field, message) => warnings.push({ field, message })
  const tip = (field, message) => tips.push({ field, message })
  const result = { file, slug: null, ok: false, errors, warnings, tips, data: null }

  // ---- Parse -------------------------------------------------------------
  let j
  const text = raw.replace(/^﻿/, '')
  try {
    j = JSON.parse(text)
  } catch (e) {
    const smart = /[“”‘’]/.test(text) ? ' The file contains curly “smart quotes” — JSON needs straight quotes (").' : ''
    err('(file)', `This isn't valid JSON (problem near ${jsonErrorWhere(text, e)}).${smart} Usual causes: a missing comma between fields, a comma after the last item, or an unquoted value.`)
    return result
  }
  if (!j || typeof j !== 'object' || Array.isArray(j)) {
    err('(file)', 'The file must contain one JSON object — { ... } — describing one business.')
    return result
  }

  // ---- Unknown / misspelled fields ----------------------------------------
  for (const key of Object.keys(j)) {
    if (KNOWN_FIELDS.includes(key)) continue
    const guess = closestField(key)
    warn(key, guess
      ? `Unknown field "${key}" — did you mean "${guess}"? It was ignored.`
      : `Unknown field "${key}" — it was ignored.`)
  }

  // ---- Leftover template placeholders --------------------------------------
  const leftovers = []
  const walk = (v, where) => {
    if (typeof v === 'string' && /^REPLACE\b/i.test(v.trim())) leftovers.push(where)
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i + 1}]`))
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, where ? `${where}.${k}` : k)
  }
  for (const [k, v] of Object.entries(j)) if (!['_comments', '_comment', '_meta', 'lead'].includes(k)) walk(v, k)
  if (leftovers.length) err('(template)', `Still has template placeholder text in: ${leftovers.join(', ')}. Replace each REPLACE value with the business's real details (or null).`)

  // ---- Required fields ----------------------------------------------------
  for (const f of REQUIRED) {
    if (f === 'services') continue
    if (isBlank(j[f])) err(f, `"${f}" is required and is missing or empty.`)
    else if (typeof j[f] !== 'string') err(f, `"${f}" must be text in quotes, e.g. "${f}": "…".`)
  }

  // ---- slug ---------------------------------------------------------------
  const base = path.basename(file, '.json')
  if (typeof j.slug === 'string' && j.slug.trim()) {
    const slug = j.slug.trim()
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      err('slug', `"${slug}" isn't a valid slug. Use lowercase letters, numbers and single hyphens only — try "${slugify(slug) || slugify(j.businessName) || 'business-name'}".`)
    } else if (RESERVED_SLUGS.has(slug)) {
      err('slug', `"${slug}" is reserved by the site. Pick another, e.g. "${slug}-${slugify(j.town).split('-')[0] || 'mock'}".`)
    } else {
      result.slug = slug
      if (slug !== base) warn('slug', `The file is named "${base}.json" but its slug is "${slug}". The link uses the slug (/${slug}/). Rename the file to "${slug}.json" to keep them matched.`)
    }
  }

  // ---- services -----------------------------------------------------------
  let services = []
  if (j.services === undefined || j.services === null) {
    err('services', '"services" is required: a list of at least 3 items like { "name": "…", "blurb": "…" }.')
  } else if (!Array.isArray(j.services)) {
    err('services', '"services" must be a list in square brackets: [ { "name": "…", "blurb": "…" }, … ].')
  } else {
    j.services.forEach((s, i) => {
      const n = i + 1
      if (typeof s === 'string' && s.trim()) {
        warn('services', `Service #${n} ("${s.trim()}") is plain text — it was used as the name with no description. Write it as { "name": "…", "blurb": "…" }.`)
        services.push({ name: s.trim(), blurb: null })
        return
      }
      if (!s || typeof s !== 'object') { warn('services', `Service #${n} is empty or not an object — skipped.`); return }
      const name = str(s.name)
      const blurb = str(s.blurb ?? s.description)
      if (!name) { warn('services', `Service #${n} has no "name" — skipped.`); return }
      if (!blurb) warn('services', `Service "${name}" has no "blurb" — shown without a description.`)
      services.push({ name, blurb })
    })
    if (services.length < 3) {
      err('services', `"services" needs at least 3 usable services — found ${services.length}. Use the business's real services from their public pages; never invent them.`)
    } else if (services.length > 6) {
      warn('services', `${services.length} services given; the grid shows the first 6.`)
      services = services.slice(0, 6)
    }
  }

  // ---- rating / reviewCount / reviews (real numbers only) ----------------
  let rating = null
  if (!isBlank(j.rating)) {
    let r = j.rating
    if (typeof r === 'string' && /^\s*\d+(\.\d+)?\s*$/.test(r)) { r = Number(r); warn('rating', `rating was text ("${j.rating}") — read it as the number ${r}. Write it without quotes.`) }
    if (typeof r !== 'number' || !Number.isFinite(r) || r < 0 || r > 5) err('rating', `rating must be the real Google rating as a number from 0 to 5 (e.g. 4.8), or null to hide it. Got ${JSON.stringify(j.rating)}.`)
    else rating = Math.round(r * 10) / 10
  }
  let reviewCount = null
  if (!isBlank(j.reviewCount)) {
    let c = j.reviewCount
    if (typeof c === 'string' && /^\s*\d[\d,]*\+?\s*$/.test(c)) { c = Number(c.replace(/[,+\s]/g, '')); warn('reviewCount', `reviewCount was text ("${j.reviewCount}") — read it as ${c}. Write a plain number, e.g. 155.`) }
    if (!Number.isInteger(c) || c < 0) err('reviewCount', `reviewCount must be the real review count as a whole number (e.g. 155), or null to hide it. Got ${JSON.stringify(j.reviewCount)}.`)
    else reviewCount = c
  }
  if (reviewCount !== null && isBlank(j.rating)) warn('reviewCount', 'reviewCount is set but rating is null — the trust line needs a rating, so both are hidden.')
  let reviews = []
  if (!isBlank(j.reviews)) {
    if (!Array.isArray(j.reviews)) err('reviews', '"reviews" must be a list of real review texts, e.g. ["Great service…"], or [] for none.')
    else {
      j.reviews.forEach((r, i) => {
        if (typeof r === 'string' && r.trim()) reviews.push({ text: r.trim(), author: null })
        else if (r && typeof r === 'object' && str(r.text)) reviews.push({ text: str(r.text), author: str(r.author) })
        else warn('reviews', `Review #${i + 1} is empty — skipped.`)
      })
      if (reviews.length > 6) { warn('reviews', `${reviews.length} reviews given; the page shows the first 6.`); reviews = reviews.slice(0, 6) }
    }
  }

  // ---- Simple optional text fields ---------------------------------------
  for (const f of ['subHeadline', 'address', 'hours', 'about', 'ctaText', 'email', 'model3d', 'model3dTrade']) {
    if (!isBlank(j[f]) && typeof j[f] !== 'string') warn(f, `"${f}" should be text or null — it was ignored.`)
  }
  const headline = str(j.headline)
  if (headline && headline.length > 70) warn('headline', `The headline is ${headline.length} characters; over ~60 it wraps to many lines on phones. Shorter reads stronger.`)

  const phone = parsePhone(j.phone)
  if (phone.warn) warn('phone', phone.warn)

  let email = str(j.email)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { warn('email', `"${email}" doesn't look like an email address — it was hidden.`); email = null }

  // ---- whyUs ---------------------------------------------------------------
  let whyUs = { items: site?.defaultWhyUs ?? [], isDefault: true }
  if (!isBlank(j.whyUs)) {
    if (!Array.isArray(j.whyUs)) warn('whyUs', '"whyUs" should be a list of 3 short points — the default points were used.')
    else {
      const items = j.whyUs.map(str).filter(Boolean)
      if (items.length === 0) warn('whyUs', '"whyUs" is empty — the default points were used.')
      else {
        if (items.length !== 3) warn('whyUs', `"whyUs" works best with exactly 3 points (found ${items.length}).`)
        whyUs = { items: items.slice(0, 4), isDefault: false }
      }
    }
  }

  // ---- colors ----------------------------------------------------------------
  const defaults = site?.defaultColors ?? { primary: '#001344', accent: '#B9832D' }
  let colors = { primary: defaults.primary, accent: defaults.accent, isDefault: true }
  if (!isBlank(j.colors)) {
    if (typeof j.colors !== 'object' || Array.isArray(j.colors)) warn('colors', '"colors" should look like { "primary": "#001344", "accent": "#B9832D" } — Boro defaults used.')
    else {
      for (const k of ['primary', 'accent']) {
        if (isBlank(j.colors[k])) continue
        const hex = normalizeHex(j.colors[k])
        if (!hex) warn(`colors.${k}`, `"${j.colors[k]}" isn't a hex colour like "#1A2B3C" — the Boro default was used for ${k}.`)
        else { colors[k] = hex; colors.isDefault = false }
      }
      for (const k of Object.keys(j.colors)) if (!['primary', 'accent'].includes(k)) warn(`colors.${k}`, `Only "primary" and "accent" are used — "${k}" was ignored.`)
    }
  }

  // ---- Trade defaults (CTA etc.) ------------------------------------------
  const trade = str(j.trade) || ''
  const td = matchTrade(trade, tradeDefaults)
  const ctaText = str(j.ctaText) || td.ctaText
  if (td.category === 'default' && trade) tip('trade', `No entry in config/trade-defaults.json matches "${trade}", so the generic CTA "${td.ctaText}" is used. Add a matching keyword there to give this trade its own default.`)

  // ---- heroImage ---------------------------------------------------------
  let heroImage = null
  const genDir = path.join(rootDir, 'generated')
  const autoHero = result.slug && fs.existsSync(genDir)
    ? fs.readdirSync(genDir).find((f) => f.startsWith(`${result.slug}-hero.`) && IMAGE_EXT.has(path.extname(f).toLowerCase()))
    : null
  if (!isBlank(j.heroImage)) {
    const r = resolveLocalAsset(rootDir, j.heroImage)
    if (r.kind === 'url') warn('heroImage', `heroImage must be a file saved in generated/ (e.g. "generated/${result.slug || 'slug'}-hero.webp"), not a web link — the theme-colour hero was used.`)
    else if (r.kind === 'outside') warn('heroImage', `heroImage "${j.heroImage}" points outside the mock-factory folder — ignored.`)
    else if (r.kind === 'file' && !IMAGE_EXT.has(path.extname(r.rel).toLowerCase())) warn('heroImage', `heroImage must be a .webp, .jpg, .png or .avif image — got "${path.extname(r.rel)}". The theme-colour hero was used.`)
    else if (r.kind === 'file' && !r.exists) warn('heroImage', `No image found at "${r.rel}" — the theme-colour hero was used. Save the generated image there (or set heroImage to null).`)
    else if (r.kind === 'file') heroImage = r
  } else if (autoHero) {
    tip('heroImage', `Found generated/${autoHero}, but heroImage is null so it isn't used. To use it, set "heroImage": "generated/${autoHero}".`)
  }

  // ---- logoUrl / imageUrls (local files only) ------------------------------
  let logo = null
  if (!isBlank(j.logoUrl)) {
    const r = resolveLocalAsset(rootDir, j.logoUrl)
    if (r.kind === 'url') warn('logoUrl', 'logoUrl must be a file saved in generated/ (e.g. "generated/<slug>-logo.png"), not a web link — the text wordmark was used.')
    else if (r.kind !== 'file' || !r.exists) warn('logoUrl', `No logo file found at "${j.logoUrl}" — the text wordmark was used.`)
    else if (!LOGO_EXT.has(path.extname(r.rel).toLowerCase())) warn('logoUrl', 'logoUrl must be .png, .webp, .jpg or .svg — the text wordmark was used.')
    else logo = r
  }
  const images = []
  if (!isBlank(j.imageUrls)) {
    if (!Array.isArray(j.imageUrls)) warn('imageUrls', '"imageUrls" should be a list of image files in generated/ — ignored.')
    else j.imageUrls.forEach((u, i) => {
      const r = resolveLocalAsset(rootDir, u)
      if (r.kind === 'url') warn('imageUrls', `Image #${i + 1} is a web link — save business photos into generated/ and list those paths instead. Skipped.`)
      else if (r.kind !== 'file' || !r.exists) warn('imageUrls', `Image #${i + 1} ("${u}") wasn't found — skipped.`)
      else if (!IMAGE_EXT.has(path.extname(r.rel).toLowerCase())) warn('imageUrls', `Image #${i + 1} must be .webp, .jpg, .png or .avif — skipped.`)
      else images.push(r)
    })
    if (images.length > 6) { warn('imageUrls', `${images.length} images; the gallery shows the first 6.`); images.length = 6 }
  }

  // ---- model3d (stockpile) ---------------------------------------------------
  let model = null
  const modelId = str(j.model3d)
  if (modelId) {
    const entry = index.find((m) => m.id === modelId)
    if (!entry) {
      warn('model3d', `"${modelId}" isn't in the 3D stockpile (assets-3d/INDEX.json). Known ids: ${index.map((m) => m.id).join(', ') || 'none yet'}. The hero shows without a 3D model.`)
    } else if (!fs.existsSync(path.join(rootDir, 'assets-3d', entry.file))) {
      warn('model3d', `"${modelId}" is in the stockpile index but its file (${entry.file}) hasn't been downloaded yet — run the "Mock factory — ops" workflow with task stockpile-fetch (or npm run stockpile:fetch). The hero shows without a 3D model until then.`)
    } else {
      model = entry
    }
  } else if (trade) {
    const fits = suggestModels(trade, index).filter((m) => fs.existsSync(path.join(rootDir, 'assets-3d', m.file)))
    if (fits.length) tip('model3d', `model3d is null. Stockpile models that may fit "${trade}": ${fits.map((m) => `${m.id} (${m.title})`).join('; ')}. Only use one if it reads instantly as their trade.`)
  }

  // ---- Taylor's data must never leak into another mock --------------------
  if (result.slug && result.slug !== 'taylors') {
    const scan = JSON.stringify({ ...j, lead: undefined, _meta: undefined })
    for (const fp of TAYLORS_FINGERPRINTS) {
      if (fp.re.test(scan)) err('(content)', `This mock contains ${fp.label}. Taylor's Collision details may only appear in taylors.json — remove it.`)
    }
  }

  // Send gate: "_meta.doNotSend": "reason" means Muse must never send this mock.
  const dns = j._meta && typeof j._meta === 'object' ? j._meta.doNotSend : null
  result.doNotSend = typeof dns === 'string' && dns.trim() ? dns.trim() : null

  result.ok = errors.length === 0
  if (!result.ok) return result

  result.data = {
    slug: result.slug,
    businessName: str(j.businessName),
    trade,
    town: str(j.town),
    headline,
    subHeadline: str(j.subHeadline),
    phone: phone.value,
    email,
    address: str(j.address),
    hours: str(j.hours),
    services,
    whyUs,
    about: str(j.about),
    rating,
    reviewCount: rating === null ? null : reviewCount,
    reviews,
    colors,
    cta: { text: ctaText, target: td.ctaTarget || 'quote', isDefault: !str(j.ctaText) },
    tradeCategory: td.category,
    servicesTitle: td.servicesTitle,
    formTitle: str(j.ctaText) && td.ctaTarget === 'quote' ? str(j.ctaText) : td.formTitle,
    heroImageSource: heroImage ? heroImage.abs : null,
    heroImageRel: heroImage ? heroImage.rel : null,
    logoSource: logo ? logo.abs : null,
    imageSources: images.map((r) => r.abs),
    model: model ? {
      id: model.id, file: model.file, title: model.title, author: model.author,
      licence: model.licence, attributionRequired: model.attributionRequired !== false,
      attributionText: model.attributionText, sketchfabUrl: model.sketchfabUrl,
      view: model.view || null,
    } : null,
  }
  return result
}

/** First trade-defaults entry whose keywords appear in the trade text. */
export function matchTrade(trade, tradeDefaults) {
  const t = ` ${String(trade || '').toLowerCase()} `
  for (const entry of tradeDefaults?.trades ?? []) {
    for (const kw of entry.match ?? []) {
      if (keywordMatches(t, kw)) return entry
    }
  }
  return tradeDefaults?.default ?? { category: 'default', ctaText: 'Contact us', ctaTarget: 'quote', servicesTitle: 'What we do', formTitle: 'Get in touch' }
}

/** Whole-word match; a trailing * makes it a prefix match ("auto*" → automotive). */
function keywordMatches(paddedText, kw) {
  const k = String(kw).toLowerCase().trim()
  if (!k) return false
  const prefix = k.endsWith('*')
  const core = k.replace(/\*$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`(^|[^a-z0-9])${core}${prefix ? '' : '(s|es)?(?=[^a-z0-9]|$)'}`)
  return re.test(paddedText)
}

export function suggestModels(trade, index) {
  const t = ` ${String(trade || '').toLowerCase()} `
  return index.filter((m) => (m.matchKeywords ?? []).some((kw) => keywordMatches(t, kw)))
}

/** Load configs + stockpile index + every mock JSON, validate all. */
export function loadAll(rootDir, { only = null } = {}) {
  const readJson = (rel, fallback) => {
    const p = path.join(rootDir, rel)
    if (!fs.existsSync(p)) return fallback
    return JSON.parse(fs.readFileSync(p, 'utf8'))
  }
  const site = readJson('config/site.json', {})
  const tradeDefaults = readJson('config/trade-defaults.json', { trades: [] })
  const indexFile = readJson('assets-3d/INDEX.json', { models: [] })
  const index = Array.isArray(indexFile) ? indexFile : indexFile.models ?? []

  const mocksDir = path.join(rootDir, 'mocks')
  const files = fs.readdirSync(mocksDir)
    .filter((f) => f.toLowerCase().endsWith('.json') && !f.startsWith('_') && !f.startsWith('.'))
    .sort()

  const results = []
  const seen = new Map()
  for (const f of files) {
    const raw = fs.readFileSync(path.join(mocksDir, f), 'utf8')
    const r = validateMock({ file: f, raw, rootDir, index, tradeDefaults, site })
    if (r.slug && seen.has(r.slug)) {
      r.errors.push({ field: 'slug', message: `The slug "${r.slug}" is already used by ${seen.get(r.slug)}. Each business needs its own slug.` })
      r.ok = false
      r.data = null
    } else if (r.slug) seen.set(r.slug, f)
    results.push(r)
  }
  // Non-JSON files dropped in mocks/ by mistake.
  const strays = fs.readdirSync(mocksDir).filter((f) => !f.toLowerCase().endsWith('.json') && !f.startsWith('.') && f !== 'README.md')
  const focus = only ? results.filter((r) => r.file === path.basename(only)) : results
  return { site, tradeDefaults, index, results, focus, strays }
}

/** Human-readable report. Returns { text, counts }. */
export function formatReport(results, { color = false } = {}) {
  const c = (code, s) => (color ? `\x1b[${code}m${s}\x1b[0m` : s)
  const lines = []
  let ok = 0, bad = 0, warnCount = 0
  for (const r of results) {
    if (r.ok) ok++; else bad++
    warnCount += r.warnings.length
    const head = r.ok
      ? `${c('32', '✔')} ${r.file}${r.warnings.length ? c('33', `  (${r.warnings.length} warning${r.warnings.length > 1 ? 's' : ''})`) : ''}`
      : `${c('31', '✘')} ${r.file}  ${c('31', '— NOT BUILT, fix the problems below')}`
    lines.push(head)
    for (const e of r.errors) lines.push(`    ${c('31', 'ERROR')}   ${e.field}: ${e.message}`)
    for (const w of r.warnings) lines.push(`    ${c('33', 'warning')} ${w.field}: ${w.message}`)
    for (const t of r.tips) lines.push(`    ${c('36', 'tip')}     ${t.field}: ${t.message}`)
  }
  return { text: lines.join('\n'), counts: { ok, bad, warnings: warnCount, total: results.length } }
}
