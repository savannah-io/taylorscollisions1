'use client'
/** Ported from Taylor's Header.tsx — announcement bar + nav + mobile menu. All content from the mock JSON. */
import { PhoneIcon, MapPinIcon, Bars3Icon, XMarkIcon, ClockIcon } from '@heroicons/react/24/solid'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { mapsHref } from '@/lib/format'

export function Logo({ site, businessName, className = '', large = false }) {
  if (site.logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={site.logo.src} alt={site.logo.alt} width={site.logo.width} height={site.logo.height} className={`h-auto object-contain ${className}`} />
  }
  return (
    <span className={`font-display text-primary-900 leading-[0.9] tracking-[0.04em] block ${large ? 'text-[2.4rem]' : 'text-[1.7rem] md:text-[2.1rem]'}`}>
      {businessName}
    </span>
  )
}

export default function Header({ m }) {
  const { site, phone, address } = m
  const [isScrolled, setIsScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const nav = site.nav

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="w-full fixed top-0 left-0 right-0 z-50">
      {/* Announcement / contact bar — desktop */}
      <div className="announce-bar w-full hidden md:block">
        <div className="container mx-auto px-4">
          <div className="h-8 flex items-center justify-between text-[12.5px]">
            <div className="flex items-center gap-6">
              {phone && (
                <a href={`tel:${phone.tel}`} className="group flex items-center gap-2 hover:text-primary-100 transition-colors">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white/20 group-hover:bg-white/30 transition-colors">
                    <PhoneIcon className="h-3 w-3" />
                  </span>
                  <span className="font-semibold tracking-wide">{phone.display}</span>
                </a>
              )}
              {phone && address && site.announcement.showAddress && <span className="w-px h-4 bg-white/25" />}
              {address && site.announcement.showAddress && (
                <a href={mapsHref(address)} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-2 hover:text-primary-100 transition-colors">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white/20 group-hover:bg-white/30 transition-colors">
                    <MapPinIcon className="h-3 w-3" />
                  </span>
                  <span className="font-medium tracking-wide">{address}</span>
                </a>
              )}
              {!phone && !address && <span className="font-semibold tracking-wide">{m.town}</span>}
            </div>
            {site.announcement.hours && (
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 ring-1 ring-white/15">
                <ClockIcon className="h-3 w-3 text-primary-100" />
                <span className="text-[12.5px] font-semibold tracking-wide">{site.announcement.hours}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Announcement bar — mobile compact */}
      <div className="announce-bar w-full md:hidden">
        <div className="container mx-auto px-3">
          <div className="h-[26px] flex items-center justify-between text-[11.5px]">
            {phone ? (
              <a href={`tel:${phone.tel}`} className="flex items-center gap-1.5 font-semibold tracking-wide">
                <PhoneIcon className="h-3 w-3" />
                <span>{phone.display}</span>
              </a>
            ) : (
              <span className="font-semibold tracking-wide">{m.town}</span>
            )}
            {site.announcement.mobilePill && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 ring-1 ring-white/15 font-semibold tracking-[0.14em] uppercase text-[10.5px]">
                <span className="w-1 h-1 rounded-full bg-white animate-pulse" />
                {site.announcement.mobilePill}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div className={`w-full transition-all duration-300 ${isScrolled ? 'bg-white/95 backdrop-blur shadow-[0_8px_24px_-12px_rgb(var(--p-600)/0.18)]' : 'bg-white md:bg-white/97 md:backdrop-blur-sm'}`}>
        <div className="container mx-auto px-4">
          <nav className="flex items-center justify-between h-12 md:h-16">
            <a href="#top" className="relative group shrink-0" aria-label={`${m.businessName} — home`}>
              <Logo site={site} businessName={m.businessName} className="w-[155px] sm:w-[200px] md:w-[250px] max-h-11 md:max-h-14" />
            </a>
            <div className="hidden md:flex items-center gap-7 ml-auto mr-7">
              {nav.map((item, i) => (
                <a key={item.label} href={item.href} className={`nav-link ${i === 0 ? 'active' : ''}`}>{item.label}</a>
              ))}
            </div>
            {site.navCta && (
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} className="hidden md:block">
                <a href={site.navCta.href} className="inline-flex items-center justify-center h-11 px-6 rounded-md font-display tracking-[0.14em] uppercase text-[0.92rem] text-white bg-gradient-to-r from-primary-600 to-primary-500 shadow-[0_12px_28px_-12px_rgb(var(--p-600)/0.55)] hover:shadow-[0_18px_36px_-12px_rgb(var(--p-600)/0.7)] transition-shadow">
                  {site.navCta.label}
                </a>
              </motion.div>
            )}
            <button
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-primary-700 hover:bg-primary-50 active:bg-primary-100 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              onClick={() => setOpen(!open)}
              aria-label="Toggle mobile menu"
              aria-expanded={open}
            >
              {open ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
            </button>
          </nav>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-primary-950/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 24, stiffness: 320 }}
              className="absolute right-0 top-0 h-full w-72 bg-white shadow-2xl flex flex-col"
            >
              <div className="px-5 pt-5 pb-4 border-b border-primary-100">
                <a href="#top" onClick={() => setOpen(false)}><Logo site={site} businessName={m.businessName} className="w-[180px] max-h-14" /></a>
              </div>
              <nav className="flex-1 px-3 py-4">
                <ul className="flex flex-col space-y-1">
                  {nav.map((item, i) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={`block px-3 py-2.5 rounded-lg font-display tracking-[0.14em] uppercase text-base transition-colors ${i === 0 ? 'bg-primary-50 text-primary-700' : 'text-primary-900 hover:bg-primary-50/70 hover:text-primary-600'}`}
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="border-t border-primary-100 bg-gradient-to-b from-primary-50/40 to-white px-5 py-4 space-y-3">
                {phone && (
                  <a href={`tel:${phone.tel}`} className="flex items-center gap-3 text-primary-900 hover:text-primary-600 transition-colors">
                    <PhoneIcon className="h-4 w-4 text-primary-600" />
                    <span className="font-semibold text-sm">{phone.display}</span>
                  </a>
                )}
                {site.announcement.hours && (
                  <div className="flex items-center gap-3 text-primary-900/70">
                    <ClockIcon className="h-4 w-4 text-primary-600" />
                    <span className="text-xs font-medium">{site.announcement.hours}</span>
                  </div>
                )}
                {site.navCta && (
                  <a href={site.navCta.href} onClick={() => setOpen(false)} className="w-full inline-flex items-center justify-center h-11 px-6 rounded-md font-display tracking-[0.14em] uppercase text-[0.92rem] text-white bg-gradient-to-r from-primary-600 to-primary-500 shadow-[0_12px_28px_-12px_rgb(var(--p-600)/0.55)] mt-1">
                    {site.navCta.label}
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
