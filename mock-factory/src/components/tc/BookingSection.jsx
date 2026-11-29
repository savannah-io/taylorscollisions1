'use client'
/** Booking: the DEMO calendar (it never sends anything) beside a calendar drawn in dots. */
import { motion } from 'framer-motion'
import BookingCalendar from './BookingCalendar'
import { Title, Section } from './ui'
import { mapsHref } from '@/lib/format'

export default function BookingSection({ m }) {
  const b = m.site.booking
  return (
    <Section m={m} area="booking" id="schedule" form="calendar" side="right" className="py-24 sm:py-32">
      <div className="container z-content">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-32">
            {b.eyebrow && <p className="eyebrow mb-6">{b.eyebrow}</p>}
            <Title lines={b.title} accent={Boolean(m.site.fonts.accent)} hlClass="text-hl" className="font-display text-fg h-sub mb-6" />
            {b.text && <motion.p className="lede text-fg/75 max-w-md" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15, duration: 0.9 }}>{b.text}</motion.p>}
            {(m.address || m.phone || m.site.announcement.hours) && (
              <motion.dl className="card mt-8 p-5 sm:p-6 grid gap-4 text-[0.98rem] max-w-md" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.25, duration: 0.9 }}>
                {m.address && <div><dt className="label text-fg/55 mb-1">Where</dt><dd><a href={mapsHref(m.address)} target="_blank" rel="noopener noreferrer" className="link-u text-fg">{m.address}</a></dd></div>}
                {m.site.announcement.hours && <div><dt className="label text-fg/55 mb-1">Hours</dt><dd className="text-fg">{m.site.announcement.hours}</dd></div>}
                {m.phone && <div><dt className="label text-fg/55 mb-1">Prefer to talk?</dt><dd><a href={`tel:${m.phone.tel}`} className="link-u text-fg font-medium">{m.phone.display}</a></dd></div>}
              </motion.dl>
            )}
            <div className="hidden lg:block h-[220px] mt-8" data-stage-box aria-hidden />
          </div>
          <motion.div className="lg:col-span-7 w-full max-w-xl lg:mx-0" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
            <BookingCalendar booking={b} phone={m.phone} businessName={m.businessName} />
          </motion.div>
        </div>
      </div>
    </Section>
  )
}
