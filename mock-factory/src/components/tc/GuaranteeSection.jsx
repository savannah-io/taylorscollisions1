'use client'
/** Ported from Taylor's "trust band" — guarantee badges + certification logos. Only when the JSON provides them. */
import { motion } from 'framer-motion'

export default function GuaranteeSection({ m }) {
  const g = m.site.guarantee
  const cols = Math.min(4, Math.max(1, g.badges.length))
  return (
    <section id="guarantee" className="bg-gradient-to-br from-primary-700 via-primary-600 to-primary-700 py-20 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: 'repeating-linear-gradient(-45deg, transparent, transparent 40px, rgba(255,255,255,0.5) 40px, rgba(255,255,255,0.5) 80px)' }} />
      <div className="absolute inset-0 pointer-events-none"><div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[320px] rounded-full bg-primary-300/20 blur-3xl" /></div>
      <div className="container relative">
        <motion.p className="stat-label text-primary-300 text-center mb-12" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>{g.eyebrow}</motion.p>
        {g.badges.length > 0 && (
          <div className={`grid grid-cols-2 gap-x-6 gap-y-10 max-w-5xl mx-auto ${cols === 4 ? 'md:grid-cols-4' : cols === 3 ? 'md:grid-cols-3' : cols === 2 ? 'md:grid-cols-2' : 'md:grid-cols-1'}`}>
            {g.badges.map((b, i) => (
              <motion.div key={b.value + i} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="text-center">
                <p className="font-display text-white text-[clamp(1.75rem,5vw,3rem)] leading-none">{b.value}</p>
                {b.label && <p className="stat-label mt-2.5">{b.label}</p>}
              </motion.div>
            ))}
          </div>
        )}
        {g.certifications.length > 0 && (
          <motion.div className={`flex flex-wrap justify-center items-center gap-6 md:gap-8 ${g.badges.length ? 'mt-16 pt-12 border-t border-primary-700/40' : ''}`} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.4 }}>
            {g.certifications.map((c) => {
              // eslint-disable-next-line @next/next/no-img-element
              const img = <img src={c.src} alt={c.alt} width={c.width} height={c.height} className="object-contain h-20 sm:h-24 w-auto" />
              const cls = 'bg-white/95 rounded-2xl px-6 py-4 shadow-[0_18px_40px_-18px_rgb(var(--p-600)/0.35)] ring-1 ring-white/40'
              return c.href
                ? <a key={c.src} href={c.href} target="_blank" rel="noopener noreferrer" className={`${cls} transition-transform duration-300 hover:-translate-y-0.5`}>{img}</a>
                : <div key={c.src} className={cls}>{img}</div>
            })}
          </motion.div>
        )}
      </div>
    </section>
  )
}
