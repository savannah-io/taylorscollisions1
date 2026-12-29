/**
 * Turns one mock JSON into the complete "site" object the Taylor's-Collision
 * template renders. Zero dependencies.
 *
 * Every block is OPTIONAL. Missing blocks get honest defaults built from the
 * core fields (name, trade, town, services…) — never invented claims. Blocks
 * that are claims by nature (hero stats, guarantee badges, the "how it works"
 * section, reviews) only appear when the JSON provides them.
 */
import path from 'node:path'
import { resolveLocalAsset } from './validate-assets.mjs'
import { resolveSiteTheme, normalizeHex } from './theme.mjs'

export const SECTION_IDS = ['hero', 'ctaBand', 'process', 'booking', 'guarantee', 'services', 'shop', 'gallery', 'reviews']
export const ICON_NAMES = [
  'wrench-screwdriver', 'wrench', 'paint-brush', 'scale', 'clipboard-check', 'sparkles', 'truck', 'bolt', 'cog',
  'currency', 'check-badge', 'swatch', 'heart', 'star', 'scissors', 'face-smile', 'fire', 'cake', 'shopping-bag',
  'user-group', 'home', 'shield-check', 'building', 'calendar', 'trophy', 'gift', 'tag', 'map-pin', 'phone',
  'key', 'clock', 'camera', 'chat', 'sun', 'beaker', 'musical-note', 'globe', 'rocket', 'hand-thumb-up',
]
const SOCIAL_NETWORKS = ['instagram', 'facebook', 'tiktok', 'youtube', 'x', 'linkedin', 'google', 'yelp']
const IMG_EXT = new Set(['.webp', '.jpg', '.jpeg', '.png', '.avif'])
const LOGO_EXT = new Set([...IMG_EXT, '.svg'])
const VIDEO_EXT = new Set(['.mp4', '.webm'])

// Known keys per block → typo detection ("did you mean …?").
const BLOCK_KEYS = {
  hero: ['eyebrow', 'headline', 'tagline', 'subheadline', 'primaryCta', 'secondaryCta', 'stats', 'scrollCue', 'background', 'stackOnPhones'],
  'hero.background': ['desktop', 'mobile', 'video', 'videoMobile'],
  ctaBand: ['kicker', 'title', 'callLabel', 'bookLabel'],
  process: ['eyebrow', 'title', 'text', 'steps', 'numbersTitle', 'numbers', 'promisesTitle', 'promises'],
  booking: ['eyebrow', 'title', 'text', 'cardTitle', 'cardSubtitle', 'closedDays', 'closedNote', 'slots', 'extraField', 'notesField', 'submitLabel', 'footnote'],
  guarantee: ['eyebrow', 'badges', 'certifications'],
  servicesSection: ['eyebrow', 'title', 'text', 'featuredLabel', 'button'],
  shop: ['eyebrow', 'title', 'text', 'note', 'featuredTitle', 'lookTitle', 'instagram', 'instagramHandle', 'products', 'sizeGuide', 'shipping', 'newsletter', 'currency', 'shippingRates', 'pickup', 'unpriced', 'labels'],
  gallery: ['eyebrow', 'title', 'text', 'images'],
  reviewsSection: ['badge', 'title', 'text', 'button'],
  footer: ['kicker', 'title', 'button', 'about', 'extraLink'],
  announcement: ['hours', 'mobilePill', 'showAddress'],
  effects: ['particles', 'waves', 'aurora', 'smoothScroll', 'grain', 'actionBar', 'cursorHalo', 'cursorSparks', 'ambientField', 'cursor'],
  logo: ['src', 'alt', 'style', 'withName'],
  fonts: ['display', 'body', 'accent'],
  style: ['grounds', 'buttons', 'corners', 'align', 'eyebrow', 'paper'],
}

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v)
const txt = (v) => (typeof v === 'string' && v.trim() ? v.trim().replace(/\s+/g, ' ') : null)
/** Button / link label: the template draws its own arrow, so trailing arrows in the JSON are dropped. */
const lbl = (v) => { const t = txt(v); return t ? t.replace(/\s*[→↓↗↘›»>]+\s*$/u, '').trim() || t : null }
const lines2 = (v, fallback) => {
  if (Array.isArray(v)) { const a = v.map(txt).filter(Boolean); if (a.length) return [a[0], a.slice(1).join(' ') || null] }
  if (txt(v)) return [txt(v), null]
  return fallback
}

function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}
function checkKeys(obj, block, warn) {
  if (!isObj(obj)) return
  const known = BLOCK_KEYS[block] || []
  for (const k of Object.keys(obj)) {
    if (known.includes(k) || k.startsWith('_')) continue
    const guess = known.find((x) => x.toLowerCase() === k.toLowerCase()) || known.find((x) => lev(x.toLowerCase(), k.toLowerCase()) <= 2)
    warn(`${block}.${k}`, guess ? `Unknown field "${block}.${k}" — did you mean "${block}.${guess}"? It was ignored.` : `Unknown field "${block}.${k}" — it was ignored.`)
  }
}

/** Split a headline into Taylor's 3-line lockup (line 3 gets the accent colour). */
export function headlineLines(input) {
  if (Array.isArray(input)) return input.map(txt).filter(Boolean).slice(0, 3)
  const t = txt(input)
  if (!t) return []
  const words = t.split(' ')
  if (words.length <= 3) return words
  // Balance into 3 lines by characters, keeping word order.
  const total = t.length
  const out = [[], [], []]
  let i = 0
  for (const w of words) {
    const used = out.slice(0, i + 1).flat().join(' ').length
    if (i < 2 && used + w.length / 2 > ((i + 1) * total) / 3 && out[i].length) i++
    out[i].push(w)
  }
  return out.map((l) => l.join(' ')).filter(Boolean)
}

function resolveTarget(target, phone) {
  const t = txt(target)
  if (!t) return null
  if (/^https:\/\//i.test(t)) return t
  if (t === 'call') return phone ? `tel:${phone.tel}` : '#schedule'
  const id = t.replace(/^#/, '')
  return ['top', 'schedule', 'services', 'shop', 'reviews', 'contact', 'process', 'guarantee', 'gallery'].includes(id) ? `#${id}` : '#schedule'
}
// Rule for Muse: null (or missing) = use the default · false = hide it.
function cta(v, defLabel, defTarget, phone) {
  if (v === false) return null
  if (typeof v === 'string') return { label: v, href: resolveTarget(defTarget, phone) }
  if (isObj(v)) return { label: lbl(v.label) || defLabel, href: resolveTarget(v.target || v.href || defTarget, phone) }
  return defLabel ? { label: defLabel, href: resolveTarget(defTarget, phone) } : null
}

/**
 * @returns site object (paths to source files are under `assets` for prepare.mjs)
 */
export function buildSite(j, core, ctx) {
  const { rootDir, td, themesDoc, fontsDoc, vibesDoc = { vibes: {} }, introsDoc = { presets: {} }, warn, tip } = ctx
  for (const b of Object.keys(BLOCK_KEYS)) if (b.includes('.') === false) checkKeys(j[b], b, warn)
  if (isObj(j.hero)) checkKeys(j.hero.background, 'hero.background', warn)
  const assets = { hero: {}, logo: null, certifications: [], cursor: {}, gallery: [], services: [], products: [] }

  const asset = (field, value, exts, { required = false } = {}) => {
    if (value === undefined || value === null || value === '') return null
    const r = resolveLocalAsset(rootDir, value)
    if (r.kind === 'url') { warn(field, `${field} must be a file saved in generated/ (upload it there), not a web link — ignored.`); return null }
    if (r.kind !== 'file') { warn(field, `${field} "${value}" isn't a usable file path — ignored.`); return null }
    if (!exts.has(path.extname(r.rel).toLowerCase())) { warn(field, `${field} must be one of ${[...exts].join(', ')} — got "${path.extname(r.rel)}". Ignored.`); return null }
    if (!r.exists) { warn(field, `No file at "${r.rel}" — ${required ? 'it was skipped' : 'the fallback was used'}. Upload it to exactly that path, or set ${field} to null.`); return null }
    return r.abs
  }

  // ---- vibe (one word sets the look) ------------------------------------------
  const VIBES = vibesDoc.vibes || {}
  const findVibe = (w) => {
    if (typeof w !== 'string' || !w.trim()) return null
    const k = w.toLowerCase().trim().replace(/[\s_]+/g, '-')
    if (VIBES[k]) return k
    for (const [name, v] of Object.entries(VIBES)) if ((v.words || []).includes(k)) return name
    return null
  }
  let vibeName = null
  if (j.vibe != null) {
    vibeName = findVibe(j.vibe)
    if (!vibeName) warn('vibe', `"${j.vibe}" isn't a vibe. Use one of: ${Object.keys(VIBES).join(', ')} (everyday words work too: girly, luxury, rugged, professional, cozy, urban, techy). The trade's default was used.`)
  }
  const explicitVibe = Boolean(vibeName)
  vibeName = vibeName || findVibe(td.vibe) || vibesDoc.default || Object.keys(VIBES)[0]
  const vibe = VIBES[vibeName] || {}

  // ---- theme (one setting) ------------------------------------------------
  let themeSpec = j.theme ?? undefined // null = default, same as missing
  if (themeSpec === undefined && isObj(j.colors)) {
    // Legacy "colors": brighter one becomes primary, darker one the dark.
    const a = normalizeHex(j.colors.accent), p = normalizeHex(j.colors.primary)
    const lum = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 }
    if (a && p) themeSpec = lum(a) >= lum(p) ? { primary: a, dark: p } : { primary: p, dark: a }
    else if (a || p) {
      // One legacy colour: dark ones become the background, bright ones the primary.
      const one = a || p
      themeSpec = lum(one) < 90 ? { preset: td.themePreset, dark: one } : { preset: td.themePreset, primary: one }
    }
  }
  if (themeSpec === undefined) themeSpec = explicitVibe && vibe.theme ? vibe.theme : td.themePreset || vibe.theme
  const theme = resolveSiteTheme(themeSpec, themesDoc)
  for (const w of theme.warnings) warn('theme', w)

  // ---- fonts ----------------------------------------------------------------
  const fspec = isObj(j.fonts) ? j.fonts : {}
  const vf = vibe.fonts || {}
  const pickFont = (role) => {
    const name = txt(fspec[role]) || vf[role] || fontsDoc.defaults[role]
    if (fontsDoc[role][name]) return { name, ...fontsDoc[role][name] }
    warn(`fonts.${role}`, `"${fspec[role]}" isn't an available ${role} font. Options: ${Object.keys(fontsDoc[role]).join(', ')}. ${fontsDoc.defaults[role]} was used.`)
    return { name: fontsDoc.defaults[role], ...fontsDoc[role][fontsDoc.defaults[role]] }
  }
  const fonts = { display: pickFont('display'), body: pickFont('body'), accent: null, mono: { name: fontsDoc.defaults.mono, ...fontsDoc.mono[fontsDoc.defaults.mono] } }
  if (fspec.accent !== false && !(fspec.accent == null && vf.accent === false)) {
    const name = txt(fspec.accent) || vf.accent || fontsDoc.defaults.accent
    if (fontsDoc.accent[name]) fonts.accent = { name, ...fontsDoc.accent[name] }
    else {
      warn('fonts.accent', `"${fspec.accent}" isn't an available accent font. Options: ${Object.keys(fontsDoc.accent).join(', ')} (or false for none). ${fontsDoc.defaults.accent} was used.`)
      fonts.accent = { name: fontsDoc.defaults.accent, ...fontsDoc.accent[fontsDoc.defaults.accent] }
    }
  }

  // ---- logo -------------------------------------------------------------------
  const logoSpec = isObj(j.logo) ? j.logo : { src: j.logo ?? j.logoUrl }
  assets.logo = asset('logo', logoSpec.src, LOGO_EXT)
  const logoAlt = txt(logoSpec.alt) || core.businessName
  const LOGO_STYLES = ['auto', 'original', 'mono', 'badge']
  let logoStyle = 'auto'
  if (logoSpec.style != null) {
    if (LOGO_STYLES.includes(logoSpec.style)) logoStyle = logoSpec.style
    else warn('logo.style', `"${logoSpec.style}" isn't a logo style. Use one of: ${LOGO_STYLES.join(', ')} (auto = picked for you).`)
  }
  let logoWithName = false
  if (logoSpec.withName != null) {
    if (typeof logoSpec.withName === 'boolean') logoWithName = logoSpec.withName
    else warn('logo.withName', `"${logoSpec.withName}" isn't true/false — the name-beside-logo flag was ignored.`)
  }

  // ---- contact ------------------------------------------------------------------
  const phone = core.phone
  const address = core.address
  let addressLines = null
  if (address) { const i = address.indexOf(','); addressLines = i > 0 ? [address.slice(0, i).trim(), address.slice(i + 1).trim()] : [address] }
  let hoursRows = []
  if (Array.isArray(j.hours)) hoursRows = j.hours.filter(isObj).map((r) => ({ days: txt(r.days), time: txt(r.time), closed: Boolean(r.closed) || /closed/i.test(r.time || '') })).filter((r) => r.days && r.time)
  else if (core.hours) hoursRows = [{ days: null, time: core.hours, closed: false }]
  const hoursShort = txt(j.announcement?.hours) || (typeof j.hours === 'string' ? txt(j.hours) : hoursRows[0] ? `${hoursRows[0].days} · ${hoursRows[0].time}` : null)

  const social = []
  if (isObj(j.social)) for (const [k, v] of Object.entries(j.social)) {
    if (!SOCIAL_NETWORKS.includes(k)) { warn(`social.${k}`, `"${k}" isn't supported (use ${SOCIAL_NETWORKS.join(', ')}) — ignored.`); continue }
    if (typeof v === 'string' && /^https:\/\//.test(v.trim())) social.push({ network: k, href: v.trim() })
    else if (v) warn(`social.${k}`, `social.${k} must be a full https:// link to their real profile — ignored.`)
  }

  // ---- nav ---------------------------------------------------------------------
  const hasReviews = core.reviews.length > 0
  let nav = Array.isArray(j.nav) ? j.nav.filter(isObj).map((n) => ({ label: lbl(n.label), href: resolveTarget(n.target || n.href, phone) })).filter((n) => n.label && n.href) : null
  if (!nav || !nav.length) nav = [
    { label: 'Home', href: '#top' }, { label: 'Services', href: '#services' },
    ...(hasReviews ? [{ label: 'Reviews', href: '#reviews' }] : []), { label: 'Contact', href: '#contact' },
  ]
  const ctaTarget = { quote: 'schedule', visit: 'contact' }[core.cta.target] || core.cta.target || td.ctaTarget || 'schedule'
  const primaryLabel = lbl(j.ctaText) || td.ctaText
  const navCta = cta(j.navCta, primaryLabel, ctaTarget, phone)

  // ---- hero ---------------------------------------------------------------------
  const h = isObj(j.hero) ? j.hero : {}
  const headline = headlineLines(h.headline ?? core.headline)
  if (!headline.length) warn('hero.headline', 'No headline — the hero needs one (hero.headline as 1–3 lines, or "headline").')
  const bg = isObj(h.background) ? h.background : {}
  assets.hero.desktop = asset('hero.background.desktop', bg.desktop ?? j.heroImage, IMG_EXT)
  assets.hero.mobile = asset('hero.background.mobile', bg.mobile, IMG_EXT)
  assets.hero.video = asset('hero.background.video', bg.video, VIDEO_EXT)
  assets.hero.videoMobile = asset('hero.background.videoMobile', bg.videoMobile, VIDEO_EXT)
  const stats = Array.isArray(h.stats) && h.stats.length ? h.stats.filter(isObj).map((s) => ({ value: txt(s.value), label: txt(s.label) })).filter((s) => s.value && s.label).slice(0, 4)
    : core.rating !== null ? [{ value: `${core.rating.toFixed(1)}★`, label: 'Google' }, ...(core.reviewCount !== null ? [{ value: `${core.reviewCount}+`, label: 'Reviews' }] : [])] : []
  const hero = {
    eyebrow: txt(h.eyebrow) || `${core.town} · ${core.trade}`,
    headline,
    tagline: txt(h.tagline),
    subheadline: txt(h.subheadline) || core.subHeadline,
    primaryCta: cta(h.primaryCta, primaryLabel, ctaTarget, phone),
    secondaryCta: cta(h.secondaryCta, phone ? 'Call Now' : 'Contact Us', phone ? 'call' : 'contact', phone),
    stats,
    scrollCue: h.scrollCue === false ? null : txt(h.scrollCue) || 'See More',
    // storefront hero only: size the phone headline to its longest word and let the lines wrap (key exists only when set)
    ...(h.stackOnPhones === true ? { stackOnPhones: true } : {}),
  }

  // ---- CTA band (bright band under the hero) -------------------------------------
  const cb = j.ctaBand === false ? null : isObj(j.ctaBand) ? j.ctaBand : {}
  const ctaBand = cb && {
    kicker: txt(cb.kicker),
    title: lines2(cb.title, td.ctaBandTitle || ['Ready When', 'You Are.']),
    callLabel: phone ? (lbl(cb.callLabel) || `Call ${phone.display}`) : null,
    bookLabel: lbl(cb.bookLabel) || primaryLabel,
  }

  // ---- process ("how it works") — only when provided ------------------------------
  let process = null
  if (isObj(j.process)) {
    const p = j.process
    const steps = Array.isArray(p.steps) ? p.steps.filter(isObj).map((s, i) => ({ title: txt(s.title), body: txt(s.body), icon: iconName(s.icon, ['phone', 'wrench-screwdriver', 'key'][i] || 'check-badge', `process.steps[${i + 1}].icon`, warn) })).filter((s) => s.title) : []
    const numbers = Array.isArray(p.numbers) ? p.numbers.filter(isObj).map((n) => ({ value: txt(n.value), label: txt(n.label), sub: txt(n.sub) })).filter((n) => n.value && n.label).slice(0, 4) : []
    const promises = Array.isArray(p.promises) ? p.promises.map(txt).filter(Boolean) : []
    if (steps.length || numbers.length || promises.length) process = {
      eyebrow: txt(p.eyebrow) || 'How it works', title: lines2(p.title, ['How It', 'Works.']), text: txt(p.text),
      steps, numbersTitle: txt(p.numbersTitle) || 'By the numbers', numbers, promisesTitle: txt(p.promisesTitle) || 'What you get', promises,
    }
  }

  // ---- booking (DEMO calendar form) -------------------------------------------------
  const bk = isObj(j.booking) ? j.booking : {}
  const field = (v, def) => (v === false ? null : isObj(v) ? { label: txt(v.label) || def?.label || 'Details', placeholder: txt(v.placeholder) || def?.placeholder || '' } : def || null)
  const closedDays = Array.isArray(bk.closedDays) ? bk.closedDays.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6) : []
  const slots = Array.isArray(bk.slots) && bk.slots.every((g) => isObj(g) && Array.isArray(g.times))
    ? bk.slots.map((g) => ({ period: txt(g.period) || '', times: g.times.map(txt).filter(Boolean) }))
    : [{ period: 'Morning', times: ['9:00 AM', '9:45 AM', '10:30 AM', '11:15 AM'] }, { period: 'Afternoon', times: ['12:00 PM', '12:45 PM', '1:30 PM', '2:15 PM', '3:00 PM', '3:45 PM', '4:00 PM'] }]
  const booking = {
    eyebrow: txt(bk.eyebrow) || 'Book With Us',
    title: lines2(bk.title, td.bookingTitle || ['Get In', 'Touch']),
    text: txt(bk.text),
    cardTitle: txt(bk.cardTitle) || td.formTitle || 'Get In Touch',
    cardSubtitle: txt(bk.cardSubtitle) || core.town,
    closedDays,
    closedNote: txt(bk.closedNote),
    slots,
    extraField: field(bk.extraField, td.extraField),
    notesField: field(bk.notesField, td.notesField) || { label: 'Anything else?', placeholder: '' },
    submitLabel: lbl(bk.submitLabel) || 'Request This Time',
    footnote: txt(bk.footnote),
  }

  // ---- guarantee band — only when provided (or real whyUs points) -------------------
  let guarantee = null
  if (isObj(j.guarantee)) {
    const g = j.guarantee
    const badges = Array.isArray(g.badges) ? g.badges.filter(isObj).map((b) => ({ value: txt(b.value), label: txt(b.label) })).filter((b) => b.value).slice(0, 4) : []
    const certifications = []
    if (Array.isArray(g.certifications)) g.certifications.forEach((c, i) => {
      if (!isObj(c)) return
      const abs = asset(`guarantee.certifications[${i + 1}].image`, c.image, IMG_EXT, { required: true })
      if (abs) certifications.push({ abs, alt: txt(c.alt) || 'Certification', href: typeof c.href === 'string' && /^https:\/\//.test(c.href) ? c.href : null })
    })
    assets.certifications = certifications
    if (badges.length || certifications.length) guarantee = { eyebrow: txt(g.eyebrow) || 'Our Guarantee', badges, certifications: certifications.map(({ abs, ...rest }) => rest) }
  } else if (!core.whyUs.isDefault && core.whyUs.items.length) {
    guarantee = { eyebrow: 'Why Choose Us', badges: core.whyUs.items.slice(0, 4).map((t) => ({ value: t, label: null })), certifications: [] }
  }

  // ---- services --------------------------------------------------------------------
  const ss = isObj(j.servicesSection) ? j.servicesSection : {}
  const services = core.services.map((s, i) => ({ ...s, icon: iconName(s.icon, (td.serviceIcons || [])[i] || 'check-badge', `services[${i + 1}].icon`, warn) }))
  // optional photo per service (their own work) → shown on that service's card
  const rawServices = Array.isArray(j.services) ? j.services.filter((x) => isObj(x) && txt(x.name)) : []
  services.forEach((sv, i) => {
    const src = rawServices[i]?.image
    assets.services[i] = src ? asset(`services[${i + 1}].image`, src, IMG_EXT) : null
  })
  // press: real coverage only (a news article, a magazine, a "best of" list) with its link
  const press = Array.isArray(j.press) ? j.press.filter(isObj).map((p) => ({ name: txt(p.name), href: typeof p.href === 'string' && /^https:\/\//.test(p.href) ? p.href : null, quote: txt(p.quote) })).filter((p) => p.name).slice(0, 4) : []
  if (Array.isArray(j.press) && j.press.length && !press.length) warn('press', 'press entries need at least a "name" (and the article link in "href").')
  const servicesSection = {
    eyebrow: txt(ss.eyebrow) || core.businessName,
    title: txt(ss.title) || `${td.servicesTitle || 'What We Do'}.`,
    text: txt(ss.text),
    featuredLabel: ss.featuredLabel === false ? null : lbl(ss.featuredLabel) || primaryLabel,
    button: isObj(ss.button) && txt(ss.button.label) && /^https:\/\//.test(ss.button.href || '') ? { label: lbl(ss.button.label), href: ss.button.href } : null,
  }

  // ---- shop (e-commerce storefront) — only when provided ------------------------------
  let shop = null
  if (isObj(j.shop)) {
    const sh = j.shop
    const products = []
    const rawProducts = Array.isArray(sh.products) ? sh.products.filter(isObj) : []
    rawProducts.slice(0, 24).forEach((p, i) => {
      const name = txt(p.name)
      if (!name) { warn(`shop.products[${i + 1}]`, `Product #${i + 1} has no "name" — skipped.`); return }
      const price = typeof p.price === 'number' && Number.isFinite(p.price) && p.price >= 0 ? Math.round(p.price * 100) / 100 : null
      const sizes = Array.isArray(p.sizes) ? p.sizes.map(txt).filter(Boolean).slice(0, 8) : []
      const colors = Array.isArray(p.colors) ? p.colors.filter(isObj).map((c) => ({ name: txt(c.name), hex: normalizeHex(c.hex) || '#111111' })).filter((c) => c.name).slice(0, 6) : []
      assets.products.push(p.image ? asset(`shop.products[${i + 1}].image`, p.image, IMG_EXT) : null)
      products.push({
        id: txt(p.id) || `product-${products.length + 1}`,
        name,
        category: txt(p.category) || 'Shop',
        price,
        badge: txt(p.badge),
        blurb: txt(p.blurb),
        // "sizes": [] says the piece has no sizes (a hide, a bag); a missing list gets the clothing default
        sizes: sizes.length ? sizes : Array.isArray(p.sizes) && p.sizes.length === 0 ? [] : ['S', 'M', 'L', 'XL', 'XXL'],
        colors,
        featured: Boolean(p.featured),
        concept: Boolean(p.concept),
        // optional extras: the keys exist only when the JSON sets them, so other storefronts' data is untouched
        ...(price == null && txt(p.priceText) ? { priceText: txt(p.priceText) } : {}),
        ...(txt(p.priceNote) ? { priceNote: txt(p.priceNote) } : {}),
        ...(price != null && p.priceFrom === true ? { priceFrom: true } : {}),
        ...(p.imageFit === 'contain' ? { imageFit: 'contain' } : {}),
        ...(p.look === true ? { look: true } : {}),
      })
    })
    const sg = isObj(sh.sizeGuide) ? sh.sizeGuide : null
    const sizeGuide = sg ? {
      title: txt(sg.title) || 'Size Guide',
      note: txt(sg.note),
      head: Array.isArray(sg.head) ? sg.head.map(txt).filter(Boolean).slice(0, 5) : [],
      rows: Array.isArray(sg.rows) ? sg.rows.filter(Array.isArray).map((r) => r.map((c) => txt(c) || '')).filter((r) => r.some(Boolean)).slice(0, 8) : [],
    } : null
    const shipping = Array.isArray(sh.shipping) ? sh.shipping.filter(isObj).map((b, i) => ({ title: txt(b.title), body: txt(b.body), icon: iconName(b.icon, 'check-badge', `shop.shipping[${i + 1}].icon`, warn) })).filter((b) => b.title && b.body).slice(0, 4) : []
    const nl = isObj(sh.newsletter) ? sh.newsletter : null
    const newsletter = nl && txt(nl.title) ? { title: txt(nl.title), text: txt(nl.text), buttonLabel: lbl(nl.buttonLabel) || 'Sign Up', successMessage: txt(nl.successMessage) || 'You are on the list.' } : null
    const un = isObj(sh.unpriced) ? sh.unpriced : null
    const unCta = un && isObj(un.cta) && txt(un.cta.label) ? { label: lbl(un.cta.label), href: resolveTarget(un.cta.target || 'contact', core.phone) } : null
    const lb = isObj(sh.labels) ? sh.labels : null
    const labels = lb ? Object.fromEntries(['search', 'emptyCart', 'priceTag'].map((k) => [k, txt(lb[k])]).filter(([, v]) => v)) : {}
    if (products.length) shop = {
      // optional storefront settings (keys exist only when set): a currency suffix, "rates calculated at
      // checkout" instead of the demo shipping maths, an in-store pickup option, how pieces without a
      // price read, and wording overrides
      ...(/^[A-Z]{3}$/.test(txt(sh.currency) || '') ? { currency: txt(sh.currency) } : {}),
      ...(sh.shippingRates === 'calculated' ? { shippingRates: 'calculated' } : {}),
      ...(txt(sh.pickup) ? { pickup: txt(sh.pickup) } : {}),
      ...(un ? { unpriced: { label: txt(un.label), note: txt(un.note), cta: unCta } } : {}),
      ...(Object.keys(labels).length ? { labels } : {}),
      eyebrow: txt(sh.eyebrow) || 'Shop',
      title: lines2(sh.title, ['Shop The', 'Drop.']),
      text: txt(sh.text),
      note: txt(sh.note),
      featuredTitle: txt(sh.featuredTitle) || 'Featured / Bestsellers',
      lookTitle: txt(sh.lookTitle) || 'Shop The Look',
      instagram: typeof sh.instagram === 'string' && /^https:\/\//.test(sh.instagram.trim()) ? sh.instagram.trim() : null,
      instagramHandle: txt(sh.instagramHandle),
      products,
      sizeGuide: sizeGuide && sizeGuide.rows.length ? sizeGuide : null,
      shipping,
      newsletter,
    }
    else warn('shop', 'The shop block has no usable products — the shop section was hidden.')
  }

  // ---- reviews (real only) ----------------------------------------------------------
  const rs = isObj(j.reviewsSection) ? j.reviewsSection : {}
  const google = j.reviewsSource === 'google'
  const reviewsSection = {
    badge: txt(rs.badge) || (google ? 'Verified Google Reviews' : 'Customer Reviews'),
    google,
    title: lines2(rs.title, ['What Our', 'Customers Say.']),
    text: txt(rs.text),
    button: isObj(rs.button) && txt(rs.button.label) && /^https:\/\//.test(rs.button.href || '') ? { label: lbl(rs.button.label), href: rs.button.href } : null,
  }

  // ---- footer ------------------------------------------------------------------------
  const ft = isObj(j.footer) ? j.footer : {}
  const footer = {
    kicker: txt(ft.kicker) || 'Ready when you are',
    title: txt(ft.title) || `${core.businessName} · ${core.town}`,
    button: cta(ft.button, primaryLabel, ctaTarget === 'contact' ? 'schedule' : ctaTarget, phone),
    about: txt(ft.about) || core.about,
    extraLink: isObj(ft.extraLink) && txt(ft.extraLink.label) && /^https:\/\//.test(ft.extraLink.href || '') ? { label: txt(ft.extraLink.label), href: ft.extraLink.href } : null,
  }

  // ---- gallery — THEIR OWN photos only (work, premises, products; never people) ------------
  const gl = isObj(j.gallery) ? j.gallery : {}
  const rawImages = Array.isArray(gl.images) ? gl.images : Array.isArray(j.imageUrls) ? j.imageUrls : []
  rawImages.slice(0, 9).forEach((img, i) => {
    const spec = isObj(img) ? img : { src: img }
    const abs = asset(`gallery.images[${i + 1}]`, spec.src, IMG_EXT, { required: true })
    if (abs) assets.gallery.push({ abs, alt: txt(spec.alt) || `${core.businessName} — photo ${i + 1}` })
  })
  const gallery = assets.gallery.length ? { eyebrow: txt(gl.eyebrow) || core.businessName, title: txt(gl.title) || 'Our Work.', text: txt(gl.text) } : null

  // ---- announcement bar ---------------------------------------------------------------
  const an = isObj(j.announcement) ? j.announcement : {}
  const announcement = { hours: hoursShort, mobilePill: txt(an.mobilePill), showAddress: an.showAddress !== false }

  // ---- section order -------------------------------------------------------------------
  let sections = SECTION_IDS
  if (Array.isArray(j.sections)) {
    const bad = j.sections.filter((s) => !SECTION_IDS.includes(s))
    if (bad.length) warn('sections', `Unknown section name(s): ${bad.join(', ')}. Use: ${SECTION_IDS.join(', ')}.`)
    sections = j.sections.filter((s) => SECTION_IDS.includes(s))
    if (!sections.includes('hero')) { sections = ['hero', ...sections]; warn('sections', 'The hero is always first — added back.') }
    if (!sections.includes('booking')) tip('sections', 'The booking/demo form is hidden — every CTA button still scrolls to the footer contact details.')
  }
  sections = sections.filter((s) => (s === 'process' ? process : s === 'guarantee' ? guarantee : s === 'reviews' ? hasReviews : s === 'ctaBand' ? ctaBand : s === 'gallery' ? gallery : s === 'shop' ? shop : true))

  // ---- style: the vibe's look, with optional single overrides ---------------------------
  const sty = isObj(j.style) ? j.style : {}
  const opt = (key, allowed, def) => {
    const v = sty[key]
    if (v == null) return def
    if (allowed.includes(v)) return v
    warn(`style.${key}`, `"${v}" isn't an option. Use one of: ${allowed.join(', ')}.`)
    return def
  }
  const grounds = opt('grounds', ['light', 'dark'], vibe.grounds || 'dark')
  const TONES = {
    light: { hero: 'light', ctaBand: 'brand', services: 'light', shop: 'light', gallery: 'tint', process: 'dark', booking: 'light', guarantee: 'brand', reviews: 'tint', footer: 'dark' },
    dark: { hero: 'dark', ctaBand: 'brand', services: 'light', shop: 'dark', gallery: 'light', process: 'dark', booking: 'light', guarantee: 'brand', reviews: 'dark', footer: 'dark' },
  }
  const style = {
    vibe: vibeName,
    grounds,
    tones: TONES[grounds],
    paper: opt('paper', ['warm', 'cool', 'neutral'], vibe.paper || 'cool'),
    corners: opt('corners', ['round', 'soft', 'sharp'], vibe.corners || 'soft'),
    buttons: { ...(vibe.buttons || {}), shape: opt('buttons', ['pill', 'soft', 'square'], vibe.buttons?.shape || 'pill') },
    label: vibe.label || {},
    eyebrow: opt('eyebrow', ['rule', 'dot', 'plain'], vibe.eyebrow || 'rule'),
    align: opt('align', ['left', 'center'], vibe.align || 'left'),
  }
  if (style.label.font !== 'mono' && style.buttons.font !== 'mono') fonts.mono = null

  // ---- map: a real Google Map of their address (footer). "map": false hides it; "map": { "query": "…" } aims it.
  let map = null
  if (j.map !== false) {
    const mq = isObj(j.map) ? j.map : {}
    // A verified locality query renders even when no street address is published (address stays null).
    const query = txt(mq.query) || address
    if (query) map = { query, zoom: Number.isInteger(mq.zoom) && mq.zoom >= 3 && mq.zoom <= 20 ? mq.zoom : 15 }
  }

  // ---- ribbon: a slow marquee under the hero (their services, or their own words) -------------
  let ribbon = null
  if (j.ribbon !== false) {
    const items = (Array.isArray(j.ribbon) ? j.ribbon.map(txt) : services.map((x) => x.name)).filter(Boolean).slice(0, 10)
    if (items.length >= 2) ribbon = { items }
    else if (Array.isArray(j.ribbon)) warn('ribbon', 'The ribbon needs at least 2 short items — hidden.')
  }

  // ---- intro (the loading screen: logo fills, then turns into dots) ------------------------
  let intro = null
  if (j.intro !== false) {
    const IN = introsDoc.presets || {}
    let name = typeof j.intro === 'string' ? j.intro.toLowerCase().trim() : null
    if (name && !IN[name]) { warn('intro', `"${j.intro}" isn't an intro. Use one of: ${Object.keys(IN).join(', ')}, or false for none. The vibe's intro was used.`); name = null }
    name = name || (IN[vibe.intro] ? vibe.intro : introsDoc.default)
    if (IN[name]) { const { label, bestFor, ...p } = IN[name]; intro = { name, ...p } }
  }

  // ---- effects --------------------------------------------------------------------------
  const ef = isObj(j.effects) ? j.effects : {}
  const cursorSpec = isObj(ef.cursor) ? ef.cursor : {}
  assets.cursor.light = asset('effects.cursor.light', cursorSpec.light, new Set(['.png']))
  assets.cursor.dark = asset('effects.cursor.dark', cursorSpec.dark, new Set(['.png']))
  // Older names still work: ambientField → waves, cursorHalo → the cursor ring. cursorSparks is retired.
  const effects = {
    particles: ef.particles !== false,
    waves: (ef.waves ?? ef.ambientField) !== false,
    smoothScroll: ef.smoothScroll !== false,
    grain: ef.grain !== false,
    cursorRing: ef.cursorHalo !== false,
    actionBar: ef.actionBar !== false,
    aurora: ef.aurora !== false,
  }


  return {
    site: {
      theme: { name: theme.name, cssVars: theme.cssVars, colors: theme.colors },
      fonts: {
        display: { name: fonts.display.name, weight: fonts.display.weight, widthFactor: fonts.display.widthFactor, upper: fonts.display.case === 'upper', scale: fonts.display.scale || 1, serif: !/sans-serif/.test(fonts.display.fallback || '') && /serif/.test(fonts.display.fallback || '') },
        body: { name: fonts.body.name },
        accent: fonts.accent ? { name: fonts.accent.name } : null,
        mono: fonts.mono ? { name: fonts.mono.name } : null,
      },
      style,
      logoAlt, logoStyle, logoWithName, intro, ribbon, press, map, addressLines, hoursRows, social, nav, navCta, hero, ctaBand, process, booking, guarantee,
      services, servicesSection, shop, gallery, reviewsSection, footer, announcement, sections, effects,
    },
    fontSpecs: fonts,
    assets,
  }
}

function iconName(v, fallback, field, warn) {
  if (v === undefined || v === null || v === '') return fallback
  if (ICON_NAMES.includes(v)) return v
  warn(field, `Icon "${v}" isn't available — "${fallback}" was used. Icons: ${ICON_NAMES.join(', ')}.`)
  return fallback
}
