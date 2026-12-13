/**
 * Point-cloud forms for the stage. Each returns a Float32Array (n * 3) in world units,
 * sized to sit in a box roughly 3.4 units tall (see FORM_BOX in Stage.jsx).
 * Seeded, so every visit assembles the same cloud.
 */
let seed = 1337
export const rnd = () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}
export const reseed = (s = 1337) => { seed = s }

/** A nebula shell with a soft core: the hero form while the 3D model loads (or when there is none). */
export function orb(n, r = 1.62) {
  const out = new Float32Array(n * 3)
  const g = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const core = rnd() < 0.16
    const y = 1 - (i / (n - 1)) * 2
    const rad = Math.sqrt(1 - y * y)
    const th = g * i
    const shell = core ? r * Math.cbrt(rnd()) * 0.8 : r * (0.94 + rnd() * 0.1)
    out[i * 3] = Math.cos(th) * rad * shell
    out[i * 3 + 1] = y * shell
    out[i * 3 + 2] = Math.sin(th) * rad * shell
  }
  return out
}

/** A torus with a thin orbiting halo. */
export function ring(n) {
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const halo = rnd() < 0.22
    const a = rnd() * Math.PI * 2
    if (halo) {
      const R = 1.95 + (rnd() - 0.5) * 0.05
      out[i * 3] = Math.cos(a) * R
      out[i * 3 + 1] = (rnd() - 0.5) * 0.04
      out[i * 3 + 2] = Math.sin(a) * R
    } else {
      const b = rnd() * Math.PI * 2
      const R = 1.32, r = 0.16 + rnd() * 0.05
      out[i * 3] = (R + r * Math.cos(b)) * Math.cos(a)
      out[i * 3 + 1] = r * Math.sin(b)
      out[i * 3 + 2] = (R + r * Math.cos(b)) * Math.sin(a)
    }
  }
  return out
}

/** A cubic lattice of dotted lines. */
export function lattice(n) {
  const out = new Float32Array(n * 3)
  const g = 8, s = 3.0
  for (let i = 0; i < n; i++) {
    const axis = Math.floor(rnd() * 3)
    const a = Math.floor(rnd() * g), b = Math.floor(rnd() * g)
    const u = (a / (g - 1) - 0.5) * s
    const v = (b / (g - 1) - 0.5) * s
    const w = (rnd() - 0.5) * s
    if (axis === 0) { out[i * 3] = w; out[i * 3 + 1] = u; out[i * 3 + 2] = v }
    else if (axis === 1) { out[i * 3] = u; out[i * 3 + 1] = w; out[i * 3 + 2] = v }
    else { out[i * 3] = u; out[i * 3 + 1] = v; out[i * 3 + 2] = w }
  }
  return out
}

/** A rippling sheet of dots (rows across, depth back): the shader's breathing keeps it moving. */
export function sheet(n) {
  const out = new Float32Array(n * 3)
  const cols = 120, rows = Math.max(10, Math.floor(n / cols))
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols) % rows
    const x = (c / (cols - 1) - 0.5) * 5.2
    const z = (r / (rows - 1) - 0.5) * 3.2
    const y = Math.sin(x * 1.3 + z * 0.8) * 0.32 + Math.sin(x * 0.45 - z * 1.7) * 0.22
    out[i * 3] = x + (rnd() - 0.5) * 0.01
    out[i * 3 + 1] = y
    out[i * 3 + 2] = z
  }
  return out
}

/** A double helix with rungs. */
export function helix(n) {
  const out = new Float32Array(n * 3)
  const turns = 2.6, height = 4.4, r = 1.0
  for (let i = 0; i < n; i++) {
    const t = rnd()
    const a = t * Math.PI * 2 * turns + (i % 2) * Math.PI
    const y = (t - 0.5) * height
    if (rnd() < 0.16) {
      const k = rnd(), a0 = t * Math.PI * 2 * turns
      out[i * 3] = Math.cos(a0) * r * (1 - 2 * k)
      out[i * 3 + 1] = y
      out[i * 3 + 2] = Math.sin(a0) * r * (1 - 2 * k)
    } else {
      out[i * 3] = Math.cos(a) * r + (rnd() - 0.5) * 0.06
      out[i * 3 + 1] = y + (rnd() - 0.5) * 0.06
      out[i * 3 + 2] = Math.sin(a) * r + (rnd() - 0.5) * 0.06
    }
  }
  return out
}

/** A calendar: a header bar, 7 × 5 day cells, one cell picked out as a ring. */
export function calendar(n) {
  const out = new Float32Array(n * 3)
  const W = 4.4, H = 3.2, cols = 7, rows = 5
  const cw = W / cols, ch = (H - 0.6) / rows
  for (let i = 0; i < n; i++) {
    const u = rnd()
    let x, y
    if (u < 0.12) {
      // header bar
      x = (rnd() - 0.5) * W
      y = H / 2 - 0.2 + (rnd() - 0.5) * 0.18
    } else {
      const c = Math.floor(rnd() * cols), r = Math.floor(rnd() * rows)
      const cx = -W / 2 + cw * (c + 0.5), cy = H / 2 - 0.6 - ch * (r + 0.5)
      const hw = 0.2, hh = 0.17
      if (c === 4 && r === 2) {
        // the picked day: a filled cell
        x = cx + (rnd() - 0.5) * 2 * hw; y = cy + (rnd() - 0.5) * 2 * hh
      } else {
        // every other day: the outline of its cell
        const k = rnd() * 4 * (hw + hh), side = k < 2 * hw ? 0 : k < 2 * hw + 2 * hh ? 1 : k < 4 * hw + 2 * hh ? 2 : 3
        const q = rnd() * 2 - 1
        x = cx + (side === 0 ? q * hw : side === 2 ? q * hw : side === 1 ? hw : -hw)
        y = cy + (side === 1 ? q * hh : side === 3 ? q * hh : side === 0 ? hh : -hh)
      }
    }
    out[i * 3] = x
    out[i * 3 + 1] = y
    out[i * 3 + 2] = (rnd() - 0.5) * 0.12
  }
  return out
}

/** A five-point star with depth. */
export function star(n) {
  const out = new Float32Array(n * 3)
  const R = 1.75, r = 0.72
  const tri = []
  for (let k = 0; k < 10; k++) {
    const a1 = (k / 10) * Math.PI * 2 + Math.PI / 2, a2 = ((k + 1) / 10) * Math.PI * 2 + Math.PI / 2
    const r1 = k % 2 ? r : R, r2 = k % 2 ? R : r
    tri.push([Math.cos(a1) * r1, Math.sin(a1) * r1, Math.cos(a2) * r2, Math.sin(a2) * r2])
  }
  for (let i = 0; i < n; i++) {
    const t = tri[Math.floor(rnd() * 10)]
    let a = rnd(), b = rnd()
    if (a + b > 1) { a = 1 - a; b = 1 - b }
    const edge = rnd() < 0.35
    const x = edge ? t[0] + (t[2] - t[0]) * rnd() : t[0] * a + t[2] * b
    const y = edge ? t[1] + (t[3] - t[1]) * rnd() : t[1] * a + t[3] * b
    out[i * 3] = x
    out[i * 3 + 1] = y
    out[i * 3 + 2] = (rnd() - 0.5) * (edge ? 0.05 : 0.3) * (1 - Math.hypot(x, y) / R)
  }
  return out
}

/** Text sampled from a canvas in the page's display font. Returns positions + the text's size in world units. */
export function text(n, str, font, upper) {
  const out = new Float32Array(n * 3)
  const s = upper ? str.toUpperCase() : str
  const cv = document.createElement('canvas')
  const ctx = cv.getContext('2d')
  const px = 180
  // Match SitePage's --display-track so dot letters register with the footer outline.
  const track = upper ? 0.01 : font.serif ? -0.012 : -0.035
  ctx.font = `${font.weight} ${px}px "${font.name}", sans-serif`
  ctx.letterSpacing = `${track * px}px`
  const w = Math.ceil(ctx.measureText(s).width) + 40
  cv.width = Math.min(4096, w)
  cv.height = Math.round(px * 1.3)
  const fit = Math.min(1, (cv.width - 40) / Math.max(1, w - 40))
  ctx.font = `${font.weight} ${Math.round(px * fit)}px "${font.name}", sans-serif`
  ctx.letterSpacing = `${track * px * fit}px`
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  // The footer outline is a 1.05 line-height box, and its ink is not centred in that box:
  // the baseline sits at half-leading + font ascent. Measure that offset (as a fraction
  // of the box height, positive down) so Stage can register the dots on the outline
  // instead of centring them in the box, which left them visibly above it.
  ctx.textBaseline = 'alphabetic'
  const tm = ctx.measureText(s)
  const em = Math.round(px * fit), line = 1.05 * em
  const fA = tm.fontBoundingBoxAscent ?? em * 0.8, fD = tm.fontBoundingBoxDescent ?? em * 0.2
  const baseline = (line - (fA + fD)) / 2 + fA
  const inkCentre = baseline + ((tm.actualBoundingBoxDescent || 0) - (tm.actualBoundingBoxAscent || 0)) / 2
  const dy = (inkCentre - line / 2) / line
  ctx.textBaseline = 'middle'
  ctx.fillText(s, cv.width / 2, cv.height / 2)
  const img = ctx.getImageData(0, 0, cv.width, cv.height).data
  const pts = []
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9
  for (let y = 0; y < cv.height; y += 2)
    for (let x = 0; x < cv.width; x += 2)
      if (img[(y * cv.width + x) * 4 + 3] > 120) { pts.push(x, y); if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y }
  const count = pts.length / 2
  if (!count) return null
  const scale = 6.2 / Math.max(1, maxX - minX)
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2
  for (let i = 0; i < n; i++) {
    const k = Math.floor(rnd() * count)
    out[i * 3] = (pts[k * 2] - cx) * scale + (rnd() - 0.5) * 0.012
    out[i * 3 + 1] = -(pts[k * 2 + 1] - cy) * scale + (rnd() - 0.5) * 0.012
    out[i * 3 + 2] = (rnd() - 0.5) * 0.18
  }
  return { pos: out, w: 6.2, h: (maxY - minY) * scale, dy }
}

/** Where every dot starts before the intro assembles it. */
export function scatter(n, r = 9) {
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1)
    const rr = r * (0.6 + rnd() * 0.8)
    out[i * 3] = rr * Math.sin(ph) * Math.cos(th)
    out[i * 3 + 1] = rr * Math.sin(ph) * Math.sin(th)
    out[i * 3 + 2] = rr * Math.cos(ph)
  }
  return out
}
