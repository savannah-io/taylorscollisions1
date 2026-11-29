'use client'
/** Booking: the DEMO calendar (it never sends anything) beside a calendar drawn in dots. */
import { motion } from 'framer-motion'
import BookingCalendar from './BookingCalendar'
import { Title } from './ui'

export default function BookingSection({ m }) {
  const b = m.site.booking
  return (
    <section id="schedule" className="relative overflow-hidden sec-light py-24 sm:py-32" data-stage="calendar" data-tone="light" data-stage-side="right">
      <div className="container z-content">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-32">
            {b.eyebrow && <p className="eyebrow text-primary-700 mb-6">{b.eyebrow}</p>}
            <Title lines={b.title} accent={Boolean(m.site.fonts.accent)} hlClass="text-primary-600" className="font-display text-primary-950 h-sub mb-6" />
            {b.text && <motion.p className="lede text-primary-950/65 max-w-md" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15, duration: 0.9 }}>{b.text}</motion.p>}
            {m.phone && (
              <a href={`tel:${m.phone.tel}`} className="mt-8 inline-flex items-center gap-3 link-u label text-primary-800">
                <span className="w-2 h-2 rounded-full bg-primary-500 animate-[pulse-dot_2s_ease-in-out_infinite]" />Or call {m.phone.display}
              </a>
            )}
            <div className="hidden lg:block h-[260px] mt-6" data-stage-box aria-hidden />
          </div>
          <motion.div className="lg:col-span-7 w-full max-w-xl mx-auto lg:mx-0" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
            <BookingCalendar booking={b} phone={m.phone} businessName={m.businessName} />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
