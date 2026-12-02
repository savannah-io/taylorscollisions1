'use client'
/**
 * The loading screen. Their logo (or name) fills in two tones of the theme on a deep themed
 * ground. When the page is ready it hands the logo's position to the 3D stage, which redraws
 * the logo in dots, bursts it and gathers the dots into the hero's 3D figure while this screen
 * fades. Feel and timing come from config/intros.json ("intro" in the JSON, or the vibe's).
 * The fill is pure CSS, so it plays even before scripts load; a CSS failsafe clears the screen.
 */
import { useEffect, useRef } from 'react'
import { intro } from './intro'

export default function Preloader({ m }) {
  const { site } = m
  const I = site.intro
  const ref = useRef(null)
  const markRef = useRef(null)
  const L = site.logo
  const useLogo = L && L.mode !== 'badge'
  const wf = (site.fonts.display.widthFactor || 0.5) * (site.fonts.display.scale || 1)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const root = document.documentElement
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let seen = false
    try { seen = sessionStorage.getItem(`intro:${m.slug}`) === '1'; sessionStorage.setItem(`intro:${m.slug}`, '1') } catch {}
    const quick = reduce || seen
    if (quick) el.classList.add('is-quick')
    root.classList.add('intro-lock')
    const t0 = performance.now()
    const fill = quick ? 450 : I.fillMs, hold = quick ? 150 : I.holdMs
    let fired = false, timer = 0, end = 0
    const go = () => {
      if (fired) return
      fired = true
      const r = markRef.current.getBoundingClientRect()
      intro.set('go', { rect: { x: r.left, y: r.top, w: r.width, h: r.height }, logo: useLogo ? L.src : null, quick, ...I })
      el.classList.add('is-go')
      end = setTimeout(() => {
        el.classList.add('is-done')
        root.classList.remove('intro-lock')
        intro.set('done')
      }, (quick ? 500 : I.curtainMs) + 150)
    }
    const tick = () => {
      const t = performance.now() - t0
      const ready = intro.stageReady() || intro.noStage()
      if (t >= fill + hold && (ready || t >= fill + hold + 2600)) go()
      else timer = setTimeout(tick, 60)
    }
    timer = setTimeout(tick, 60)
    return () => { clearTimeout(timer); clearTimeout(end); root.classList.remove('intro-lock') }
  }, [I, L, m.slug, useLogo])

  const style = {
    '--fill-ms': `${I.fillMs}ms`, '--curtain-ms': `${I.curtainMs}ms`, '--flash': I.flash,
    ...(useLogo ? { '--logo': `url(${L.src})` } : {}),
  }
  return (
    <div ref={ref} className={`intro intro--${I.fill} curtain-${I.curtain || 'split'}`} data-intro={I.name} style={style} aria-hidden>
      <div className="intro__bg"><i className="intro__half intro__half--top" /><i className="intro__half intro__half--bottom" /></div>
      <div className="intro__flash" />
      <div className="intro__center">
        {useLogo ? (
          <div ref={markRef} className={`intro__mark intro__mark--logo${I.logoFill === 'image' ? ' intro__mark--img' : ''}`} style={{ aspectRatio: `${L.width} / ${L.height}`, width: `min(64vw, 440px, calc(30vh * ${(L.width / L.height).toFixed(3)}))` }}>
            <span className="intro__base" /><span className="intro__fill" /><span className="intro__shine" />
          </div>
        ) : (
          <div ref={markRef} className="intro__mark intro__mark--name font-display" style={{ fontSize: `min(${Math.min(16, 80 / (m.businessName.length * wf)).toFixed(2)}vw, 7rem)` }}>
            <span className="intro__base">{m.businessName}</span><span className="intro__fill">{m.businessName}</span>
          </div>
        )}
        <p className="intro__label label">{m.town}</p>
        <span className="intro__bar"><i /></span>
      </div>
    </div>
  )
}
