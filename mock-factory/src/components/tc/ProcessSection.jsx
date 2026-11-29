'use client'
/** Ported from Taylor's ProcessSection.tsx — "how it works" + numbers + promises. Shown only when the JSON has a "process" block. */
import { motion } from 'framer-motion'
import { CheckBadgeIcon } from '@heroicons/react/24/outline'
import { Icon } from './icons'

const BRAND = 'rgb(var(--p-500))'
const CARD = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)' }

export default function ProcessSection({ m }) {
  const p = m.site.process
  return (
    <section id="process" className="relative overflow-hidden text-white py-20 sm:py-28" style={{ background: 'rgb(var(--deep-bg))' }}>
      <div aria-hidden className="absolute inset-0 pointer-events-none mix-blend-overlay" style={{ opacity: 0.28, backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.9'/></svg>\")" }} />
      <div aria-hidden className="absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgb(var(--p-500) / 0.22) 0%, rgb(var(--p-500) / 0.08) 40%, transparent 70%)', filter: 'blur(40px)' }} />
      <div aria-hidden className="absolute -bottom-40 -right-32 w-[560px] h-[560px] rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgb(var(--p-400) / 0.18) 0%, rgb(var(--p-400) / 0.06) 40%, transparent 70%)', filter: 'blur(48px)' }} />
      <div aria-hidden className="absolute inset-x-0 top-0 h-1.5" style={{ background: BRAND }} />
      <div aria-hidden className="absolute inset-x-0 bottom-0" style={{ height: 6, opacity: 0.85, backgroundImage: `repeating-linear-gradient(45deg, ${BRAND} 0 12px, transparent 12px 24px)` }} />

      <div className="container relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <div className={(p.numbers.length || p.promises.length) ? 'lg:col-span-7' : 'lg:col-span-12'}>
            <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="flex items-center gap-2 mb-5">
              <span className="w-2 h-2 rounded-full" style={{ background: BRAND, boxShadow: `0 0 12px ${BRAND}` }} />
              <span className="stat-label" style={{ color: BRAND }}>{p.eyebrow}</span>
            </motion.div>
            <motion.h2 className="font-display text-white text-[clamp(2.5rem,7vw,5rem)] leading-[0.88] mb-3" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>{p.title[0]}</motion.h2>
            {p.title[1] && (
              <motion.h2 className="font-display text-[clamp(2.5rem,7vw,5rem)] leading-[0.88] mb-5" style={{ color: BRAND, textShadow: '0 0 32px rgb(var(--p-500) / 0.35)' }} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.06 }}>{p.title[1]}</motion.h2>
            )}
            {p.text && (
              <motion.p className="text-white/75 leading-relaxed max-w-lg mb-10 text-[15px] sm:text-base" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.12 }}>{p.text}</motion.p>
            )}
            <div className="space-y-3">
              {p.steps.map((step, i) => (
                <motion.div key={step.title} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.08 * i }} className="group relative flex items-start gap-5 rounded-2xl p-5 sm:p-6 transition-all duration-300" style={CARD}>
                  <span className="shrink-0 inline-flex items-center justify-center font-display text-2xl rounded-xl tracking-wider" style={{ width: 56, height: 56, background: 'linear-gradient(135deg, rgb(var(--p-500) / 0.18) 0%, rgb(var(--p-500) / 0.04) 100%)', color: BRAND, border: '1px solid rgb(var(--p-500) / 0.28)' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 mb-2">
                      <Icon name={step.icon} className="w-5 h-5 shrink-0" style={{ color: BRAND }} />
                      <h3 className="font-display tracking-[0.06em] text-white text-xl sm:text-2xl uppercase">{step.title}</h3>
                    </div>
                    {step.body && <p className="text-white/75 leading-relaxed text-[14.5px] sm:text-[15px]">{step.body}</p>}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {(p.numbers.length > 0 || p.promises.length > 0) && (
            <div className="lg:col-span-5 space-y-6">
              {p.numbers.length > 0 && (
                <>
                  <motion.div initial={{ opacity: 0, x: 10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full" style={{ background: BRAND }} />
                    <span className="stat-label" style={{ color: BRAND }}>{p.numbersTitle}</span>
                  </motion.div>
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    {p.numbers.map((stat, i) => (
                      <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.06 * i }} className="rounded-2xl px-5 py-5 sm:px-6 sm:py-6 transition-colors duration-300" style={CARD}>
                        <p className="font-display leading-none mb-3" style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)', color: BRAND, textShadow: '0 0 24px rgb(var(--p-500) / 0.45)' }}>{stat.value}</p>
                        <p className="font-display tracking-[0.08em] text-white text-base uppercase">{stat.label}</p>
                        {stat.sub && <p className="stat-label mt-1.5 text-white/55" style={{ letterSpacing: '0.12em' }}>{stat.sub}</p>}
                      </motion.div>
                    ))}
                  </div>
                </>
              )}
              {p.promises.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }} className="rounded-2xl px-5 py-5 sm:px-6 sm:py-6" style={CARD}>
                  <p className="stat-label mb-4" style={{ color: BRAND }}>{p.promisesTitle}</p>
                  <ul className="space-y-2.5">
                    {p.promises.map((t) => (
                      <li key={t} className="flex items-start gap-3">
                        <CheckBadgeIcon className="w-5 h-5 shrink-0 mt-0.5" style={{ color: BRAND }} />
                        <span className="text-white/85 text-[14.5px] leading-snug">{t}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
