'use client'
/** "How it works": steps + real numbers + promises, on the dark ground with a helix of dots. Only with a "process" block. */
import { motion } from 'framer-motion'
import { Icon } from './icons'
import { Title } from './ui'

const EASE = [0.16, 1, 0.3, 1]

export default function ProcessSection({ m }) {
  const p = m.site.process
  const side = p.numbers.length > 0 || p.promises.length > 0
  return (
    <section id="process" className="relative overflow-hidden sec-dark py-24 sm:py-32" data-stage="helix" data-tone="dark" >
      <div className="container z-content">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className={side ? 'lg:col-span-7' : 'lg:col-span-8'}>
            {p.eyebrow && <p className="eyebrow text-primary-200 mb-6">{p.eyebrow}</p>}
            <Title lines={p.title} accent={Boolean(m.site.fonts.accent)} hlClass="text-primary-300" className="font-display text-white h-section mb-6" />
            {p.text && <motion.p className="lede text-white/65 max-w-xl mb-12" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15, duration: 0.9 }}>{p.text}</motion.p>}
            <ol className="border-t border-white/10">
              {p.steps.map((step, i) => (
                <motion.li key={step.title} className="group grid grid-cols-[3.25rem_1fr] sm:grid-cols-[4.5rem_1fr] gap-x-4 py-6 sm:py-7 border-b border-white/10"
                  initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ delay: 0.08 * i, duration: 0.9, ease: EASE }}>
                  <span className="label text-primary-300 pt-2">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-display text-white text-[clamp(1.4rem,2.4vw,1.9rem)]">{step.title}</h3>
                      <Icon name={step.icon} className="w-5 h-5 text-primary-300/80 shrink-0 transition-transform duration-500 group-hover:translate-x-1" />
                    </div>
                    {step.body && <p className="text-white/62 leading-relaxed text-[0.97rem] max-w-lg">{step.body}</p>}
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>

          {side && (
            <div className="lg:col-span-5 space-y-5 lg:pt-24 flex flex-col">
              {p.numbers.length > 0 && (
                <>
                  <p className="label text-primary-200/80">{p.numbersTitle}</p>
                  <div className="grid grid-cols-2 gap-3">
                    {p.numbers.map((stat, i) => (
                      <motion.div key={stat.label} className="card-dark rounded-2xl p-5 sm:p-6" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.06 * i, duration: 0.8, ease: EASE }}>
                        <p className="font-display text-white leading-none mb-3 text-[clamp(1.9rem,3.6vw,2.8rem)]">{stat.value}</p>
                        <p className="label text-white/80">{stat.label}</p>
                        {stat.sub && <p className="text-white/50 text-[0.85rem] mt-1.5">{stat.sub}</p>}
                      </motion.div>
                    ))}
                  </div>
                </>
              )}
              {p.promises.length > 0 && (
                <motion.div className="card-dark rounded-2xl p-6" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.25, duration: 0.8 }}>
                  <p className="label text-primary-200/80 mb-5">{p.promisesTitle}</p>
                  <ul className="space-y-3.5">
                    {p.promises.map((t) => (
                      <li key={t} className="flex items-start gap-3 text-white/85 text-[0.97rem] leading-snug">
                        <span className="mt-[0.45rem] w-1.5 h-1.5 rounded-full bg-primary-300 shrink-0" style={{ boxShadow: '0 0 10px rgb(var(--p-300))' }} />{t}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
              <div className="hidden lg:block flex-1 min-h-[300px]" data-stage-box data-stage-dim="0.8" aria-hidden />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
