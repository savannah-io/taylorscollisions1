'use client'
/** Trust band — guarantee badges + certification logos. Only when the JSON provides them. */
import { motion } from 'framer-motion'

export default function GuaranteeSection({ m }) {
  const g = m.site.guarantee
  const cols = Math.min(4, Math.max(1, g.badges.length))
  return (
    <section id="guarantee" className="relative overflow-hidden sec-brand py-24" data-stage="ring" data-tone="dark" data-stage-side="left">
      <div className="container z-content">
        {g.eyebrow && <motion.p className="eyebrow text-primary-200 justify-center mb-14 flex" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>{g.eyebrow}</motion.p>}
        {g.badges.length > 0 && (
          <div className={`grid grid-cols-2 gap-px rounded-3xl overflow-hidden max-w-5xl mx-auto ${cols === 4 ? 'md:grid-cols-4' : cols === 3 ? 'md:grid-cols-3' : cols === 2 ? 'md:grid-cols-2' : 'md:grid-cols-1'}`} style={{ background: 'rgb(255 255 255 / .1)' }}>
            {g.badges.map((b, i) => (
              <motion.div key={b.value + i} className="text-center px-4 py-9" style={{ background: 'rgb(var(--p-900) / .82)' }} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.8 }}>
                <p className="font-display text-white text-[clamp(2rem,4.6vw,3.2rem)] leading-none">{b.value}</p>
                {b.label && <p className="label text-white/60 mt-3">{b.label}</p>}
              </motion.div>
            ))}
          </div>
        )}
        {g.certifications.length > 0 && (
          <motion.div className={`flex flex-wrap justify-center items-center gap-5 md:gap-7 ${g.badges.length ? 'mt-14' : ''}`} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 }}>
            {g.certifications.map((c) => {
              // eslint-disable-next-line @next/next/no-img-element
              const img = <img src={c.src} alt={c.alt} width={c.width} height={c.height} className="object-contain h-16 sm:h-20 w-auto" />
              const cls = 'bg-white rounded-2xl px-6 py-4 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.6)]'
              return c.href
                ? <a key={c.src} href={c.href} target="_blank" rel="noopener noreferrer" className={`${cls} transition-transform duration-500 hover:-translate-y-1`}>{img}</a>
                : <div key={c.src} className={cls}>{img}</div>
            })}
          </motion.div>
        )}
      </div>
    </section>
  )
}
