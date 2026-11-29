'use client'
/** Ported from Taylor's "CTA interstitial" (bright band under the hero, holds the mobile 3D tile). */
import { motion } from 'framer-motion'
import { CornerBrackets, DragChip, LazyModel } from './ModelFrame'

export default function CtaBand({ m }) {
  const { site, model, phone } = m
  const c = site.ctaBand
  return (
    <section className="relative overflow-hidden py-16 sm:py-20 text-center bg-gradient-to-br from-primary-500 via-primary-400 to-primary-500">
      <div className="absolute inset-0 opacity-[0.09]" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(255,255,255,0.55) 40px, rgba(255,255,255,0.55) 80px)' }} />
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[300px] rounded-full bg-white/15 blur-3xl pointer-events-none" />
      <div className="container relative">
        {c.kicker && (
          <motion.p className="stat-label text-primary-100 mb-4" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>{c.kicker}</motion.p>
        )}
        <motion.h2 className="font-display text-white text-[clamp(2.5rem,7.5vw,5.5rem)] leading-[0.88] mb-8" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          {c.title[0]}
          {c.title[1] && (<><br /><span className="text-primary-200">{c.title[1]}</span></>)}
        </motion.h2>

        {model && (
          <motion.div className="lg:hidden mx-auto mb-8 w-full max-w-md" initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.8, ease: 'easeOut' }} aria-hidden>
            <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden bg-gradient-to-br from-primary-950/70 via-primary-900/60 to-primary-950/70 ring-1 ring-white/25 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.4)]" style={{ touchAction: 'none' }}>
              <div className="absolute inset-0"><LazyModel model={model} colors={site.theme.colors} /></div>
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-primary-500/35 via-primary-500/10 to-transparent blur-2xl pointer-events-none z-0" />
              <CornerBrackets />
              <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem' }} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-950/65 backdrop-blur-sm ring-1 ring-primary-300/30 text-primary-50 text-[10px] font-bold tracking-[0.2em] uppercase pointer-events-none z-20">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-300 animate-pulse" />
                Live 3D
              </div>
              <div style={{ position: 'absolute', top: '0.75rem', right: '0.75rem' }} className="text-primary-100/85 text-[10px] font-bold tracking-[0.22em] uppercase pointer-events-none z-20">· Interactive</div>
              <div style={{ position: 'absolute', left: '50%', bottom: '1rem', transform: 'translateX(-50%)', zIndex: 20, pointerEvents: 'none' }}><DragChip /></div>
            </div>
          </motion.div>
        )}

        <motion.div className="flex flex-col sm:flex-row gap-3 justify-center" initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 }}>
          {phone && c.callLabel && (
            <a href={`tel:${phone.tel}`} className="btn-cta bg-white text-primary-700 hover:bg-primary-50">{c.callLabel}</a>
          )}
          <a href={site.hero.primaryCta?.href || '#schedule'} className="btn-cta btn-cta-ghost">{c.bookLabel}</a>
        </motion.div>
      </div>
    </section>
  )
}
