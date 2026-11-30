/**
 * Logo clean-up for the template, so a screenshot logo blends into the page instead of
 * sitting there as a pasted rectangle.
 *
 *  1. Already transparent (PNG/SVG with alpha)  → kept as it is ("alpha").
 *  2. On a plain or softly textured background  → the background is keyed out: its colour is
 *     read from the image border, every pixel gets alpha by its distance from that colour
 *     (Otsu split between background and logo), specks are dropped, edge colours are
 *     cleaned of the background tint ("keyed").
 *  3. On a busy photo background                → left as is and shown as a neat badge ("badge").
 *
 * Also measures the logo's lightness (luma 0–1), so the page can pick: original colours where
 * they contrast, or a one-colour version (ink on light surfaces, white on dark ones).
 */
import sharp from 'sharp'

const lum = (r, g, b) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255

function otsu(values, max) {
  const bins = 256, hist = new Float64Array(bins)
  for (const v of values) hist[Math.min(bins - 1, Math.floor((v / max) * bins))]++
  const total = values.length
  let sum = 0
  for (let i = 0; i < bins; i++) sum += i * hist[i]
  let sumB = 0, wB = 0, best = 0, th = 0
  for (let i = 0; i < bins; i++) {
    wB += hist[i]; if (!wB) continue
    const wF = total - wB; if (!wF) break
    sumB += i * hist[i]
    const mB = sumB / wB, mF = (sum - sumB) / wF
    const between = wB * wF * (mB - mF) ** 2
    if (between > best) { best = between; th = i }
  }
  return ((th + 0.5) / bins) * max
}

/** Remove connected specks smaller than `min` pixels (alpha > 0.5 = solid). */
function despeck(alpha, W, H, min) {
  const seen = new Uint8Array(W * H)
  const stack = []
  for (let s = 0; s < W * H; s++) {
    if (seen[s] || alpha[s] < 128) continue
    const comp = []
    stack.push(s); seen[s] = 1
    while (stack.length) {
      const p = stack.pop(); comp.push(p)
      const x = p % W, y = (p - x) / W
      for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) {
        if (q >= 0 && !seen[q] && alpha[q] >= 128) { seen[q] = 1; stack.push(q) }
      }
    }
    if (comp.length < min) for (const p of comp) {
      alpha[p] = 0
      // and the soft rim around it
      const x = p % W, y = (p - x) / W
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx, yy = y + dy
        if (xx >= 0 && yy >= 0 && xx < W && yy < H && alpha[yy * W + xx] < 128) alpha[yy * W + xx] = 0
      }
    }
  }
}

export async function processLogo(src, dest, { height = 160 } = {}) {
  const { data, info } = await sharp(src, { failOn: 'none' }).rotate().ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const W = info.width, H = info.height, N = W * H
  const px = Buffer.from(data)
  let mode = 'alpha'

  let clear = 0
  for (let i = 0; i < N; i++) if (px[i * 4 + 3] < 16) clear++
  if (clear / N < 0.06) {
    // Opaque screenshot: try to key out the background.
    const border = []
    const b = Math.max(1, Math.round(Math.min(W, H) * 0.02))
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (x >= b && y >= b && x < W - b && y < H - b) continue
      border.push(y * W + x)
    }
    const med = [0, 1, 2].map((c) => { const v = border.map((p) => px[p * 4 + c]).sort((a, z) => a - z); return v[v.length >> 1] })
    const dist = new Float32Array(N)
    for (let i = 0; i < N; i++) dist[i] = Math.hypot(px[i * 4] - med[0], px[i * 4 + 1] - med[1], px[i * 4 + 2] - med[2])
    const bd = border.map((p) => dist[p]).sort((a, z) => a - z)
    const d90 = bd[Math.floor(bd.length * 0.9)]
    const th = Math.max(otsu(dist, 442), d90 * 1.5 + 12)
    let fg = 0
    for (let i = 0; i < N; i++) if (dist[i] > th) fg++
    const frac = fg / N
    if (d90 <= 70 && frac > 0.01 && frac < 0.7) {
      mode = 'keyed'
      const soft = Math.max(10, th * 0.18)
      const alpha = new Uint8Array(N)
      for (let i = 0; i < N; i++) alpha[i] = Math.round(255 * Math.min(1, Math.max(0, (dist[i] - (th - soft)) / (2 * soft))))
      despeck(alpha, W, H, Math.max(16, Math.round(N * 0.00035)))
      for (let i = 0; i < N; i++) {
        const a = alpha[i] / 255
        if (a > 0 && a < 1) {
          // undo the background bleed in edge pixels
          for (let c = 0; c < 3; c++) px[i * 4 + c] = Math.max(0, Math.min(255, Math.round((px[i * 4 + c] - (1 - a) * med[c]) / a)))
        }
        px[i * 4 + 3] = alpha[i]
      }
    } else {
      mode = 'badge'
    }
  }

  // Lightness of the visible logo, and its tight bounding box.
  let lw = 0, ls = 0, x0 = W, y0 = H, x1 = -1, y1 = -1
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, a = px[i * 4 + 3]
    if (a < 24) continue
    lw += a; ls += a * lum(px[i * 4], px[i * 4 + 1], px[i * 4 + 2])
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y
  }
  const luma = lw ? ls / lw : 0.5
  let img = sharp(px, { raw: { width: W, height: H, channels: 4 } })
  if (mode !== 'badge' && x1 > x0 && y1 > y0) {
    const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.01)
    const left = Math.max(0, x0 - pad), top = Math.max(0, y0 - pad)
    img = img.extract({ left, top, width: Math.min(W - left, x1 - x0 + 1 + 2 * pad), height: Math.min(H - top, y1 - y0 + 1 + 2 * pad) })
  } else if (mode === 'badge') {
    img = sharp(await img.png().toBuffer()).trim({ threshold: 12 })
  }
  const out = await sharp(await img.png().toBuffer())
    .resize({ height, withoutEnlargement: true, fit: 'inside' })
    .webp({ quality: 92, alphaQuality: 100, effort: 5 })
    .toFile(dest)
  return { width: out.width, height: out.height, mode, luma: Math.round(luma * 100) / 100 }
}
