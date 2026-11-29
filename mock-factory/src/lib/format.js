export const telHref = (phone) => (phone ? `tel:${phone.tel}` : null)
export const mapsHref = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
export const ctaHref = (target) => ({ quote: '#quote', services: '#services', visit: '#visit' })[target] || '#quote'

/** Headline size class from length, so short and long headlines both land. */
export function headlineSize(text) {
  const n = text.length
  if (n <= 14) return 'hl-xl'
  if (n <= 26) return 'hl-lg'
  if (n <= 44) return 'hl-md'
  return 'hl-sm'
}

/** Split off the last word so it can carry the accent colour. */
export function splitLastWord(text) {
  const t = text.trim()
  const i = t.lastIndexOf(' ')
  return i === -1 ? ['', t] : [t.slice(0, i), t.slice(i + 1)]
}

/** One-letter SVG favicon in the mock's own colours. */
export function faviconDataUri(name, theme) {
  const letter = (name.match(/[A-Za-z0-9]/)?.[0] || '•').toUpperCase()
  const bg = theme.swatch.accent
  const fg = theme.swatch.onAccent
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${bg}"/><text x="32" y="45" font-family="Impact,Arial Narrow,sans-serif" font-size="38" font-weight="700" text-anchor="middle" fill="${fg}">${letter}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
