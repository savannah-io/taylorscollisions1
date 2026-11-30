'use client'
/** Services: editorial header + a bento of tilt cards (first service featured). Lattice of dots behind. */
import { motion } from 'framer-motion'
import { Icon } from './icons'
import { Title, TiltCard, Arrow, Section } from './ui'

function ServiceGrid({ services, featuredLabel, featuredHref, ctaLabel }) {
  const n = services.length
  const bento = n === 3 || n === 5 || n === 6
  return (
    <div className={`grid grid-cols-1 ${n === 4 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-3 sm:gap-4`}>
      {services.map((service, i) => {
        const large = bento && i === 0
        const wideLast = n === 5 && i === 4
        const photo = service.image
        return (
          <motion.div key={service.name} className={`${large ? 'md:col-span-2 md:row-span-2' : ''} ${wideLast ? 'md:col-span-2' : ''}`}
            initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ delay: (i % 3) * 0.08, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
            <TiltCard as="a" href={featuredHref} aria-label={`${service.name}${service.price ? ` — ${service.price}` : ''}: book`} className={`group h-full overflow-hidden flex flex-col ${photo ? 'card-photo tone-dark' : 'card'} ${large ? 'p-7 sm:p-10 justify-between min-h-[340px] md:min-h-[420px]' : photo ? 'p-6 sm:p-7 min-h-[300px] justify-end' : 'p-6 sm:p-7'}`} max={large ? 4 : 7}>
              {photo && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.src} alt="" width={photo.width} height={photo.height} loading="lazy" className="card-photo__img" />
                  <span className="card-photo__shade" aria-hidden />
                </>
              )}
              <div className={`relative flex-1 ${photo ? 'flex flex-col justify-end' : ''}`}>
                <div className={`flex items-start justify-between gap-4 ${photo ? 'absolute top-0 inset-x-0' : 'mb-7 sm:mb-9'}`}>
                  {photo ? <span /> : <span className={`icon-chip shrink-0 ${large ? 'w-14 h-14' : 'w-11 h-11'}`}><Icon name={service.icon} className={large ? 'w-7 h-7' : 'w-5 h-5'} strokeWidth={1.4} /></span>}
                  {service.price
                    ? <span className="font-display text-hl text-right leading-none pt-1" style={{ fontSize: `calc(${large ? '1.6rem' : '1.3rem'} * var(--display-scale, 1))` }}>{service.price}</span>
                    : <span className="label text-fg/35 pt-1">{String(i + 1).padStart(2, '0')}</span>}
                </div>
                <h3 className={`font-display text-fg mb-3 ${large ? '' : 'h-card'}`} style={large ? { fontSize: 'calc(clamp(2rem, 3.4vw, 3rem) * var(--display-scale, 1))' } : undefined}>{service.name}</h3>
                {service.blurb && <p className={`text-fg/70 leading-relaxed ${large ? 'text-[1.05rem] max-w-md' : 'text-[1rem]'}`}>{service.blurb}</p>}
              </div>
              <span className={`relative mt-7 label text-hl inline-flex items-center gap-2 self-start ${large ? '' : 'opacity-80 group-hover:opacity-100 transition-opacity'}`}>
                {large && featuredLabel ? featuredLabel : ctaLabel}<Arrow className="w-4 h-4 transition-transform duration-500 group-hover:translate-x-1" />
              </span>
            </TiltCard>
          </motion.div>
        )
      })}
    </div>
  )
}

export default function ServicesSection({ m }) {
  const s = m.site.servicesSection
  return (
    <Section m={m} area="services" id="services" form="lattice" className="py-24 sm:py-32">
      <div className="container z-content">
        <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-12 sm:mb-16">
          <div className="lg:col-span-7">
            {s.eyebrow && <p className="eyebrow mb-6">{s.eyebrow}</p>}
            <Title lines={[s.title]} accent={Boolean(m.site.fonts.accent)} hlClass="text-hl" className="font-display text-fg h-section" />
          </div>
          {s.text && <motion.p className="lg:col-span-5 lede text-fg/75 lg:pb-3" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15, duration: 0.9 }}>{s.text}</motion.p>}
        </div>
        <ServiceGrid services={m.site.services} featuredLabel={s.featuredLabel} featuredHref={m.site.hero.primaryCta?.href || '#schedule'} ctaLabel={m.site.hero.primaryCta?.label || 'Book'} />
        {s.button && <div className="mt-12 flex justify-center"><a href={s.button.href} target="_blank" rel="noopener noreferrer" className="btn-cta btn-cta-ghost">{s.button.label}<Arrow /></a></div>}
      </div>
    </Section>
  )
}
