'use client'
/** "How it works": steps + real numbers + promises, with a helix of dots. Only with a "process" block. */
import { motion } from 'framer-motion'
import { Icon } from './icons'
import { Title, Section } from './ui'

const EASE = [0.16, 1, 0.3, 1]

export default function ProcessSection({ m }) {
  const p = m.site.process
  const side = p.numbers.length > 0 || p.promises.length > 0
  return (
    <Section m={m} area="process" id="process" form="helix" className="py-24 sm:py-32">
      <div className="container z-content">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className={side ? 'lg:col-span-7' : 'lg:col-span-8'}>
            {p.eyebrow && <p className="eyebrow mb-6">{p.eyebrow}</p>}
            <Title lines={p.title} accent={Boolean(m.site.fonts.accent)} hlClass="text-hl" className="font-display text-fg h-section mb-6" />
            {p.text && <motion.p className="lede text-fg/65 max-w-xl mb-12" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15, duration: 0.9 }}>{p.text}</motion.p>}
            <ol className="border-t border-fg/10">
              {p.steps.map((step, i) => (
                <motion.li key={step.title} className="group grid grid-cols-[2.75rem_1fr] sm:grid-cols-[4.5rem_1fr] gap-x-4 py-6 sm:py-7 border-b border-fg/10"
                  initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }} transition={{ delay: 0.08 * i, duration: 0.9, ease: EASE }}>
                  <span className="label text-hl pt-1.5">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-display text-fg" style={{ fontSize: 'calc(clamp(1.45rem, 2.4vw, 1.95rem) * var(--display-scale, 1))' }}>{step.title}</h3>
                      <Icon name={step.icon} className="w-[18px] h-[18px] text-hl/80 shrink-0 transition-transform duration-500 group-hover:translate-x-1" />
                    </div>
                    {step.body && <p className="text-fg/60 leading-relaxed text-[0.97rem] max-w-lg">{step.body}</p>}
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>

          {side && (
            <div className="lg:col-span-5 space-y-5 lg:pt-24 flex flex-col">
              {p.numbers.length > 0 && (
                <>
                  <p className="label text-fg/60">{p.numbersTitle}</p>
                  <div className="grid grid-cols-2 gap-3">
                    {p.numbers.map((stat, i) => (
                      <motion.div key={stat.label} className="card p-5 sm:p-6" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.06 * i, duration: 0.8, ease: EASE }}>
                        <p className="font-display text-fg leading-none mb-3" style={{ fontSize: 'calc(clamp(1.9rem, 3.6vw, 2.8rem) * var(--display-scale, 1))' }}>{stat.value}</p>
                        <p className="label text-fg/75">{stat.label}</p>
                        {stat.sub && <p className="text-fg/50 text-[0.85rem] mt-1.5">{stat.sub}</p>}
                      </motion.div>
                    ))}
                  </div>
                </>
              )}
              {p.promises.length > 0 && (
                <motion.div className="card p-6" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.25, duration: 0.8 }}>
                  <p className="label text-fg/60 mb-5">{p.promisesTitle}</p>
                  <ul className="space-y-3.5">
                    {p.promises.map((t) => (
                      <li key={t} className="flex items-start gap-3 text-fg/85 text-[0.97rem] leading-snug">
                        <span className="mt-[0.5rem] w-1.5 h-1.5 rounded-full bg-hl shrink-0" />{t}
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
    </Section>
  )
}
