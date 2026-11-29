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
