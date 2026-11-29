'use client'
/** Ported from Taylor's "SERVICES OVERVIEW" section + ServiceGrid.tsx (bento grid, first service featured). */
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import { ArrowRightIcon } from '@heroicons/react/24/solid'
import { Icon } from './icons'
import StripeDivider from './StripeDivider'

const AmbientField = dynamic(() => import('./AmbientField'), { ssr: false, loading: () => null })

function ServiceGrid({ services, featuredLabel, featuredHref }) {
  const n = services.length
  const bento = n === 3 || n === 5 || n === 6
  return (
    <div className={`grid grid-cols-1 ${n === 4 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-4 max-w-6xl mx-auto`}>
      {services.map((service, i) => {
        const large = bento && i === 0
        const wideLast = n === 5 && i === 4
        return (
          <motion.div
            key={service.name}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.07, duration: 0.4 }}
            className={`group relative bg-white border-2 border-gray-100 hover:border-primary-500 rounded-2xl transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${large ? 'md:col-span-2 md:row-span-2 p-7 md:p-10 flex flex-col justify-between min-h-[320px]' : 'p-7'} ${wideLast ? 'md:col-span-2' : ''}`}
          >
            <div>
              <div className={`text-primary-600 mb-5 ${large ? 'w-14 h-14' : 'w-9 h-9'}`}>
                <Icon name={service.icon} className="w-full h-full" strokeWidth={1.5} />
              </div>
              <h3 className={`font-black tracking-tight text-gray-900 uppercase mb-3 ${large ? 'text-3xl' : 'text-base'}`}>{service.name}</h3>
              {service.blurb && <p className={`text-gray-500 leading-relaxed ${large ? 'text-base max-w-sm' : 'text-sm'}`}>{service.blurb}</p>}
            </div>
            {large && featuredLabel && (
              <div className="mt-8">
                <a href={featuredHref} className="inline-flex items-center gap-2 text-primary-600 font-black text-sm tracking-wider uppercase border-b-2 border-primary-600 pb-0.5 group-hover:gap-3 transition-all duration-200">
                  {featuredLabel}
                </a>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 h-0.5 bg-primary-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 rounded-b-2xl origin-left" />
          </motion.div>
        )
      })}
    </div>
  )
}

export default function ServicesSection({ m }) {
  const s = m.site.servicesSection
  return (
    <>
      <StripeDivider />
      <section id="services" className="relative overflow-hidden bg-gradient-to-br from-primary-50/60 via-white to-primary-50/60 py-20 sm:py-28 grain">
        {m.site.effects.ambientField && <AmbientField tone="light" colors={m.site.theme.colors} />}
        <div className="container relative pt-2">
          <motion.div className="max-w-3xl mx-auto text-center mb-12" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="stat-label text-primary-600 mb-3 block">{s.eyebrow}</span>
            <h2 className="font-display text-primary-950 text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.88] mb-5">{s.title}</h2>
            {s.text && (
              <motion.p className="text-base sm:text-lg text-primary-900/70 leading-relaxed max-w-2xl mx-auto" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>{s.text}</motion.p>
            )}
          </motion.div>
          <ServiceGrid services={m.site.services} featuredLabel={s.featuredLabel} featuredHref={m.site.hero.primaryCta?.href || '#schedule'} />
          {s.button && (
            <div className="text-center mt-12">
              <motion.a href={s.button.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white px-8 py-3.5 rounded-xl font-semibold text-base transition-all duration-300 hover:shadow-xl hover:shadow-primary-500/30 group relative overflow-hidden" whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <span className="relative">{s.button.label}</span>
                <ArrowRightIcon className="w-5 h-5 relative group-hover:translate-x-1 transition-transform" />
              </motion.a>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
