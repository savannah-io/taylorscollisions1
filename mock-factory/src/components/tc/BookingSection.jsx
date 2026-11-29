'use client'
/** Booking: the DEMO calendar (it never sends anything) beside a calendar drawn in dots. */
import { motion } from 'framer-motion'
import BookingCalendar from './BookingCalendar'
import { Title, Section } from './ui'

export default function BookingSection({ m }) {
  const b = m.site.booking
  return (
    <Section m={m} area="booking" id="schedule" form="calendar" side="right" className="py-24 sm:py-32">
      <div className="container z-content">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-32">
            {b.eyebrow && <p className="eyebrow mb-6">{b.eyebrow}</p>}
            <Title lines={b.title} accent={Boolean(m.site.fonts.accent)} hlClass="text-hl" className="font-display text-fg h-sub mb-6" />
            {b.text && <motion.p className="lede text-fg/65 max-w-md" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15, duration: 0.9 }}>{b.text}</motion.p>}
            {m.phone && <a href={`tel:${m.phone.tel}`} className="mt-7 inline-flex link-u label text-hl">Or call {m.phone.display}</a>}
            <div className="hidden lg:block h-[260px] mt-6" data-stage-box aria-hidden />
          </div>
          <motion.div className="lg:col-span-7 w-full max-w-xl lg:mx-0" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
            <BookingCalendar booking={b} phone={m.phone} businessName={m.businessName} />
          </motion.div>
        </div>
      </div>
    </Section>
  )
}
