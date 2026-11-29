/**
 * Per-mock colour theme.
 *
 * Input: the prospect's primary + accent hex (or the Boro defaults).
 * Output: CSS custom properties (RGB triplets) for an 11-step scale of each,
 * plus text colours chosen by real WCAG contrast — so ANY brand colour Muse
 * puts in a JSON stays readable. Scales are built in OKLCH (perceptual), so a
 * gold, a sky blue and a navy all get evenly spaced, on-hue tints and shades.
 *
 * Zero dependencies — used by scripts/prepare.mjs at build time only.
 */

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
// Target OKLab lightness per step.
const L_TARGET = {
  50: 0.975, 100: 0.945, 200: 0.89, 300: 0.81, 400: 0.72, 500: 0.63,
  600: 0.54, 700: 0.45, 800: 0.36, 900: 0.27, 950: 0.19,
}

export function normalizeHex(input) {
  if (typeof input !== 'string') return null
  let h = input.trim().replace(/^#/, '')
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map((c) => c + c).join('')
  if (!/^[0-9a-f]{6}$/i.test(h)) return null
  return '#' + h.toUpperCase()
}

const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255)
}
const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toSrgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

function rgbToOklch([r, g, b]) {
  const [R, G, B] = [r, g, b].map(toLin)
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { L, C: Math.hypot(a, bb), h: Math.atan2(bb, a) }
}

function oklchToRgbUnclamped({ L, C, h }) {
  const a = C * Math.cos(h)
  const b = C * Math.sin(h)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

/** OKLCH → sRGB, reducing chroma until the colour fits the sRGB gamut. */
function oklchToRgb(lch) {
  let C = lch.C
  for (let i = 0; i < 40; i++) {
    const lin = oklchToRgbUnclamped({ ...lch, C })
    if (lin.every((v) => v >= -0.0005 && v <= 1.0005)) {
      return lin.map((v) => Math.min(1, Math.max(0, toSrgb(Math.min(1, Math.max(0, v))))))
    }
    C *= 0.9
  }
  const lin = oklchToRgbUnclamped({ ...lch, C: 0 })
  return lin.map((v) => Math.min(1, Math.max(0, toSrgb(Math.min(1, Math.max(0, v))))))
}

const rgb255 = (rgb) => rgb.map((v) => Math.round(v * 255))
const triplet = (rgb) => rgb255(rgb).join(' ')
const toHex = (rgb) => '#' + rgb255(rgb).map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()

function luminance(rgb) {
  const [r, g, b] = rgb.map(toLin)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(rgbA, rgbB) {
  const [a, b] = [luminance(rgbA), luminance(rgbB)].sort((x, y) => y - x)
  return (a + 0.05) / (b + 0.05)
}

/** 11-step scale on the colour's own hue. Chroma eases off at the extremes. */
function scale(hex) {
  const base = rgbToOklch(hexToRgb(hex))
  const out = {}
  for (const step of STEPS) {
    const L = L_TARGET[step]
    const edge = step <= 100 ? 0.25 : step === 200 ? 0.5 : step >= 950 ? 0.85 : 1
    out[step] = oklchToRgb({ L, C: base.C * edge, h: base.h })
  }
  return out
}

/** Move a colour's lightness until it reaches `min` contrast against `bg`. */
function ensureContrast(rgb, bg, min, direction) {
  const lch = rgbToOklch(rgb)
  let cur = rgb
  for (let i = 0; i < 60 && contrast(cur, bg) < min; i++) {
    lch.L = Math.min(0.99, Math.max(0.02, lch.L + (direction === 'lighter' ? 0.015 : -0.015)))
    cur = oklchToRgb(lch)
  }
  return cur
}

const WHITE = [1, 1, 1]

/**
 * Build the theme for one mock.
 * Returns { cssVars, swatch } — cssVars go on the page wrapper's style
 * attribute, so changing one JSON's colours changes only that page.
 */
export function buildTheme(primaryHex, accentHex) {
  const p = scale(primaryHex)
  const a = scale(accentHex)
  const primaryRgb = hexToRgb(primaryHex)
  const accentRgb = hexToRgb(accentHex)

  // Dark surfaces (hero, why-us band, footer). Use the brand primary itself
  // when it is already dark enough to carry white text; otherwise its 950.
  const ink = contrast(primaryRgb, WHITE) >= 9 ? primaryRgb : p[950]
  const inkDeep = oklchToRgb({ ...rgbToOklch(ink), L: Math.max(0.08, rgbToOklch(ink).L - 0.07) })

  // Text on the accent-filled buttons: whichever of white / ink reads better.
  const onAccent = contrast(accentRgb, WHITE) >= contrast(accentRgb, ink) ? WHITE : ink

  // Accent used as TEXT: light variant for dark surfaces, dark for white ones.
  const accentOnDark = ensureContrast(a[300], ink, 4.5, 'lighter')
  const accentOnLight = ensureContrast(a[700], WHITE, 4.5, 'darker')
  const primaryOnLight = ensureContrast(p[700], WHITE, 7, 'darker')

  const cssVars = {}
  for (const s of STEPS) {
    cssVars[`--p-${s}`] = triplet(p[s])
    cssVars[`--a-${s}`] = triplet(a[s])
  }
  Object.assign(cssVars, {
    '--brand': triplet(primaryRgb),
    '--accent': triplet(accentRgb),
    '--on-accent': triplet(onAccent),
    '--ink': triplet(ink),
    '--ink-deep': triplet(inkDeep),
    '--accent-on-dark': triplet(accentOnDark),
    '--accent-on-light': triplet(accentOnLight),
    '--primary-on-light': triplet(primaryOnLight),
  })

  return {
    cssVars,
    swatch: {
      primary: primaryHex,
      accent: accentHex,
      ink: toHex(ink),
      accentOnDark: toHex(accentOnDark),
      onAccent: toHex(onAccent),
      p300: toHex(p[300]),
      a400: toHex(a[400]),
    },
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SITE THEME (Taylor's-template). One setting → every colour on the page.
//   "theme": "<preset>"  |  { "primary": "#hex", "dark": "#hex" }  |  { "preset": "<name>", ... overrides }
// The palette follows the lightness curve of Taylor's sky-blue scale, so any
// brand colour behaves like Taylor's (white text on buttons stays readable).
// The darkest steps blend toward `dark`, so "blue + black" really reads black.
// ─────────────────────────────────────────────────────────────────────────────
const SKY = { 50: '#f0f9ff', 100: '#e0f2fe', 200: '#bae6fd', 300: '#7dd3fc', 400: '#38bdf8', 500: '#0ea5e9', 600: '#0284c7', 700: '#0369a1', 800: '#075985', 900: '#0c4a6e', 950: '#082f49' }
const SKY_LCH = Object.fromEntries(Object.entries(SKY).map(([k, v]) => [k, rgbToOklch(hexToRgb(v))]))
const DARK_MIX = { 800: 0.25, 900: 0.5, 950: 0.7 }

const lchToLab = ({ L, C, h }) => ({ L, a: C * Math.cos(h), b: C * Math.sin(h) })
const labToLch = ({ L, a, b }) => ({ L, C: Math.hypot(a, b), h: Math.atan2(b, a) })
function mixRgb(rgbA, rgbB, t) {
  const A = lchToLab(rgbToOklch(rgbA)), B = lchToLab(rgbToOklch(rgbB))
  return oklchToRgb(labToLch({ L: A.L + (B.L - A.L) * t, a: A.a + (B.a - A.a) * t, b: A.b + (B.b - A.b) * t }))
}
const shiftHue = (rgb, deg, L) => { const c = rgbToOklch(rgb); return oklchToRgb({ L: L ?? c.L, C: c.C, h: c.h + (deg * Math.PI) / 180 }) }

/** Resolve a theme spec into exact colours. Never throws; problems → warnings. */
export function resolveSiteTheme(spec, themesDoc) {
  const warnings = []
  const presets = themesDoc?.presets ?? {}
  const aliases = themesDoc?.aliases ?? {}
  // "red", "Red", "dark red" → red · "yellow" → gold (aliases) · old names keep working.
  const find = (n) => {
    const k = String(n || '').trim().toLowerCase().replace(/\s+/g, '-')
    if (presets[k]) return k
    if (aliases[k] && presets[aliases[k]]) return aliases[k]
    const last = k.split('-').pop()
    if (presets[last]) return last
    if (aliases[last] && presets[aliases[last]]) return aliases[last]
    return null
  }
  const fallbackName = themesDoc?.default && presets[themesDoc.default] ? themesDoc.default : Object.keys(presets)[0]
  let base = null, name = null
  if (spec === undefined || spec === null || spec === '') {
    name = fallbackName; base = presets[name]
  } else if (typeof spec === 'string') {
    const f = find(spec)
    if (f) { name = f; base = presets[f] }
    else { warnings.push(`theme "${spec}" isn't a colour preset (use: ${Object.keys(presets).join(', ')} — or words like yellow, maroon, lavender). "${fallbackName}" was used.`); name = fallbackName; base = presets[name] }
  } else if (typeof spec === 'object' && !Array.isArray(spec)) {
    if (spec.preset) {
      const f = find(spec.preset)
      if (f) { name = f; base = { ...presets[f] } }
      else warnings.push(`theme.preset "${spec.preset}" isn't a colour preset — using the colours given.`)
    }
    base = { ...(base || {}), ...(spec.primary ? { primary: spec.primary, palette: undefined, beams: undefined } : {}), ...(spec.dark ? { dark: spec.dark, deep: undefined } : {}) }
    name = name ? `${name} (customised)` : 'custom'
  } else {
    warnings.push('theme must be a preset name like "blue-black" or { "primary": "#hex", "dark": "#hex" } — the default was used.')
    name = fallbackName; base = presets[name]
  }
  let primary = normalizeHex(base?.primary)
  let dark = normalizeHex(base?.dark)
  if (!primary) { warnings.push(`theme primary "${base?.primary}" isn't a hex colour like "#0ea5e9" — the default primary was used.`); primary = presets[fallbackName].primary; }
  if (!dark) { warnings.push(`theme dark "${base?.dark}" isn't a hex colour like "#0c1830" — the default dark was used.`); dark = presets[fallbackName].dark }

  const palette = {}
  if (base?.palette && Object.keys(base.palette).length === 11) {
    for (const s of STEPS) palette[s] = hexToRgb(normalizeHex(base.palette[s]))
  } else {
    // Step 500 = the exact brand colour. Lighter/darker steps follow the
    // shape of Taylor's sky scale, re-anchored on the brand colour's lightness.
    const p = rgbToOklch(hexToRgb(primary))
    const darkRgb = hexToRgb(dark)
    const L50 = SKY_LCH[50].L, L500 = SKY_LCH[500].L, L950 = SKY_LCH[950].L
    for (const s of STEPS) {
      const ref = SKY_LCH[s]
      let L
      if (s === 500) L = p.L
      else if (ref.L > L500) {
        L = p.L + ((ref.L - L500) / (L50 - L500)) * (Math.max(L50, p.L + 0.05) - p.L)
        // 400 fills the big bright bands — keep it close to the brand colour so
        // presets stay rich/royal rather than neon (300 stays light for text).
        if (s === 400) L = p.L + (L - p.L) * 0.4
      }
      else L = p.L - ((L500 - ref.L) / (L500 - L950)) * (p.L - Math.min(L950, p.L - 0.1))
      const C = s === 500 ? p.C : p.C * Math.min(1.15, ref.C / SKY_LCH[500].C)
      let rgb = s === 500 ? hexToRgb(primary) : oklchToRgb({ L, C, h: p.h })
      if (DARK_MIX[s]) rgb = mixRgb(rgb, darkRgb, DARK_MIX[s])
      palette[s] = rgb
    }
    if (contrast(palette[500], [1, 1, 1]) < 2.2) warnings.push(`theme primary ${primary} is very light — white button text on it will be hard to read. Pick a deeper shade of their colour.`)
  }
  let darkRgb = hexToRgb(dark)
  // The dark colour carries the hero/dark bands under white text — keep it dark.
  const dl = rgbToOklch(darkRgb)
  if (dl.L > 0.32) {
    warnings.push(`theme dark ${dark} is too light for the hero background (white text must stay readable) — it was deepened automatically. Pick a navy/black/charcoal to control it exactly.`)
    darkRgb = oklchToRgb({ L: 0.2, C: Math.min(dl.C, 0.08), h: dl.h })
  }
  const deepRgb = base?.deep && normalizeHex(base.deep) ? hexToRgb(normalizeHex(base.deep)) : mixRgb(darkRgb, [0, 0, 0], 0.35)
  const beams = Array.isArray(base?.beams) && base.beams.length === 3
    ? base.beams.map((h) => hexToRgb(normalizeHex(h)))
    : [shiftHue(palette[400], -20, 0.8), palette[500], shiftHue(palette[400], -50, 0.78)]

  const cssVars = { '--hero-bg': triplet(darkRgb), '--deep-bg': triplet(deepRgb) }
  for (const s of STEPS) cssVars[`--p-${s}`] = triplet(palette[s])
  const hex = (rgb) => toHex(rgb)
  return {
    name, warnings, cssVars,
    colors: {
      primary: hex(palette[500]), dark: hex(darkRgb), deep: hex(deepRgb),
      ...Object.fromEntries(STEPS.map((s) => [`p${s}`, hex(palette[s])])),
      beams: beams.map(hex),
    },
  }
}
