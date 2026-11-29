import '@fontsource/bebas-neue/400.css'
import '@fontsource-variable/inter/wght.css'
import './globals.css'
import { CSP, ROBOTS_CONTENT } from '@/lib/constants'
import { buildTheme } from '../../scripts/lib/theme.mjs'

export const metadata = {
  title: 'Boro Websites — mock concepts',
  referrer: 'no-referrer',
  formatDetection: { telephone: false, address: false, email: false },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

// Boro house colours for pages that aren't a mock (root, 404).
const boro = buildTheme('#001344', '#B9832D')

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {process.env.NODE_ENV === 'production' && <meta httpEquiv="Content-Security-Policy" content={CSP} />}
        <meta name="robots" content={ROBOTS_CONTENT} />
      </head>
      <body style={boro.cssVars}>{children}</body>
    </html>
  )
}
