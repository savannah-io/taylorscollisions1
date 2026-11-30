'use client'
/**
 * Page-wide effects, all switchable from the JSON "effects" block:
 * the 3D stage, Lenis smooth scroll, the dot + ring cursor with magnetic buttons,
 * the scroll progress line and a film grain. Each one stays off for reduced-motion users.
 */
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { intro } from './intro'
import Aurora from './Aurora'

// Start downloading the 3D stage as soon as this script runs (not after the first effects).
const stageChunk = typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? import('../stage/Stage') : null
const Stage = dynamic(() => stageChunk || import('../stage/Stage'), { ssr: false, loading: () => null })

function canGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false }
}

export default function Chrome({ m }) {
  const { site } = m
  const fx = site.effects
  const [env, setEnv] = useState(null)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const gl = !reduce && canGL()
    if (!gl || !fx.particles) intro.noStage(true)
    setEnv({ reduce, fine, gl })
  }, [])

  // Lenis smooth scroll (wheel/trackpad; touch keeps native scrolling).
  useEffect(() => {
    if (!env || env.reduce || !fx.smoothScroll) return
    let lenis, on = true
    import('lenis').then(({ default: Lenis }) => {
      if (!on) return
      lenis = new Lenis({ autoRaf: true, anchors: { offset: -92 }, lerp: 0.1 })
    })
    return () => { on = false; lenis?.destroy() }
  }, [env, fx.smoothScroll])

  if (!env) return null
  return (
    <>
      {env.gl && fx.aurora && <Aurora colors={site.theme.colors} reduce={env.reduce} />}
      {env.gl && (fx.particles || fx.waves) && (
        <Stage particles={fx.particles} waves={fx.waves} model={m.model} colors={site.theme.colors} font={site.fonts.display} upper={site.fonts.display.upper} name={m.businessName} />
      )}
      <ScrollProgress />
      {fx.grain && !env.reduce && <div className="grain" aria-hidden />}
      {fx.cursorRing && env.fine && !env.reduce && !site.cursor && <Cursor />}
      {fx.actionBar && (site.hero.primaryCta || m.phone) && <ActionBar m={m} />}
    </>
  )
}

function ScrollProgress() {
  const ref = useRef(null)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      raf = 0
      const h = document.documentElement.scrollHeight - window.innerHeight
      if (ref.current) ref.current.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(tick) }
    tick()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [])
  return <div ref={ref} className="scroll-progress" aria-hidden />
}

function Cursor() {
  const el = useRef(null)
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('has-cursor')
    const pos = { x: -100, y: -100, tx: -100, ty: -100 }
    let raf = 0
    const loop = () => {
      pos.x += (pos.tx - pos.x) * 0.22; pos.y += (pos.ty - pos.y) * 0.22
      if (el.current) el.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      pos.tx = e.clientX; pos.ty = e.clientY
      const c = el.current
      if (!c) return
      c.classList.add('is-live')
      c.classList.toggle('is-hover', !!e.target.closest?.('a, button, [role="button"], input, textarea, select, label'))
    }
    const leave = () => el.current?.classList.remove('is-live')
    const down = () => el.current?.classList.add('is-down')
    const up = () => el.current?.classList.remove('is-down')
    window.addEventListener('pointermove', move, { passive: true })
    root.addEventListener('mouseleave', leave)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)

    // Magnetic buttons: they lean toward the pointer.
    const mags = Array.from(document.querySelectorAll('.btn-cta, [data-magnetic]'))
    const offs = mags.map((b) => {
      const mm = (e) => {
        const r = b.getBoundingClientRect()
        b.style.translate = `${((e.clientX - (r.left + r.width / 2)) * 0.22).toFixed(1)}px ${((e.clientY - (r.top + r.height / 2)) * 0.3).toFixed(1)}px`
      }
      const ml = () => { b.style.translate = '' }
      b.style.transition = 'translate 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), color 0.35s, border-color 0.35s, box-shadow 0.35s'
      b.addEventListener('mousemove', mm); b.addEventListener('mouseleave', ml)
      return () => { b.removeEventListener('mousemove', mm); b.removeEventListener('mouseleave', ml) }
    })
    return () => {
      root.classList.remove('has-cursor')
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      root.removeEventListener('mouseleave', leave)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      offs.forEach((f) => f())
    }
  }, [])
  return (
    <div className="cur" ref={el} aria-hidden>
      <div className="cur__dot" />
      <div className="cur__ring" />
    </div>
  )
}

/** Phones: Book + Call pinned to the bottom once the hero has scrolled away (hidden over the footer). */
function ActionBar({ m }) {
  const { site, phone } = m
  const [on, setOn] = useState(false)
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const f = document.getElementById('contact')
      const footerIn = f && f.getBoundingClientRect().top < window.innerHeight - 40
      setOn(window.scrollY > window.innerHeight * 0.75 && !footerIn)
    }
    const fire = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', fire, { passive: true })
    return () => { window.removeEventListener('scroll', fire); cancelAnimationFrame(raf) }
  }, [])
  const cta = site.hero.primaryCta
  return (
    <div className={`action-bar md:hidden tone-${site.style.grounds === 'light' ? 'light' : 'dark'} ${on ? 'is-on' : ''}`} aria-hidden={!on}>
      {cta && <a href={cta.href} className="btn-cta btn-cta-primary flex-1" tabIndex={on ? 0 : -1}>{cta.label}</a>}
      {phone && (
        <a href={`tel:${phone.tel}`} className={`btn-cta btn-cta-ghost ${cta ? '' : 'flex-1'}`} tabIndex={on ? 0 : -1} aria-label={`Call ${phone.display}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 4h3.2l1.6 4.2-2.1 1.3a11 11 0 0 0 5.3 5.3l1.3-2.1 4.2 1.6v3.2a1.5 1.5 0 0 1-1.5 1.5A15.5 15.5 0 0 1 4 5.5 1.5 1.5 0 0 1 5.5 4z" /></svg>
          Call
        </a>
      )}
    </div>
  )
}
