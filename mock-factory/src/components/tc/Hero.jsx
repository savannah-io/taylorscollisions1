'use client'
/**
 * The hero. Layout from Taylor's (headline + subhead + CTAs + stats, model on the right),
 * on the ground its vibe gives it (light paper or deep). The 3D model is drawn by the stage as a
 * cloud of dots in [data-stage-box]. Every word, image and colour comes from the mock JSON.
 */
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Title, Rich, Arrow } from './ui'
import { useIntroPhase } from './intro'

const EASE = [0.16, 1, 0.3, 1]
const fadeIn = (play, base) => (delay) => ({ initial: { opacity: 0, y: 14 }, animate: play ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }, transition: { duration: 1, delay: base + delay, ease: EASE } })

export default function Hero({ m }) {
  const { site } = m
  const h = site.hero
  const tone = site.style.tones.hero === 'dark' ? 'dark' : 'light'
  const wf = (site.fonts.display.widthFactor || 0.5) * (site.fonts.display.scale || 1)
  const lines = (h.headline.length ? h.headline : [m.businessName]).slice(0, 3)
  const longest = Math.max(...lines.map((l) => l.replace(/\*/g, '').length))
  const sizes = {
    '--hl-d': `min(7.4vw, ${Math.floor(Math.min(150, 620 / (longest * wf)))}px)`,
    '--hl-m': `min(${Math.min(19.5, 86 / (longest * wf)).toFixed(2)}vw, 6.75rem)`,
  }
  const bg = h.background || {}
  const hasBg = Boolean(bg.desktop || bg.mobile || bg.video || bg.videoMobile)
  const ground = tone === 'dark' ? 'var(--hero-bg)' : 'var(--paper)'
  // With a loading screen, everything waits for the logo to burst into dots, then rises in.
  const phase = useIntroPhase()
  const play = phase !== 'loading'
  const base = site.intro ? 0.55 : 0
  const fade = fadeIn(play, base)

  return (
    <section className={`hero-section sec-hero sec-${tone}`} id="top" data-stage="hero" data-tone={tone}>
      {bg.desktop && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={bg.desktop.src} alt="" width={bg.desktop.width} height={bg.desktop.height} fetchPriority="high" className={`absolute inset-0 w-full h-full object-cover pointer-events-none select-none hidden md:block ${tone === 'dark' ? 'opacity-60' : 'opacity-35'}`} />
      )}
      {bg.mobile && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={bg.mobile.src} alt="" width={bg.mobile.width} height={bg.mobile.height} fetchPriority="high" className={`absolute inset-0 w-full h-full object-cover pointer-events-none select-none md:hidden ${tone === 'dark' ? 'opacity-50' : 'opacity-25'}`} />
      )}
      {(bg.video || bg.videoMobile) && <HeroVideo bg={bg} dim={tone === 'dark' ? 0.6 : 0.3} />}
      {hasBg && <div className="absolute inset-0 pointer-events-none" style={{ background: `linear-gradient(90deg, rgb(${ground} / .94) 0%, rgb(${ground} / .6) 55%, rgb(${ground} / .35) 100%), linear-gradient(0deg, rgb(${ground}) 0%, transparent 40%)` }} />}
      <div className="absolute inset-0 pointer-events-none" style={{ background: tone === 'dark'
        ? 'radial-gradient(45% 55% at 75% 45%, rgb(var(--p-500) / .18), transparent 70%), radial-gradient(40% 40% at 10% 90%, rgb(var(--p-700) / .22), transparent 70%)'
        : 'radial-gradient(50% 60% at 78% 42%, rgb(var(--p-200) / .55), transparent 70%), radial-gradient(45% 45% at 0% 100%, rgb(var(--p-100) / .8), transparent 70%)' }} />

      <div className="container z-content w-full">
        <div className="hero-grid">
          <div className="hero-headline hero-content">
            {h.eyebrow && <motion.p {...fade(0.1)} className="eyebrow mb-5 lg:mb-8">{h.eyebrow}</motion.p>}
            <Title as="h1" animate="mount" play={play} delay={base + 0.15} lines={lines} accent={Boolean(site.fonts.accent)} accentLine={lines.length - 1}
              hlClass="text-hl" className="hero-h1 font-display text-fg" style={sizes} />
          </div>

          <div className="hero-model-wrap" aria-hidden>
            <div className="hero-model" data-stage-box><div className="hero-floor" /></div>
          </div>

          <div className="hero-rest hero-content">
            {(h.subheadline || h.tagline) && (
              <motion.p {...fade(0.5)} className="lede text-fg/75 max-w-[33rem] lg:mt-8 [&_strong]:text-fg [&_strong]:font-semibold">
                <Rich text={h.subheadline || h.tagline} />
              </motion.p>
            )}
            <motion.div {...fade(0.65)} className={`hero-cta-row mt-7 grid gap-2.5 sm:flex sm:flex-wrap sm:gap-3 ${h.primaryCta && h.secondaryCta ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {h.primaryCta && <a href={h.primaryCta.href} className="btn-cta btn-cta-primary">{h.primaryCta.label}<Arrow /></a>}
              {h.secondaryCta && <a href={h.secondaryCta.href} className="btn-cta btn-cta-ghost">{h.secondaryCta.label}</a>}
            </motion.div>
          </div>

          {h.stats.length > 0 && (
            <motion.div {...fade(0.8)} className="hero-stats hero-content w-full">
              <div className="mt-9 lg:mt-12 pt-5 border-t border-fg/15 grid gap-x-5" style={{ gridTemplateColumns: `repeat(${h.stats.length}, minmax(0, 1fr))` }}>
                {h.stats.map((stat) => (
                  <div key={stat.label} className="flex flex-col gap-2">
                    <span className="font-display text-fg leading-none" style={{ fontSize: 'calc(clamp(1.5rem, 2.4vw, 2.15rem) * var(--display-scale, 1))' }}>{stat.value}</span>
                    <span className="label text-fg/65 !text-[10.5px]">{stat.label}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <a href="#after-hero" className="scroll-cue label !text-[10px] !hidden lg:!flex" aria-label={`${h.scrollCue || 'Scroll'} — scroll down`}>
        <span>{h.scrollCue || 'Scroll'}</span><span aria-hidden />
      </a>
    </section>
  )
}

/** Loads ONLY the clip for this screen (desktop or mobile) — phones never download the desktop video. */
function HeroVideo({ bg, dim }) {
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
    <video key={clip.src} className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity: dim }} autoPlay muted loop playsInline preload="auto" aria-hidden>
      <source src={clip.src} type={clip.type} />
    </video>
  )
}
