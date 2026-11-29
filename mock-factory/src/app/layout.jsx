import './globals.css'
import { CSP, ROBOTS_CONTENT } from '@/lib/constants'

export const metadata = {
  title: 'Boro Websites — mock concepts',
  referrer: 'no-referrer',
  formatDetection: { telephone: false, address: false, email: false },
}

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }

// Taylor's sky-navy values for pages that aren't a mock (root, 404).
const DEFAULT_VARS = {
  '--p-50': '240 249 255', '--p-100': '224 242 254', '--p-200': '186 230 253', '--p-300': '125 211 252', '--p-400': '56 189 248',
  '--p-500': '14 165 233', '--p-600': '2 132 199', '--p-700': '3 105 161', '--p-800': '7 89 133', '--p-900': '12 74 110',
  '--p-950': '8 47 73', '--hero-bg': '12 24 48', '--deep-bg': '6 18 31',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        {process.env.NODE_ENV === 'production' && <meta httpEquiv="Content-Security-Policy" content={CSP} />}
        <meta name="robots" content={ROBOTS_CONTENT} />
      </head>
      <body className="antialiased bg-white" style={DEFAULT_VARS} suppressHydrationWarning>{children}</body>
    </html>
  )
}
