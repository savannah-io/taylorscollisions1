'use client'
/** Ported from Taylor's "BOOKING" section. The calendar is a DEMO — it never sends anything. */
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import BookingCalendar from './BookingCalendar'

const AmbientField = dynamic(() => import('./AmbientField'), { ssr: false, loading: () => null })

export default function BookingSection({ m }) {
  const b = m.site.booking
  return (
    <section id="schedule" className="relative overflow-hidden bg-gradient-to-br from-primary-50/60 via-white to-primary-50/60 py-16 sm:py-24 grain">
      {m.site.effects.ambientField && <AmbientField tone="light" colors={m.site.theme.colors} />}
      <div className="container relative z-10">
        <div className="text-center mb-10">
          <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="inline-flex items-center gap-2 px-3.5 py-1.5 mb-4 rounded-full bg-primary-50 ring-1 ring-primary-200/70">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse" />
            <span className="stat-label text-primary-700">{b.eyebrow}</span>
          </motion.div>
          <motion.h2 initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="font-display text-primary-950 text-[clamp(2.25rem,6vw,4.5rem)] leading-[0.9] mb-4">
            {b.title[0]}{' '}
            {b.title[1] && (
              <span className="relative inline-block">
                <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-primary-700">{b.title[1]}</span>
                <span className="absolute -bottom-1 left-0 w-full h-2.5 bg-primary-200/60 -rotate-1" />
              </span>
            )}
          </motion.h2>
          {b.text && (
            <motion.p initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="text-base sm:text-lg text-primary-900/70 leading-relaxed max-w-xl mx-auto">{b.text}</motion.p>
          )}
        </div>
        <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-xl mx-auto">
          <BookingCalendar booking={b} phone={m.phone} businessName={m.businessName} />
        </motion.div>
      </div>
    </section>
  )
}
