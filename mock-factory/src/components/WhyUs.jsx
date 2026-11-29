import { Check } from './icons'

/**
 * Three short points. Prospect-specific when Muse supplies whyUs; otherwise the
 * Boro defaults, which describe what THIS SITE does (true for the offer) —
 * never a claim about the business — and the heading says so.
 */
export default function WhyUs({ m }) {
  const { items, isDefault } = m.whyUs
  const eyebrow = isDefault ? 'Why this site works' : 'Why choose us'
  const title = isDefault ? 'Built to bring you customers' : `Why ${m.businessName}`

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-ink via-primary-900 to-ink py-20 sm:py-24" aria-labelledby="why-title">
      <div className="stripes absolute inset-0 opacity-[0.05]" aria-hidden />
      <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-accent/15 blur-3xl" aria-hidden />
      <div className="wrap relative">
        <div className="reveal mb-12 text-center">
          <p className="eyebrow text-accent-on-dark">{eyebrow}</p>
          <h2 id="why-title" className="display mt-3 text-[clamp(2.4rem,6.5vw,4.5rem)] text-white text-balance">{title}</h2>
        </div>
        <ul className={`mx-auto grid max-w-5xl gap-4 ${items.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'} ${items.length === 4 ? 'lg:grid-cols-4' : ''}`}>
          {items.map((t) => (
            <li key={t} className="reveal flex items-start gap-4 rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/10 backdrop-blur-sm md:flex-col md:items-center md:text-center">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-on-accent shadow-[0_12px_30px_-10px_rgb(var(--accent)/0.7)]">
                <Check className="h-5 w-5" />
              </span>
              <span className="display pt-2 text-[1.6rem] leading-[1.02] text-white md:pt-0">{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
