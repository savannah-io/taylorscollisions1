/**
 * Non-negotiable safety strings (brief Part 4). They live in code — not in a
 * config file — so editing JSON can never remove them. scripts/finish.mjs
 * checks every built page for them and unpublishes any page that lacks them.
 */
export const MOCK_FOOTER_LINE = 'Free mock concept by Boro Websites — not a live website.'
export const ROBOTS_CONTENT = 'noindex, nofollow, noarchive'
export const DEMO_MESSAGE_TITLE = 'This is a mock concept'

// Same policy as the Vercel header in vercel.json (minus frame-ancestors,
// which browsers ignore in a <meta>). form-action 'none' + connect-src 'self'
// means the browser itself refuses to send form data anywhere.
export const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' data: blob:",
  "worker-src 'self' blob:",
  "form-action 'none'",
  "base-uri 'none'",
  "object-src 'none'",
  // A real Google Map (footer "Visit" card) is an iframe — the only third-party content allowed.
  "frame-src https://www.google.com https://maps.google.com",
].join('; ')
