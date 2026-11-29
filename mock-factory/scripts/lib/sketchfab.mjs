/** Sketchfab API helpers shared by stockpile-add / stockpile-fetch. Zero deps. */
// The brief allows exactly these: CC0, CC-BY, and Sketchfab's Free Standard licence.
export const ALLOWED = { cc0: 'CC0 Public Domain', by: 'CC Attribution 4.0', 'free-st': 'Sketchfab Free Standard' }

export function parseUid(input) {
  const m = String(input || '').match(/([0-9a-f]{32})(?:[/?#]|$)/i)
  return m ? m[1].toLowerCase() : null
}

export async function getModel(uid) {
  const res = await fetch(`https://api.sketchfab.com/v3/models/${uid}`)
  if (res.status === 404) throw new Error(`Sketchfab has no public model ${uid}`)
  if (!res.ok) throw new Error(`Sketchfab API returned ${res.status}`)
  return res.json()
}

/** Plain-English licence verdict. */
export function licenceVerdict(m) {
  const slug = m.license?.slug
  const label = m.license?.label || 'unknown licence'
  if (!m.isDownloadable) return { ok: false, why: 'it is not a free download on Sketchfab (paid or view-only models are never used)' }
  if (!(slug in ALLOWED)) {
    const reason = /nc/i.test(slug || '') ? 'it forbids commercial use' : /nd/i.test(slug || '') ? 'it forbids modified copies' : /sa/i.test(slug || '') ? 'share-alike terms are not on the approved list' : 'only CC0, CC-BY and Sketchfab Free Standard are approved'
    return { ok: false, why: `its licence is "${label}" — ${reason}` }
  }
  return { ok: true, slug, label }
}

export function attributionFor(m) {
  const title = m.name.trim()
  const author = m.user?.displayName || m.user?.username
  if (m.license?.slug === 'cc0') return `"${title}" by ${author} on Sketchfab — CC0 Public Domain (no attribution required).`
  if (m.license?.slug === 'free-st') return `"${title}" by ${author} on Sketchfab — Sketchfab Free Standard licence.`
  return `"${title}" (${m.viewerUrl}) by ${author} (${m.user?.profileUrl}) is licensed under Creative Commons Attribution 4.0 (http://creativecommons.org/licenses/by/4.0/).`
}
