'use client'
/**
 * Info strip (desktop) + a full-width nav bar: transparent over the hero, frosted with a hairline
 * once you scroll. Its colours — and the logo's — follow the section underneath (light/dark).
 * Phones: logo + two matching round buttons (call, menu) that open a full-screen menu.
 */
import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { mapsHref } from '@/lib/format'
import { Logo, Arrow } from './ui'
import { useCartCount, openCart } from './cart'

const PhoneGlyph = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M5.5 4h3.2l1.6 4.2-2.1 1.3a11 11 0 0 0 5.3 5.3l1.3-2.1 4.2 1.6v3.2a1.5 1.5 0 0 1-1.5 1.5A15.5 15.5 0 0 1 4 5.5 1.5 1.5 0 0 1 5.5 4z" /></svg>
)
const MenuGlyph = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" {...p}><path d="M5 9h14M5 15h14" /></svg>
)
const BagGlyph = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M5.5 8h13l-1 12.5h-11L5.5 8Z" /><path d="M9 10V6.5a3 3 0 0 1 6 0V10" /></svg>
)

/** Cart button with a live count badge — only on storefront mocks (site.shop). `labelled` = the desktop pill. */
function CartButton({ m, labelled = false, className = '' }) {
  const count = useCartCount(m.slug)
  const label = count ? `Open cart, ${count} item${count === 1 ? '' : 's'}` : 'Open cart'
  if (labelled) {
    return (
      <button type="button" onClick={openCart} aria-label={label} className={`shop-cart-btn ${className}`}>
        <BagGlyph className="w-[18px] h-[18px]" />
        <span>Cart</span>
        <span key={count} className={`shop-cart-count ${count ? 'is-on' : ''}`} aria-hidden>{count}</span>
      </button>
    )
  }
  return (
    <button type="button" onClick={openCart} aria-label={label} className={`relative shop-cart-icon ${className}`}>
      <BagGlyph className="w-5 h-5" />
      {count > 0 && <span key={count} className="shop-cart-count is-on" aria-hidden>{count}</span>}
    </button>
  )
}

/** Storefront announcement bar: one clean centred line (short on phones), slides away on scroll. */
function Announce({ m }) {
  const a = m.site.announcement
  const long = a.hours || m.town
  const short = a.mobilePill || m.town
  return (
    <div className="shop-announce">
      <p className="label container">
        <span className="hidden md:inline">{long}</span>
        <span className="md:hidden">{short}{a.mobilePill && m.town ? <><i aria-hidden />{m.town}</> : null}</span>
      </p>
    </div>
  )
}

export default function Header({ m }) {
  const { site, phone, address } = m
  const [scrolled, setScrolled] = useState(false)
  const [tone, setTone] = useState(site.style.tones.hero === 'dark' ? 'dark' : 'light')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const nav = site.nav
  const sheetTone = site.style.grounds === 'light' ? 'light' : 'dark'

  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      setScrolled(window.scrollY > 24)
      let t = null
      for (const s of document.querySelectorAll('[data-stage]')) { const r = s.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) { t = s.dataset.tone; break } }
      if (t) setTone(t)
      let a = 0
      nav.forEach((n, i) => { const el = n.href.startsWith('#') && n.href.length > 1 && document.querySelector(n.href); if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) a = i })
      setActive(a)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [nav])

  useEffect(() => { document.documentElement.style.overflow = open ? 'hidden' : '' }, [open])

  return (
    <header className={`site-header tone-${tone} ${scrolled ? 'is-scrolled' : ''}${site.shop ? ` has-announce ${open ? 'menu-open' : ''}` : ''}`}>
      {site.shop ? <Announce m={m} /> : (
      <div className="info-strip hidden md:flex">
        <div className="container flex items-center justify-between label !text-[10.5px]">
          <div className="flex items-center gap-7">
            {phone && <a href={`tel:${phone.tel}`} className="link-u">{phone.display}</a>}
            {address && site.announcement.showAddress && <a href={mapsHref(address)} target="_blank" rel="noopener noreferrer" className="link-u hidden lg:inline-flex">{address}</a>}
            {!phone && !address && <span>{m.town}</span>}
          </div>
          {site.announcement.hours && <span>{site.announcement.hours}</span>}
        </div>
      </div>
      )}

      <div className="nav-bar">
        <nav className="container nav-row">
          <a href="#top" className={`shrink-0 h-[30px] md:h-[34px] flex items-center ${site.logoWithName ? 'max-w-[80vw] md:max-w-[400px]' : 'max-w-[58vw] md:max-w-[250px]'}`} aria-label={`${m.businessName} — home`}>
            <Logo site={site} name={m.businessName} surface={tone} className="h-full" />
          </a>
          <div className={`hidden md:flex items-center gap-8 ml-auto${site.shop ? ' shop-nav' : ''}`}>
            {nav.map((item, i) => <a key={item.label} href={item.href} className={`nav-link ${i === active ? 'is-on' : ''}`}>{item.label}</a>)}
          </div>
          {site.shop && <CartButton m={m} labelled className="ml-4" />}
          {site.navCta && <a href={site.navCta.href} className="hidden md:inline-flex btn-cta btn-cta-primary nav-cta ml-4">{site.navCta.label}</a>}
          <div className="md:hidden ml-auto flex items-center gap-2">
            {site.shop && <CartButton m={m} className="icon-btn" />}
            {phone && <a href={`tel:${phone.tel}`} aria-label={`Call ${phone.display}`} className="icon-btn"><PhoneGlyph className="w-[18px] h-[18px]" /></a>}
            <button onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="icon-btn"><MenuGlyph className="w-5 h-5" /></button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div className={`fixed inset-0 z-[70] md:hidden flex flex-col sec-${sheetTone === 'light' ? 'light' : 'dark'}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <div className="container nav-row">
              <span className={`h-[30px] flex items-center ${site.logoWithName ? 'max-w-[80vw]' : 'max-w-[58vw]'}`}><Logo site={site} name={m.businessName} surface={sheetTone} className="h-full" /></span>
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="icon-btn ml-auto">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            <nav className="container flex-1 flex flex-col justify-center pb-6">
              {site.announcement.mobilePill && <p className="eyebrow mb-7">{site.announcement.mobilePill}</p>}
              {nav.map((item, i) => (
                <motion.a key={item.label} href={item.href} onClick={() => setOpen(false)} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-baseline justify-between py-4 border-b border-fg/10 font-display text-[2.6rem] leading-none" style={{ fontSize: `calc(2.4rem * var(--display-scale, 1))` }}>
                  {item.label}<span className="label opacity-40">{String(i + 1).padStart(2, '0')}</span>
                </motion.a>
              ))}
            </nav>
            <div className="container pb-8 grid gap-2.5">
              {site.navCta && <a href={site.navCta.href} onClick={() => setOpen(false)} className="btn-cta btn-cta-primary w-full">{site.navCta.label}<Arrow /></a>}
              {phone && <a href={`tel:${phone.tel}`} className="btn-cta btn-cta-ghost w-full">Call {phone.display}</a>}
              {site.announcement.hours && <p className="label opacity-55 text-center pt-3">{site.announcement.hours}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
