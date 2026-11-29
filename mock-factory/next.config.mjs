import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

/**
 * Build ID = hash of the TEMPLATE CODE (not the mock data). Next.js writes the
 * build ID into every page, so a random one would make every page "change" on
 * every build. With this, editing one mock's JSON changes only that mock's page.
 */
function templateHash() {
  const h = crypto.createHash('sha256')
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(dir, e.name)
      if (e.isDirectory()) walk(p)
      else h.update(p).update(fs.readFileSync(p))
    }
  }
  walk('src')
  for (const f of ['scripts/lib/theme.mjs', 'tailwind.config.js', 'postcss.config.mjs', 'package-lock.json', 'next.config.mjs']) {
    if (fs.existsSync(f)) h.update(f).update(fs.readFileSync(f))
  }
  return h.digest('hex').slice(0, 16)
}

/**
 * Static export: every valid mocks/<slug>.json becomes out/<slug>/index.html.
 * No server, no API routes, no image optimiser — Vercel just serves files.
 */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  // This package has no ESLint config of its own; validation lives in scripts/.
  eslint: { ignoreDuringBuilds: true },
  generateBuildId: async () => `t-${templateHash()}`,
}

export default nextConfig
