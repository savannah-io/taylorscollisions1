import { ArrowRight } from './icons'
import { ctaHref } from '@/lib/format'

/**
 * Bento grid in the Taylor's ServiceGrid style. The first service gets the big
 * tile when the count makes a clean grid (3, 5 or 6); 4 becomes a 2×2.
 */
export default function Services({ m }) {
  const list = m.services
  const n = list.length
  const bento = n === 3 || n === 5 || n === 6
  const gridCols = n === 4 ? 'md:grid-cols-2' : 'md:grid-cols-3'

  return (
    <section id="services" className="wash grain grain-light relative overflow-hidden py-20 sm:py-28" aria-labelledby="services-title">
      <div className="wrap relative">
        <div className="reveal mx-auto mb-12 max-w-3xl text-center">
          <p className="eyebrow text-accent-on-light">{m.businessName}</p>
          <h2 id="services-title" className="display mt-3 text-[clamp(2.75rem,8vw,5.25rem)] text-ink">{m.servicesTitle}</h2>
        </div>

        <div className={`mx-auto grid max-w-6xl grid-cols-1 gap-4 ${gridCols}`}>
          {list.map((s, i) => {
            const big = bento && i === 0
            const wideLast = n === 5 && i === 4
            return (
              <article
                key={s.name}
                className={`reveal card group flex flex-col ${big ? 'justify-between p-7 md:col-span-2 md:row-span-2 md:min-h-[320px] md:p-10' : 'p-7'} ${wideLast ? 'md:col-span-2' : ''}`}
              >
                <div>
                  <span className={`display block text-accent-on-light ${big ? 'text-5xl' : 'text-3xl'}`}>{String(i + 1).padStart(2, '0')}</span>
                  <h3 className={`mt-4 font-extrabold uppercase tracking-tight text-ink ${big ? 'text-2xl sm:text-3xl' : 'text-base'}`}>{s.name}</h3>
                  {s.blurb && <p className={`mt-2.5 leading-relaxed text-primary-900/65 ${big ? 'max-w-md text-base' : 'text-[0.94rem]'}`}>{s.blurb}</p>}
                </div>
                {big && m.cta.target !== 'services' && (
                  <a href={ctaHref(m.cta.target)} className="mt-8 inline-flex w-fit items-center gap-2 border-b-2 border-accent pb-0.5 text-sm font-extrabold uppercase tracking-wider text-accent-on-light transition-[gap] duration-200 hover:gap-3">
                    {m.cta.text} <ArrowRight className="h-4 w-4" />
                  </a>
                )}
                <span className="card-bar" aria-hidden />
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
