'use client'
/**
 * Footer: a glowing closing panel (title, buttons, contact chips), the business name spelled in
 * dots by the stage, then three cards — Visit (with a pulsing pin), Hours (today highlighted),
 * About + socials — and a bottom bar with the mandatory mock line.
 */
import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { MOCK_FOOTER_LINE } from '@/lib/constants'
import { mapsHref } from '@/lib/format'
import { Logo, Title, Arrow } from './ui'

const SOCIAL_ICONS = {
  facebook: <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.378 14.192 5 15.115 5H18V0h-3.808C10.596 0 9 1.583 9 4.615V8z" />,
  instagram: <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />,
  linkedin: <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />,
  x: <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />,
  tiktok: <path d="M19.6 6.7a5 5 0 0 1-3.9-4.4V2h-3.4v13.4a2.9 2.9 0 1 1-2-2.7V9.2a6.3 6.3 0 1 0 5.4 6.2V8.6a8.3 8.3 0 0 0 3.9 1.3V6.6z" />,
  youtube: <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />,
}
const LinkGlyph = () => <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
/** Which weekdays a row like "Mon – Fri", "Sat & Sun", "Daily" covers (null = can't tell). */
function rowDays(txt) {
  const t = String(txt || '').toLowerCase()
  if (/daily|every ?day|7 days/.test(t)) return [0, 1, 2, 3, 4, 5, 6]
  const idx = (w) => DAYS.findIndex((d) => w.startsWith(d))
  const out = new Set()
  for (const part of t.split(/,|&|\band\b|\//)) {
    const r = part.split(/[–—-]|\bto\b|\bthru\b|\bthrough\b/).map((x) => x.trim()).filter(Boolean)
    if (r.length === 2 && idx(r[0]) >= 0 && idx(r[1]) >= 0) { for (let d = idx(r[0]); ; d = (d + 1) % 7) { out.add(d); if (d === idx(r[1])) break } }
    else if (r.length === 1 && idx(r[0]) >= 0) out.add(idx(r[0]))
  }
  return out.size ? [...out] : null
}

const Pin = () => (
  <svg className="foot-map" viewBox="0 0 220 120" aria-hidden>
    {Array.from({ length: 11 * 6 }, (_, i) => { const x = 10 + (i % 11) * 20, y = 10 + Math.floor(i / 11) * 20, d = Math.hypot(x - 110, y - 60); return <circle key={i} cx={x} cy={y} r={1.6} fill="currentColor" opacity={Math.max(0.08, 0.5 - d / 220)} /> })}
    <circle cx="110" cy="60" r="10" className="foot-map__pulse" /><circle cx="110" cy="60" r="10" className="foot-map__pulse foot-map__pulse--2" />
    <path d="M110 40c-7 0-12 5-12 11.5C98 60 110 70 110 70s12-10 12-18.5C122 45 117 40 110 40z" className="foot-map__pin" /><circle cx="110" cy="51.5" r="4" fill="rgb(var(--deep-bg))" />
  </svg>
)

/** A real Google Map, mounted only when the footer comes near the screen, tinted to the theme. */
function MapFrame({ map, name }) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setOn(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { rootMargin: '600px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`foot-mapframe ${loaded ? 'is-loaded' : ''}`}>
      <Pin />
      {on && (
        <iframe title={`Map: ${name}`} src={map.src} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen onLoad={() => setLoaded(true)} />
      )}
      <span className="foot-mapframe__tint" aria-hidden />
    </div>
  )
}

export default function Footer({ m }) {
  const { site, phone, email, address } = m
  const f = site.footer
  const wf = (site.fonts.display.widthFactor || 0.5) * (site.fonts.display.scale || 1) * (site.fonts.display.upper ? 1 : 0.9)
  const name = m.businessName
  const markSize = `min(${Math.min(17, 92 / (name.length * wf)).toFixed(2)}vw, ${Math.floor(Math.min(240, 1200 / (name.length * wf)))}px)`
  const links = [...(site.navCta ? [site.navCta] : []), ...site.nav.filter((n) => n.href !== '#top' && n.href !== site.navCta?.href)]
  const [today, setToday] = useState(-1)
  useEffect(() => setToday(new Date().getDay()), [])
  const ease = [0.16, 1, 0.3, 1]
  const rise = (d = 0) => ({ initial: { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-8% 0px' }, transition: { duration: 1, delay: d, ease } })

  return (
    <footer id="contact" className="relative w-full overflow-hidden sec-footer" data-stage="text" data-tone="dark">
      <div className="container z-content pt-20 sm:pt-28">
        {/* closing panel */}
        <motion.div className="cta-panel" {...rise()}>
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-8">
              {f.kicker && <p className="eyebrow mb-6">{f.kicker}</p>}
              <Title lines={[f.title]} accent={Boolean(site.fonts.accent)} hlClass="text-hl" className="font-display text-white h-section" />
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              {f.button && <a href={f.button.href} className="btn-cta btn-cta-light">{f.button.label}<Arrow /></a>}
              {phone && <a href={`tel:${phone.tel}`} className="btn-cta btn-cta-ghost">Call {phone.display}</a>}
            </div>
          </div>
          {(phone || email || address) && (
            <div className="flex flex-wrap gap-2.5 mt-9 pt-7 border-t border-white/10">
              {phone && <a href={`tel:${phone.tel}`} className="chip"><span className="chip__dot" />{phone.display}</a>}
              {email && <a href={`mailto:${email}`} className="chip break-all"><span className="chip__dot" />{email}</a>}
              {address && <a href={mapsHref(address)} target="_blank" rel="noopener noreferrer" className="chip"><span className="chip__dot" />{address}</a>}
            </div>
          )}
        </motion.div>

        {/* the name, in dots */}
        <div className="footer-mark my-14 sm:my-20" aria-hidden style={{ height: `calc(${markSize} * 1.15)` }}>
          <span className="footer-mark-text font-display inline-block" data-stage-box style={{ fontSize: markSize }}>{name}</span>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-12 gap-3">
          <motion.div className={`card foot-card md:col-span-2 ${site.map ? 'lg:col-span-6' : 'lg:col-span-4'}`} {...rise(0)}>
            <p className="label text-hl mb-4">Visit</p>
            {site.map ? <MapFrame map={site.map} name={name} /> : <Pin />}
            {address
              ? <a href={mapsHref(address)} target="_blank" rel="noopener noreferrer" className="block text-white text-[1.08rem] leading-snug mt-4">{site.addressLines[0]}{site.addressLines[1] && (<><br /><span className="text-white/70">{site.addressLines[1]}</span></>)}</a>
              : <p className="text-white text-[1.08rem] mt-4">{m.town}</p>}
            {address && <a href={mapsHref(address)} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex link-u label text-hl">Get directions<Arrow className="w-3.5 h-3.5" /></a>}
          </motion.div>

          <motion.div className={`card foot-card ${site.map ? 'lg:col-span-3' : 'lg:col-span-4'}`} {...rise(0.08)}>
            <p className="label text-hl mb-4">Hours</p>
            {site.hoursRows.length ? (
              <dl className="text-[0.98rem]">
                {site.hoursRows.map((row, i) => {
                  const on = today >= 0 && (rowDays(row.days) || []).includes(today)
                  return (
                    <div key={i} className={`flex justify-between gap-4 py-2.5 border-b border-white/[0.07] last:border-0 ${on ? 'foot-today' : ''}`}>
                      <dt className={on ? 'text-white' : 'text-white/65'}>{on && <span className="foot-today__dot" />}{row.days}{on && <span className="label text-hl ml-2 !text-[9.5px]">Today</span>}</dt>
                      <dd className={row.closed ? 'text-white/45' : 'text-white'}>{row.time}</dd>
                    </div>
                  )
                })}
              </dl>
            ) : (
              <>
                <p className="text-white text-[1.08rem]">{phone ? 'Call for hours' : 'Get in touch for hours'}</p>
                {phone && <a href={`tel:${phone.tel}`} className="mt-4 inline-flex link-u label text-hl">{phone.display}<Arrow className="w-3.5 h-3.5" /></a>}
              </>
            )}
            {f.extraLink && <a href={f.extraLink.href} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex link-u label text-hl">{f.extraLink.label}<Arrow className="w-3.5 h-3.5" /></a>}
          </motion.div>

          <motion.div className={`card foot-card ${site.map ? 'lg:col-span-3' : 'lg:col-span-4'}`} {...rise(0.16)}>
            <div className={`mb-5 flex items-center ${site.logoWithName || !site.logo ? 'min-h-10 max-w-full' : 'h-10 max-w-[240px]'}`}><Logo site={site} name={name} surface="dark" className={site.logo ? 'h-full max-w-full' : 'max-w-full'} wrapName /></div>
            {f.about && <p className="text-white/75 leading-relaxed text-[0.95rem] line-clamp-5 mb-5">{f.about}</p>}
            {site.social.length > 0 && (
              <div className="flex items-center gap-2">
                {site.social.map(({ network, href }) => (
                  <a key={network} href={href} target="_blank" rel="noopener noreferrer" aria-label={network} data-magnetic
                    className="w-10 h-10 grid place-items-center rounded-full text-white/85 hover:text-[rgb(var(--ink))] hover:bg-white transition-colors duration-300" style={{ border: '1px solid rgb(255 255 255 / .16)' }}>
                    {SOCIAL_ICONS[network] ? <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">{SOCIAL_ICONS[network]}</svg> : <LinkGlyph />}
                  </a>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        <div className="mt-14 py-7 border-t border-white/10 flex flex-col lg:flex-row justify-between items-center gap-5">
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {links.map((l) => <a key={l.label} href={l.href} className="nav-link !opacity-70 hover:!opacity-100">{l.label}</a>)}
          </nav>
          <p className="label text-white/45 !text-[10px] order-last lg:order-none">© {new Date().getFullYear()} {name}</p>
          <p className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12.5px] text-white/85" style={{ border: '1px solid rgb(255 255 255 / .14)', background: 'rgb(255 255 255 / .04)' }} data-mock-line>
            <span className="w-1.5 h-1.5 rounded-full bg-primary-300" aria-hidden />
            <span>{MOCK_FOOTER_LINE}</span>
          </p>
        </div>
        {m.model?.attributionRequired && (
          <p className="pb-8 text-center lg:text-left text-white/35 text-[11px] leading-relaxed" data-credits>3D model: {m.model.attributionText}</p>
        )}
      </div>
    </footer>
  )
}
