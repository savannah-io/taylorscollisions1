'use client'
/** Real proof, up front: their Google rating, press that covered them, certifications. Hidden when there is none. */
import { motion } from 'framer-motion'
import { CountUp } from './ui'

const Stars = ({ value }) => (
  <span className="inline-flex gap-[2px]" style={{ color: '#e6a93a' }} aria-hidden>
    {[0, 1, 2, 3, 4].map((i) => (
      <svg key={i} viewBox="0 0 20 20" className="w-4 h-4" fill={value >= i + 0.75 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.2"><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.8z" /></svg>
    ))}
  </span>
)

export default function ProofBar({ m }) {
  const { site } = m
  const certs = site.guarantee?.certifications || []
  const press = site.press || []
  const hasRating = typeof m.rating === 'number'
  if (!hasRating && !press.length && !certs.length) return null
  const tone = site.style.tones.hero === 'dark' ? 'dark' : 'light'
  const src = m.reviewsSource === 'google' || site.reviewsSection?.google ? 'Google' : null
  const ease = [0.16, 1, 0.3, 1]
  return (
    <div className={`proof sec-${tone}`}>
      <div className="container z-content proof__row">
        {hasRating && (
          <motion.a href={site.sections.includes('reviews') ? '#reviews' : undefined} className="proof__item group" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease }}>
            <span className="font-display text-fg leading-none" style={{ fontSize: 'calc(2.6rem * var(--display-scale, 1))' }}><CountUp value={m.rating.toFixed(1)} /></span>
            <span className="grid gap-1">
              <Stars value={m.rating} />
              <span className="label text-fg/70">{m.reviewCount ? `${m.reviewCount} ${src ? `${src} reviews` : 'reviews'}` : src ? `${src} rating` : 'Rating'}</span>
            </span>
          </motion.a>
        )}
        {press.length > 0 && (
          <motion.div className="proof__item" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1, duration: 0.9, ease }}>
            <span className="label text-fg/60 shrink-0">As featured in</span>
            <span className="flex flex-wrap gap-x-5 gap-y-1">
              {press.map((p) => p.href
                ? <a key={p.name} href={p.href} target="_blank" rel="noopener noreferrer" className="proof__press link-u" title={p.quote || p.name}>{p.name}</a>
                : <span key={p.name} className="proof__press">{p.name}</span>)}
            </span>
          </motion.div>
        )}
        {certs.length > 0 && (
          <motion.div className="proof__item" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2, duration: 0.9, ease }}>
            <span className="label text-fg/60 shrink-0">Certified</span>
            <span className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {certs.slice(0, 4).map((c) => <img key={c.src} src={c.src} alt={c.alt} width={c.width} height={c.height} className="h-9 w-auto rounded-md bg-white p-1 shadow-sm" />)}
            </span>
          </motion.div>
        )}
      </div>
    </div>
  )
}
