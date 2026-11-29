'use client'
/**
 * The hero. Layout from Taylor's (headline + subhead + CTAs + stats, model on the right),
 * with the 3D model drawn by the stage as a cloud of dots in [data-stage-box]. Every word,
 * image and colour comes from the mock JSON.
 */
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Title, Rich, Arrow } from './ui'

const EASE = [0.16, 1, 0.3, 1]
const fade = (delay) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay, ease: EASE } })

export default function Hero({ m }) {
  const { site } = m
  const h = site.hero
  const wf = site.fonts.display.widthFactor || 0.5
  const lines = (h.headline.length ? h.headline : [m.businessName]).slice(0, 3)
  const longest = Math.max(...lines.map((l) => l.replace(/\*/g, '').length))
  // Fit the longest line: ~40rem column on desktop, the screen width on phones.
  const sizes = {
    '--hl-d': `min(7.6vw, ${Math.floor(Math.min(140, 640 / (longest * wf)))}px)`,
    '--hl-m': `min(${Math.min(19, 84 / (longest * wf)).toFixed(2)}vw, 6.5rem)`,
  }
  const bg = h.background || {}
  const hasBg = Boolean(bg.desktop || bg.mobile || bg.video || bg.videoMobile)

  return (
    <section className="hero-section sec-hero" id="top" data-stage="hero" data-tone="dark">
      {bg.desktop && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={bg.desktop.src} alt="" width={bg.desktop.width} height={bg.desktop.height} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none hidden md:block opacity-60" />
      )}
      {bg.mobile && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={bg.mobile.src} alt="" width={bg.mobile.width} height={bg.mobile.height} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none md:hidden opacity-55" />
      )}
      {(bg.video || bg.videoMobile) && <HeroVideo bg={bg} />}
      {hasBg && <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(90deg, rgb(var(--hero-bg) / .92) 0%, rgb(var(--hero-bg) / .55) 55%, rgb(var(--hero-bg) / .35) 100%), linear-gradient(0deg, rgb(var(--hero-bg)) 0%, transparent 35%)' }} />}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(45% 55% at 75% 45%, rgb(var(--p-500) / .2), transparent 70%), radial-gradient(40% 40% at 10% 90%, rgb(var(--p-700) / .25), transparent 70%)' }} />

      <div className="container z-content w-full">
        <div className="hero-grid">
          <div className="hero-headline hero-content">
            {h.eyebrow && <motion.p {...fade(0.1)} className="hero-eyebrow eyebrow text-primary-200 mb-5 lg:mb-7">{h.eyebrow}</motion.p>}
            <Title as="h1" animate="mount" delay={0.15} lines={lines} accent={Boolean(site.fonts.accent)} accentLine={lines.length - 1}
              hlClass="text-primary-300" className="hero-h1 font-display text-white" style={sizes} />
          </div>

          <div className="hero-model-wrap" aria-hidden>
            <div className="hero-model" data-stage-box>
              <div className="hero-floor" />
              {m.model && (
                <div className="hero-tag hidden lg:grid label text-white/55 !text-[10px]" style={{ left: '2%', top: '10%' }}>
                  <b className="flex items-center gap-2 text-white font-semibold !tracking-[0.14em]"><i /> Interactive 3D</b>
                  <span>48,000 points</span>
                  <span>Follows your cursor</span>
                </div>
              )}
            </div>
          </div>

          <div className="hero-rest hero-content">
            {(h.subheadline || h.tagline) && (
              <motion.p {...fade(0.55)} className="lede text-white/70 max-w-[34rem] mx-auto lg:mx-0 mt-2 lg:mt-7 [&_strong]:text-white [&_strong]:font-medium">
                <Rich text={h.subheadline || h.tagline} />
              </motion.p>
            )}
            <motion.div {...fade(0.7)} className="hero-cta-row flex flex-wrap gap-3 mt-7">
              {h.primaryCta && <a href={h.primaryCta.href} className="btn-cta btn-cta-primary">{h.primaryCta.label}<Arrow /></a>}
              {h.secondaryCta && <a href={h.secondaryCta.href} className="btn-cta btn-cta-ghost">{h.secondaryCta.label}</a>}
            </motion.div>
          </div>

          {h.stats.length > 0 && (
            <motion.div {...fade(0.85)} className="hero-stats hero-content w-full">
              <div className="mt-6 lg:mt-10 pt-5 border-t grid gap-x-4" style={{ gridTemplateColumns: `repeat(${h.stats.length}, minmax(0, 1fr))`, borderColor: 'rgb(255 255 255 / .12)' }}>
                {h.stats.map((stat) => (
                  <div key={stat.label} className="flex flex-col gap-1.5">
                    <span className="font-display text-white text-[clamp(1.35rem,2.4vw,2.1rem)] leading-none">{stat.value}</span>
                    <span className="stat-label text-white !text-[9.5px] sm:!text-[10.5px]">{stat.label}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <a href="#after-hero" className={`scroll-cue label !text-[9.5px] ${h.stats.length ? '!hidden lg:!flex' : ''}`} aria-label={`${h.scrollCue || 'Scroll'} — scroll down`}>
        <span>{h.scrollCue || 'Scroll'}</span><span aria-hidden />
      </a>
    </section>
  )
}

/** Loads ONLY the clip for this screen (desktop or mobile) — phones never download the desktop video. */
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
    <video key={clip.src} className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-60" autoPlay muted loop playsInline preload="auto" aria-hidden>
      <source src={clip.src} type={clip.type} />
    </video>
  )
}
