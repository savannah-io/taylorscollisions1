'use client'
/** The call-to-action band under the hero (brand ground). The stage's ring of dots orbits the title. */
import { motion } from 'framer-motion'
import { Title, Arrow, Section } from './ui'

export default function CtaBand({ m }) {
  const { site, phone } = m
  const c = site.ctaBand
  return (
    <Section m={m} area="ctaBand" form="ring" className="py-24 sm:py-32 text-center">
      <div className="container z-content">
        <div className="relative max-w-4xl mx-auto">
          <div className="absolute -inset-x-6 sm:-inset-x-28 -inset-y-16 sm:-inset-y-20 pointer-events-none" data-stage-box data-stage-dim="0.55" aria-hidden />
          {c.kicker && <motion.p className="eyebrow mb-7 justify-center" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>{c.kicker}</motion.p>}
          <Title lines={c.title} accent={Boolean(site.fonts.accent)} hlClass="text-hl" className="font-display text-fg h-section mb-10" />
          <motion.div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 justify-center items-stretch sm:items-center max-w-xs sm:max-w-none mx-auto" initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2, duration: 0.8 }}>
            {phone && c.callLabel && <a href={`tel:${phone.tel}`} className="btn-cta btn-cta-light">{c.callLabel}</a>}
            <a href={site.hero.primaryCta?.href || '#schedule'} className="btn-cta btn-cta-ghost">{c.bookLabel}<Arrow /></a>
          </motion.div>
        </div>
      </div>
    </Section>
  )
}
