import fs from 'node:fs'
import path from 'node:path'

/** Reads what scripts/prepare.mjs produced. Build-time only. */
let cache = null
export function getMocks() {
  if (cache) return cache
  const file = path.join(process.cwd(), '.mockdata', 'mocks.json')
  cache = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []
  return cache
}
export function getMock(slug) {
  return getMocks().find((m) => m.slug === slug) ?? null
}
export function getBaseUrl() {
  const file = path.join(process.cwd(), '.mockdata', 'report.json')
  if (!fs.existsSync(file)) return ''
  return JSON.parse(fs.readFileSync(file, 'utf8')).baseUrl || ''
}
