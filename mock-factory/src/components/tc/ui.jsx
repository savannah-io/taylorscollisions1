'use client'
/** Shared pieces: word-reveal titles (with the italic accent), tilt cards, the arrow, the logo. */
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

const EASE = [0.16, 1, 0.3, 1]

/** Split "a *b c* d" into [[word, emphasised]]. */
function tokens(line) {
  const out = []
  String(line).split(/(\*[^*]+\*)/).forEach((seg) => {
    if (!seg) return
    const em = seg.startsWith('*') && seg.endsWith('*') && seg.length > 2
    const body = em ? seg.slice(1, -1) : seg
    body.trim().split(/\s+/).filter(Boolean).forEach((w) => out.push([w, em]))
  })
  return out
}

/**
 * A heading whose words rise out of masks as it scrolls in. `lines` = array of strings
 * (falsy skipped). The line at `accentLine` (default: the second) is set in the accent
 * italic when the mock has an accent font, else in the highlight colour. *word* = accent too.
 */
export function Title({ as = 'h2', lines, accent, accentLine = 1, className = '', hlClass = '', lineClass = '', delay = 0, animate = 'inView', play = true, style }) {
  const reduce = useReducedMotion()
  const list = (Array.isArray(lines) ? lines : [lines]).filter(Boolean)
  const Tag = motion[as] || motion.h2
  const container = { hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: delay } } }
  const word = { hidden: reduce ? { opacity: 0 } : { y: '110%' }, show: { y: 0, opacity: 1, transition: { duration: 0.95, ease: EASE } } }
  const trigger = animate === 'mount' ? { initial: 'hidden', animate: play ? 'show' : 'hidden' } : { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '-10% 0px' } }
  return (
    <Tag className={className} variants={container} {...trigger} aria-label={list.join(' ').replace(/\*/g, '')} style={style}>
      {list.map((line, li) => {
        const isHl = li === accentLine && list.length > 1
        return (
          <span key={li} className={`block ${lineClass} ${isHl ? hlClass : ''}`} aria-hidden>
            {tokens(line).map(([w, em], wi) => {
              const acc = (em || isHl) && accent
              return (
                <span key={wi}>
                  <span className="w-mask"><motion.span variants={word} className={acc ? 'accent' : em ? hlClass : ''}>{w}</motion.span></span>
                  {' '}
                </span>
              )
            })}
          </span>
        )
      })}
    </Tag>
  )
}

/** **bold** → <strong>. */
export function Rich({ text }) {
  return String(text).split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>
  )
}

export const Arrow = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5 12h14" /><path d="M13 6l6 6-6 6" />
  </svg>
)

/** A card that tilts toward the pointer in 3D with a spotlight under it (pointer devices only). */
export function TiltCard({ as = 'div', className = '', children, max = 7, ...rest }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const Tag = as
  const move = (e) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
    ref.current.style.transform = `perspective(900px) rotateX(${((0.5 - y) * max).toFixed(2)}deg) rotateY(${((x - 0.5) * max).toFixed(2)}deg) translateZ(0)`
    ref.current.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
    ref.current.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
  }
  const leave = () => { if (ref.current) ref.current.style.transform = '' }
  return (
    <Tag ref={ref} className={`tilt relative ${className}`} onPointerMove={move} onPointerLeave={leave} {...rest}>
      <span className="tilt-spot" aria-hidden />
      {children}
    </Tag>
  )
}

/**
 * The business logo, made to sit right on any surface:
 *  original = their colours (when they contrast), mono = one colour (currentColor) cut from the
 *  logo's shape, badge = their image framed (busy background that couldn't be removed).
 */
export function Logo({ site, name, surface = 'light', className = '', wrapName = false }) {
  const L = site.logo
  if (!L) return <span className={`font-display block text-[1.35rem] md:text-[1.6rem] ${wrapName ? 'leading-[1.05] min-w-0' : 'leading-none whitespace-nowrap'} ${className}`}>{name}</span>
  let mode = site.logoStyle || 'auto'
  if (L.mode === 'badge' && mode !== 'original') mode = 'badge'
  if (mode === 'auto') mode = surface === 'light' ? (L.luma > 0.62 ? 'mono' : 'original') : L.luma < 0.45 ? 'mono' : 'original'
  const mark = (cls) => {
    if (mode === 'mono') {
      return <span role="img" aria-label={L.alt} className={`logo-mono ${cls}`} style={{ WebkitMaskImage: `url(${L.src})`, maskImage: `url(${L.src})`, aspectRatio: `${L.width} / ${L.height}` }} />
    }
    // eslint-disable-next-line @next/next/no-img-element
    const img = <img src={L.src} alt={L.alt} width={L.width} height={L.height} className={mode === 'badge' ? '' : `logo-img ${cls}`} />
    return mode === 'badge' ? <span className={`logo-badge ${cls}`}>{img}</span> : img
  }
  // Badge/seal/icon logos don't carry the name in their artwork — Ju's nav rule (Nov 30, 2026):
  // when the JSON sets logo.withName, the name rides beside the mark in the display font.
  if (site.logoWithName) {
    return (
      <span className={`inline-flex items-center gap-2.5 md:gap-3 min-w-0 ${className}`}>
        {mark(wrapName ? 'h-10 shrink-0' : 'h-full shrink-0')}
        <span className={`font-display text-[0.95rem] md:text-[1.15rem] ${wrapName ? 'leading-[1.05] min-w-0' : 'leading-none whitespace-nowrap'}`}>{name}</span>
      </span>
    )
  }
  return mark(className)
}

/**
 * A page section on the ground its vibe gives it (light / tint / dark / brand — site.style.tones),
 * registered with the 3D stage as `form`.
 */
export function Section({ m, tone: forced, area, id, form, side, className = '', children }) {
  const tone = forced || m.site.style.tones[area] || 'light'
  return (
    <section id={id} className={`relative overflow-hidden sec-${tone} ${className}`} data-stage={form} data-tone={tone === 'light' || tone === 'tint' ? 'light' : 'dark'} data-stage-side={side}>
      {children}
    </section>
  )
}

/** Counts a number up when it scrolls into view ("11 yrs", "$20", "5.0", "155+"); text without a number stays as is. */
export function CountUp({ value, play = true, duration = 1.6 }) {
  const ref = useRef(null)
  const str = String(value)
  const mt = str.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/)
  useEffect(() => {
    const el = ref.current
    if (!el || !mt || !play) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const target = Number(mt[2].replace(/,/g, '')), dec = (mt[2].split('.')[1] || '').length
    // Preserve authored grouping: years like "1994" must not become "1,994"; "2,140" keeps its comma.
    const grouped = mt[2].includes(',')
    const fmt = (v) => `${mt[1]}${dec ? v.toFixed(dec) : grouped ? Math.round(v).toLocaleString('en-US') : String(Math.round(v))}${mt[3]}`
    if (reduce) { el.textContent = fmt(target); return }
    let raf = 0, t0 = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const tick = (now) => {
        if (!t0) t0 = now
        const k = Math.min(1, (now - t0) / (duration * 1000))
        el.textContent = fmt(target * (1 - Math.pow(1 - k, 3)))
        if (k < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.4 })
    el.textContent = fmt(0)
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [str, play, duration]) // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref}>{str}</span>
}
