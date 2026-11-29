'use client'
/** Services: editorial header + a bento of tilt cards (first service featured). Lattice of dots behind. */
import { motion } from 'framer-motion'
import { Icon } from './icons'
import { Title, TiltCard, Arrow } from './ui'

function ServiceGrid({ services, featuredLabel, featuredHref }) {
  const n = services.length
  const bento = n === 3 || n === 5 || n === 6
  return (
    <div className={`grid grid-cols-1 ${n === 4 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-4`}>
      {services.map((service, i) => {
        const large = bento && i === 0
        const wideLast = n === 5 && i === 4
        return (
          <motion.div key={service.name} className={`${large ? 'md:col-span-2 md:row-span-2' : ''} ${wideLast ? 'md:col-span-2' : ''}`}
            initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ delay: (i % 3) * 0.08, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
            <TiltCard className={`group h-full card-light rounded-[1.4rem] overflow-hidden ${large ? 'p-8 md:p-11 flex flex-col justify-between min-h-[340px]' : 'p-7'}`} max={large ? 4 : 7}>
              <div className="relative">
                <div className="flex items-start justify-between mb-8">
                  <span className={`grid place-items-center rounded-full text-primary-600 ${large ? 'w-14 h-14' : 'w-11 h-11'}`} style={{ background: 'rgb(var(--p-500) / .08)', boxShadow: 'inset 0 0 0 1px rgb(var(--p-500) / .18)' }}>
                    <Icon name={service.icon} className={large ? 'w-7 h-7' : 'w-5 h-5'} strokeWidth={1.5} />
                  </span>
                  <span className="label text-primary-900/40">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3 className={`font-display text-primary-950 mb-3 ${large ? 'text-[clamp(2rem,3.4vw,3rem)]' : 'text-[1.45rem]'}`}>{service.name}</h3>
                {service.blurb && <p className={`text-primary-950/60 leading-relaxed ${large ? 'text-base max-w-md' : 'text-[0.94rem]'}`}>{service.blurb}</p>}
              </div>
              {large && featuredLabel && (
                <a href={featuredHref} className="relative mt-10 link-u label text-primary-700 self-start">{featuredLabel}<Arrow className="w-4 h-4" /></a>
              )}
              <span className="absolute left-7 right-7 bottom-0 h-px bg-primary-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" aria-hidden />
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
    <section id="services" className="relative overflow-hidden sec-light py-24 sm:py-32" data-stage="lattice" data-tone="light">
      <div className="container z-content">
        <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-12 sm:mb-16">
          <div className="lg:col-span-7">
            {s.eyebrow && <p className="eyebrow text-primary-700 mb-6">{s.eyebrow}</p>}
            <Title lines={[s.title]} accent={Boolean(m.site.fonts.accent)} hlClass="text-primary-600" className="font-display text-primary-950 h-section" />
          </div>
          {s.text && (
            <motion.p className="lg:col-span-5 lede text-primary-950/65 lg:pb-3" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15, duration: 0.9 }}>{s.text}</motion.p>
          )}
        </div>
        <ServiceGrid services={m.site.services} featuredLabel={s.featuredLabel} featuredHref={m.site.hero.primaryCta?.href || '#schedule'} />
        {s.button && (
          <div className="mt-12 flex justify-center">
            <a href={s.button.href} target="_blank" rel="noopener noreferrer" className="btn-cta btn-cta-ink">{s.button.label}<Arrow /></a>
          </div>
        )}
      </div>
    </section>
  )
}
