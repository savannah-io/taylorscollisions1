import { MOCK_FOOTER_LINE } from '@/lib/constants'

/** The bare root of the mocks site. Deliberately lists nothing. */
export default function Root() {
  return (
    <main className="hero-fallback grain flex min-h-[100svh] items-center justify-center px-6 text-center text-white">
      <div>
        <p className="eyebrow text-accent-on-dark">Boro Websites</p>
        <h1 className="display mt-3 text-6xl">Mock concepts</h1>
        <p className="mx-auto mt-4 max-w-sm text-white/70">Each concept lives at its own private link. There’s nothing to browse here.</p>
        <p className="mt-10 text-xs text-white/50">{MOCK_FOOTER_LINE}</p>
      </div>
    </main>
  )
}
