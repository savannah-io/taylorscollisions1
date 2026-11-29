import { Quote, Stars } from './icons'

/** Only rendered when the JSON holds REAL reviews. Nothing here is generated. */
export default function Reviews({ m }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary-800 via-primary-700 to-primary-800 py-20 sm:py-24" aria-labelledby="reviews-title">
      <div className="pointer-events-none absolute left-1/4 top-1/4 h-[30rem] w-[30rem] rounded-full bg-white/10 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-[24rem] w-[24rem] rounded-full bg-accent/15 blur-3xl" aria-hidden />
      <div className="wrap relative">
        <div className="reveal mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-accent-on-dark">Customer reviews</p>
            <h2 id="reviews-title" className="display mt-3 text-[clamp(2.6rem,7vw,4.75rem)] text-white">What customers say</h2>
          </div>
          {m.rating !== null && (
            <div className="flex items-center gap-4 rounded-2xl bg-white/[0.08] px-5 py-4 ring-1 ring-white/15 backdrop-blur-sm">
              <span className="display text-5xl text-white">{m.rating.toFixed(1)}</span>
              <span className="flex flex-col gap-1">
                <Stars rating={m.rating} className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
                  Google rating{m.reviewCount !== null ? ` · ${m.reviewCount}+ reviews` : ''}
                </span>
              </span>
            </div>
          )}
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {m.reviews.map((r, i) => (
            <figure key={i} className="reveal flex flex-col rounded-2xl border border-white/10 bg-white/[0.07] p-7 backdrop-blur-sm">
              <Quote className="h-7 w-7 text-accent-on-dark" />
              <blockquote className="mt-4 flex-1 text-[0.98rem] leading-relaxed text-white/90">{r.text}</blockquote>
              {r.author && (
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-bold text-on-accent">{r.author[0]}</span>
                  <span className="text-sm font-semibold text-white">{r.author}</span>
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
