'use client'
/** Info strip + floating glass nav. Its colours (and the logo's) follow the section under it. */
import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { mapsHref } from '@/lib/format'
import { Logo, Arrow } from './ui'

const PhoneGlyph = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
)

export default function Header({ m }) {
  const { site, phone, address } = m
  const [scrolled, setScrolled] = useState(false)
  const [tone, setTone] = useState('dark')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const nav = site.nav

  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      setScrolled(window.scrollY > 24)
      const secs = document.querySelectorAll('[data-stage]')
      let t = 'dark'
      for (const s of secs) { const r = s.getBoundingClientRect(); if (r.top <= 60 && r.bottom > 60) { t = s.dataset.tone; break } }
      setTone(t)
      // which nav target is on screen
      let a = 0
      nav.forEach((n, i) => { const el = n.href.startsWith('#') && document.querySelector(n.href); if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) a = i })
      setActive(a)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [nav])

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`} data-tone={tone}>
      {/* info strip — desktop */}
      <div className="info-strip hidden md:flex">
        <div className="container flex items-center justify-between label !text-[10.5px]">
          <div className="flex items-center gap-6">
            {phone && <a href={`tel:${phone.tel}`} className="link-u">{phone.display}</a>}
            {address && site.announcement.showAddress && <a href={mapsHref(address)} target="_blank" rel="noopener noreferrer" className="link-u hidden lg:inline-flex">{address}</a>}
            {!phone && !address && <span>{m.town}</span>}
          </div>
          {site.announcement.hours && (
            <span className="inline-flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-[pulse-dot_2s_ease-in-out_infinite]" />{site.announcement.hours}</span>
          )}
        </div>
      </div>

      <div className="container">
        <nav className="nav-pill">
          <a href="#top" className="shrink-0 h-8 md:h-9 flex items-center max-w-[52vw] md:max-w-[240px]" aria-label={`${m.businessName} — home`}>
            <Logo site={site} name={m.businessName} surface={tone} className="h-full" />
          </a>
          <div className="hidden md:flex items-center gap-7 ml-auto mr-3">
            {nav.map((item, i) => (
              <a key={item.label} href={item.href} className={`nav-link ${i === active ? 'is-on' : ''}`}>{item.label}</a>
            ))}
          </div>
          {site.navCta && (
            <a href={site.navCta.href} className={`hidden md:inline-flex btn-cta nav-cta ${tone === 'dark' ? 'btn-cta-light' : 'btn-cta-primary'}`}>
              {site.navCta.label}<Arrow />
            </a>
          )}
          <div className="md:hidden ml-auto flex items-center gap-1.5">
            {phone && (
              <a href={`tel:${phone.tel}`} aria-label={`Call ${phone.display}`} className="w-10 h-10 grid place-items-center rounded-full" style={{ borderColor: 'color-mix(in srgb, currentColor 18%, transparent)' }}>
                <PhoneGlyph className="w-[18px] h-[18px]" />
              </a>
            )}
            <button onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="h-10 pl-4 pr-3 rounded-full inline-flex items-center gap-2 label !text-[10.5px]" style={{ border: '1px solid color-mix(in srgb, currentColor 18%, transparent)' }}>
              Menu <span className="grid gap-[3px]" aria-hidden><i className="block w-3.5 h-px bg-current" /><i className="block w-3.5 h-px bg-current" /></span>
            </button>
          </div>
        </nav>
      </div>

      {/* phone menu sheet */}
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[70] md:hidden sec-dark flex flex-col" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
            <div className="container flex items-center justify-between h-[68px]">
              <span className="h-8 flex items-center max-w-[60vw]"><Logo site={site} name={m.businessName} surface="dark" className="h-full" /></span>
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="h-10 px-4 rounded-full label !text-[10.5px]" style={{ border: '1px solid rgb(255 255 255 / .2)' }}>Close</button>
            </div>
            <nav className="container flex-1 flex flex-col justify-center">
              {site.announcement.mobilePill && <span className="eyebrow text-primary-200 mb-6">{site.announcement.mobilePill}</span>}
              {nav.map((item, i) => (
                <motion.a key={item.label} href={item.href} onClick={() => setOpen(false)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-baseline gap-4 py-3.5 border-t border-white/10 font-display text-[2.4rem] leading-none">
                  <span className="label text-primary-300 !text-[10px]">{String(i + 1).padStart(2, '0')}</span>{item.label}
                </motion.a>
              ))}
            </nav>
            <div className="container pb-8 space-y-3">
              {site.navCta && <a href={site.navCta.href} onClick={() => setOpen(false)} className="btn-cta btn-cta-primary w-full">{site.navCta.label}<Arrow /></a>}
              {phone && <a href={`tel:${phone.tel}`} className="btn-cta btn-cta-ghost w-full">Call {phone.display}</a>}
              {site.announcement.hours && <p className="label text-white/55 text-center pt-2">{site.announcement.hours}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
