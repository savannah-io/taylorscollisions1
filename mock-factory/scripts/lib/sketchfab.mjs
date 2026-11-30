/** Sketchfab API helpers shared by stockpile-add / stockpile-fetch. Zero deps. */
import fs from 'node:fs'
import path from 'node:path'

// Exactly these (mock-factory/CLAUDE.md hard rule): CC0 and CC-BY 4.0. Both allow commercial use.
export const ALLOWED = { cc0: 'CC0 Public Domain', by: 'CC Attribution 4.0' }
// Bigger models are refused: they're slow to download and add nothing as 40,000 dots.
export const MAX_FACES = 300000

export function parseUid(input) {
  const m = String(input || '').match(/([0-9a-f]{32})(?:[/?#]|$)/i)
  return m ? m[1].toLowerCase() : null
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** fetch() that waits and retries when Sketchfab says "too many requests" (HTTP 429). */
async function politeFetch(url, init) {
  let wait = 5000
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, init)
    if (res.status !== 429) return res
    const ra = Number(res.headers.get('retry-after'))
    await sleep(Number.isFinite(ra) && ra > 0 ? ra * 1000 : wait)
    wait = Math.min(wait * 2, 60000)
  }
  throw new Error('Sketchfab kept answering "too many requests" (HTTP 429); try again in a few minutes')
}

export async function getModel(uid) {
  const res = await politeFetch(`https://api.sketchfab.com/v3/models/${uid}`)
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
    const reason = /nc/i.test(slug || '') ? 'it forbids commercial use' : /nd/i.test(slug || '') ? 'it forbids modified copies' : /sa/i.test(slug || '') ? 'share-alike terms are not on the approved list' : 'only CC0 and CC-BY are approved'
    return { ok: false, why: `its licence is "${label}" — ${reason}` }
  }
  if ((m.faceCount || 0) > MAX_FACES) return { ok: false, why: `it is too heavy (${m.faceCount.toLocaleString('en')} faces; the limit is ${MAX_FACES.toLocaleString('en')}). Pick a lighter model` }
  return { ok: true, slug, label }
}

export function attributionFor(m) {
  const title = m.name.trim()
  const author = m.user?.displayName || m.user?.username
  if (m.license?.slug === 'cc0') return `"${title}" by ${author} on Sketchfab — CC0 Public Domain (no attribution required).`
  return `"${title}" (${m.viewerUrl}) by ${author} (${m.user?.profileUrl}) is licensed under Creative Commons Attribution 4.0 (http://creativecommons.org/licenses/by/4.0/).`
}

/**
 * Download a model's source file into `dir` (a temp folder outside the repo): the .glb when
 * Sketchfab offers one, else the glTF .zip. The token travels only in the Authorization header;
 * it is never logged or written anywhere. Returns the file path.
 */
export async function downloadModel(uid, token, dir) {
  const res = await politeFetch(`https://api.sketchfab.com/v3/models/${uid}/download`, { headers: { Authorization: `Token ${token}` } })
  if (res.status === 401 || res.status === 403) throw new Error('Sketchfab rejected the token (check the SKETCHFAB_API_TOKEN secret)')
  if (!res.ok) throw new Error(`the download API returned ${res.status}`)
  const links = await res.json()
  const pick = links.glb?.url ? { url: links.glb.url, name: 'source.glb' } : links.gltf?.url ? { url: links.gltf.url, name: 'source.zip' } : null
  if (!pick) throw new Error('Sketchfab offers no .glb or .gltf download for this model')
  const file = await fetch(pick.url)
  if (!file.ok) throw new Error(`the file download returned ${file.status}`)
  const dest = path.join(dir, pick.name)
  fs.writeFileSync(dest, Buffer.from(await file.arrayBuffer()))
  return dest
}
