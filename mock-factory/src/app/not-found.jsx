import { MOCK_FOOTER_LINE } from '@/lib/constants'

export const metadata = { title: 'Mock not available' }

export default function NotFound() {
  return (
    <main className="hero-fallback grain flex min-h-[100svh] items-center justify-center px-6 text-center text-white">
      <div>
        <p className="eyebrow text-accent-on-dark">Boro Websites</p>
        <h1 className="display mt-3 text-6xl">This mock isn’t available</h1>
        <p className="mx-auto mt-4 max-w-sm text-white/70">The concept at this link has been taken down or never existed.</p>
        <p className="mt-10 text-xs text-white/50">{MOCK_FOOTER_LINE}</p>
      </div>
    </main>
  )
}
