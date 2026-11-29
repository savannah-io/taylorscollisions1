import { MOCK_FOOTER_LINE } from '@/lib/constants'

export const metadata = { title: 'Mock not available' }

export default function NotFound() {
  return (
    <main className="flex min-h-[100svh] items-center justify-center px-6 text-center text-white" style={{ background: 'rgb(var(--hero-bg))' }}>
      <div>
        <p className="stat-label text-primary-200">Boro Websites</p>
        <h1 className="mt-3 text-5xl font-black uppercase tracking-tight">This mock isn’t available</h1>
        <p className="mx-auto mt-4 max-w-sm text-white/70">The concept at this link has been taken down or never existed.</p>
        <p className="mt-10 text-xs text-white/50">{MOCK_FOOTER_LINE}</p>
      </div>
    </main>
  )
}
