'use client'
/** Ported from the hero in Taylor's page.tsx. Every word, image and colour comes from the mock JSON. */
import dynamic from 'next/dynamic'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRightIcon } from '@heroicons/react/24/solid'
import { TextGenerateEffect } from './TextGenerateEffect'
import { CornerBrackets, DragChip, LazyModel } from './ModelFrame'
import { useEffect, useState } from 'react'

const AmbientField = dynamic(() => import('./AmbientField'), { ssr: false, loading: () => null })

/** **bold** → <strong>, the way Taylor's mobile sub-headline highlights words. */
export function Rich({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>
  )
}

/* Size each headline line to fit the column for ANY words + font. With Taylor's
   words in Bebas Neue these come out exactly as on the live site. */
const wordVw = (len, wf) => Math.min(20, 88 / Math.max(1, len * (wf + 0.012)))
function kickerStyle(len, wf) {
  const ls = len > 14 ? 0.2 : 0.42
  const avail = len > 16 ? 86 : 64
  return { vw: Math.min(4.6, avail / Math.max(1, len * (wf + ls))), ls, rules: len <= 16 }
}

export default function Hero({ m }) {
  const { site, model } = m
  const h = site.hero
  const reduceMotion = useReducedMotion()
  const wf = site.fonts.display.widthFactor || 0.4
  const lines = h.headline.length ? h.headline : [m.businessName]
  const [l1, l2, l3] = lines.length === 3 ? lines : lines.length === 2 ? [lines[0], null, lines[1]] : [null, null, lines[0]]
  const longest = Math.max(...lines.map((l) => l.length))
  const deskCap = 608 / Math.max(1, longest * wf) // .hero-content max-width = 38rem
  const deskStyle = deskCap < 144 ? { fontSize: `min(clamp(4.5rem, 8.2vw, 9rem), ${Math.floor(deskCap)}px)` } : undefined
  const k = l2 ? kickerStyle(l2.length, wf) : null
  const bg = h.background || {}

  const hlContainer = { hidden: {}, visible: { transition: { staggerChildren: 0.13, delayChildren: 0.18 } } }
  const hlWord = {
    hidden: reduceMotion ? { opacity: 0 } : { y: '120%' },
    visible: { y: 0, opacity: 1, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
  }

  return (
    <section className="hero-section" id="top">
      {/* Background — image and/or video, separate desktop + mobile */}
      {bg.desktop && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={bg.desktop.src} alt="" width={bg.desktop.width} height={bg.desktop.height} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none hidden md:block" />
      )}
      {bg.mobile && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={bg.mobile.src} alt="" width={bg.mobile.width} height={bg.mobile.height} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none md:hidden" />
      )}
      {(bg.video || bg.videoMobile) && <HeroVideo bg={bg} />}
      {/* Base scene darken */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary-950/55 via-primary-900/45 to-primary-950/70 pointer-events-none" />
      {/* Side gradient — heavier on the left so the headline reads cleanly */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary-950/80 via-primary-950/40 to-transparent pointer-events-none" />
      {/* Bottom anchor */}
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-primary-950/85 to-transparent pointer-events-none" />

      {site.effects.ambientField && (
        <div className="absolute inset-0 pointer-events-none opacity-60">
          <AmbientField tone="dark" count={60} opacity={0.45} beams={false} colors={site.theme.colors} />
        </div>
      )}

      <div className="container relative z-20 w-full">
        <div className="hero-grid">
          {/* HEADLINE block */}
          <motion.div className="hero-headline hero-content" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }}>
            {h.eyebrow && (
              <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 }} className="hero-eyebrow inline-flex items-center gap-3 mb-2 sm:mb-3">
                <span className="hero-eyebrow-dash block w-7 h-px bg-primary-300/70" />
                <span className="stat-label text-primary-200">{h.eyebrow}</span>
              </motion.div>
            )}

            <h1 className="font-display text-white leading-[0.86] tracking-[0.005em] drop-shadow-[0_10px_30px_rgba(0,0,0,0.55)]" aria-label={lines.join(' ')}>
              {/* Desktop / large screens */}
              <span className="hidden lg:block" aria-hidden style={deskStyle}>
                {l1 && <TextGenerateEffect words={l1} className="text-white block hero-line hero-line-tall" duration={0.3} />}
                {l2 && <span className="block hero-line hero-line-wide">{l2}</span>}
                {l3 && <span className="block text-primary-300 hero-line hero-line-tall">{l3}</span>}
              </span>

              {/* Mobile / tablet — sculpted editorial lockup */}
              <motion.span className="hl-m block lg:hidden" variants={hlContainer} initial="hidden" animate="visible" aria-hidden>
                <span className="hl-glow" aria-hidden />
                {l1 && (
                  <span className="hl-clip">
                    <motion.span className="hl-word hl-expert" variants={hlWord} style={{ fontSize: `min(6.25rem, ${wordVw(l1.length, wf).toFixed(2)}vw)` }}>{l1}</motion.span>
                  </span>
                )}
                {l2 && (
                  <span className="hl-clip hl-clip-kicker">
                    <motion.span className="hl-kicker" variants={hlWord} style={{ fontSize: `clamp(0.8rem, ${k.vw.toFixed(2)}vw, 1.45rem)`, letterSpacing: `${k.ls}em` }}>
                      {k.rules && <span className="hl-rule" />}
                      {l2}
                      {k.rules && <span className="hl-rule" />}
                    </motion.span>
                  </span>
                )}
                {l3 && (
                  <span className="hl-clip">
                    <motion.span className="hl-word hl-repair" variants={hlWord} style={{ fontSize: `min(6.25rem, ${wordVw(l3.length, wf).toFixed(2)}vw)` }}>{l3}</motion.span>
                  </span>
                )}
              </motion.span>
            </h1>
          </motion.div>

          {/* 3D MODEL block — DESKTOP ONLY (mobile version lives in the CTA band) */}
          {model && (
            <motion.div className="hero-model-wrap hero-model hidden lg:block" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.3, ease: 'easeOut' }} aria-hidden>
              <div className="hero-model-inner">
                <LazyModel model={model} colors={site.theme.colors} />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-primary-500/35 via-primary-500/10 to-transparent blur-2xl pointer-events-none z-0" />
                <CornerBrackets />
                <motion.div initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6, duration: 0.4 }} style={{ position: 'absolute', top: '0.85rem', left: '0.85rem' }} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-950/55 backdrop-blur-sm ring-1 ring-primary-300/30 text-primary-50 text-[10px] font-bold tracking-[0.2em] uppercase pointer-events-none z-20">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-300 animate-pulse" />
                  Live 3D
                </motion.div>
                <motion.div initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7, duration: 0.4 }} style={{ position: 'absolute', top: '0.85rem', right: '0.85rem' }} className="text-primary-100/80 text-[10px] font-bold tracking-[0.22em] uppercase pointer-events-none z-20">
                  · Interactive
                </motion.div>
                <div style={{ position: 'absolute', left: '50%', bottom: '1.25rem', transform: 'translateX(-50%)', zIndex: 20, pointerEvents: 'none' }}>
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.5 }}>
                    <DragChip />
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}

          {/* CTAs block — subhead + buttons */}
          <motion.div className="hero-rest hero-content" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.35, ease: [0.2, 0.7, 0.2, 1] }}>
            {h.tagline ? (
              <motion.p className="hidden lg:block font-display text-white/85 text-[clamp(0.78rem,1.7vw,1.15rem)] tracking-[0.16em] mt-3 sm:mt-5 mb-4 sm:mb-6" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45 }}>
                {h.tagline}
              </motion.p>
            ) : h.subheadline ? (
              <motion.p className="hidden lg:block text-white/80 text-lg leading-relaxed max-w-xl mt-4 mb-6 [&_strong]:text-primary-200 [&_strong]:font-semibold" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45 }}>
                <Rich text={h.subheadline} />
              </motion.p>
            ) : null}

            {(h.subheadline || h.tagline) && (
              <motion.p className="hero-subhead-m lg:hidden" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                <Rich text={h.subheadline || h.tagline} />
              </motion.p>
            )}

            <motion.div className="hero-cta-row flex flex-row gap-2.5 sm:gap-3" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
              {h.primaryCta && (
                <motion.a href={h.primaryCta.href} className="btn-cta btn-cta-primary" whileTap={{ scale: 0.98 }}>{h.primaryCta.label}</motion.a>
              )}
              {h.secondaryCta && (
                <motion.a href={h.secondaryCta.href} className="btn-cta btn-cta-ghost group" whileTap={{ scale: 0.98 }}>
                  <span>{h.secondaryCta.label}</span>
                  <ArrowRightIcon className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </motion.a>
              )}
            </motion.div>
          </motion.div>

          {/* Stats block — only real numbers from the JSON */}
          {h.stats.length > 0 && (
            <motion.div className="hero-stats hero-content" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
              <div className="mt-5 sm:mt-7 pt-4 sm:pt-5 border-t border-white/15 grid gap-x-3 sm:gap-x-5" style={{ gridTemplateColumns: `repeat(${h.stats.length}, minmax(0, 1fr))` }}>
                {h.stats.map((stat) => (
                  <div key={stat.label} className="flex flex-col">
                    <span className="font-display text-white text-[clamp(1rem,2.8vw,1.85rem)] leading-none">{stat.value}</span>
                    <span className="stat-label mt-1 text-[0.58rem] sm:text-[0.7rem]">{stat.label}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {h.scrollCue && (
        <a href="#after-hero" aria-label={`${h.scrollCue} — scroll down`} className="hero-scroll-cue lg:hidden">
          <span className="hero-scroll-label">{h.scrollCue}</span>
          <span className="hero-scroll-track" aria-hidden><span className="hero-scroll-dot" /></span>
        </a>
      )}
    </section>
  )
}

/** Loads ONLY the clip for this screen (desktop or mobile) — phones never
 *  download the desktop video. The poster image shows until it plays. */
function HeroVideo({ bg }) {
  const [clip, setClip] = useState(null)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pick = () => setClip(reduce ? null : mq.matches ? bg.video : bg.videoMobile)
    pick()
    mq.addEventListener('change', pick)
    return () => mq.removeEventListener('change', pick)
  }, [bg])
  if (!clip) return null
  return (
    <video key={clip.src} className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none" autoPlay muted loop playsInline preload="auto" aria-hidden>
      <source src={clip.src} type={clip.type} />
    </video>
  )
}
