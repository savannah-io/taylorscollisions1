import fs from 'node:fs'
import path from 'node:path'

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

