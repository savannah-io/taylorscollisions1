'use client'
/**
 * Shop — the e-commerce storefront section (only rendered when the mock JSON has a
 * "shop" block). An editorial header with the demo-price note, a featured/bestsellers
 * row (portrait cards, a swipe rail on phones), category pills + live search, the
 * product grid (hover zoom, quick-add size tray), a product detail view (size, colour,
 * quantity, inline size guide, related products), shipping/returns info, the size guide,
 * a shop-the-look Instagram strip and a demo newsletter signup. Adding to the cart
 * writes to the shared client-side cart store (cart.js); the cart drawer + demo
 * checkout live in CartDrawer.jsx. Nothing is ever sent anywhere.
 *
 * Optional, per mock (absent = the behaviour above, unchanged): shop.currency (suffix on every
 * price), shop.unpriced (how a piece with no price reads — it is viewed, never added to the cart),
 * shop.labels (wording), products[].sizes: [] (no size picker), priceText / priceNote / priceFrom,
 * imageFit: "contain" (studio shots sit whole on a mat instead of being cropped), look (hand-picks
 * the shop-the-look strip).
 *
 * Colours come only from the tone variables (text-fg / text-hl / --p-*), so the section
 * reads right on the dark or light ground its vibe gives it.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Icon } from './icons'
import { Title, Section, Arrow } from './ui'
import { addToCart, openCart, money, onViewProduct, lockScroll } from './cart'

const EASE = [0.16, 1, 0.3, 1]
const rise = (delay = 0) => ({ initial: { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-8% 0px' }, transition: { duration: 0.9, delay, ease: EASE } })

const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
const BagGlyph = (p) => <svg {...svg} strokeWidth="1.8" {...p}><path d="M5.5 8h13l-1 12.5h-11L5.5 8Z" /><path d="M9 10V6.5a3 3 0 0 1 6 0V10" /></svg>
const SearchGlyph = (p) => <svg {...svg} strokeWidth="1.8" {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></svg>
const CloseGlyph = (p) => <svg {...svg} strokeWidth="1.8" {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
const PlusGlyph = (p) => <svg {...svg} strokeWidth="2.2" {...p}><path d="M12 5v14M5 12h14" /></svg>
const InfoGlyph = (p) => <svg {...svg} strokeWidth="1.7" {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.6v.2" /></svg>
const CrownGlyph = (p) => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}><path d="M3 8.2 7.2 11 12 5.6 16.8 11 21 8.2 19.6 17H4.4L3 8.2Zm1.8 10.2h14.4V20H4.8v-1.6Z" /></svg>
const ViewGlyph = (p) => <svg {...svg} strokeWidth="2" {...p}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>
const IgGlyph = (p) => <svg {...svg} strokeWidth="1.8" {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" /><circle cx="12" cy="12" r="3.8" /><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" /></svg>

function ProductImage({ p, className = '', eager = false }) {
  if (!p.image?.src) {
    return (
      <div className={`grid place-items-center bg-primary-950 text-hl ${className}`} aria-hidden>
        <CrownGlyph className="h-14 w-14 opacity-70" />
      </div>
    )
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={p.image.src} alt={p.name} width={p.image.width} height={p.image.height} loading={eager ? 'eager' : 'lazy'} decoding="async" className={p.imageFit ? `${className} shop-img--mat` : className} />
}

const Badge = ({ text }) => <span className={`shop-badge ${/best|top|hot/i.test(text) ? 'shop-badge--solid' : 'shop-badge--line'}`}>{text}</span>
const Cur = ({ sh }) => (sh.currency ? <span className="shop-price__cur">{sh.currency}</span> : null)
/** A number → the price. No number → the published range (priceText) if the JSON carries one, else a quiet label. */
function Price({ p, sh, className = '' }) {
  if (p.price != null) return <span className={`font-display shop-gold ${className}`}>{p.priceFrom && <span className="shop-price__pre">From</span>}{money(p.price)}<Cur sh={sh} /></span>
  if (p.priceText) return <span className={`font-display shop-gold ${className}`}>{p.priceText}<Cur sh={sh} /></span>
  return sh.unpriced?.label
    ? <span className={`shop-unpriced ${className}`}>{sh.unpriced.label}</span>
    : <span className={`label text-fg/55 !text-[10px] ${className}`}>See the live store</span>
}

/** Quick add: a "+" on the image that opens a size tray (one-size pieces add straight away). */
function QuickAdd({ p, sh, open, setOpen, onOpen }) {
  const add = (size) => { addToCart(p, size, p.colors[0]?.name || null, 1); setOpen(false); openCart() }
  const one = p.sizes.length <= 1
  // no price → nothing to add: the button opens the piece instead
  if (p.price == null) {
    return <button type="button" className="shop-plus shop-plus--view" aria-label={`View ${p.name}`} onClick={() => onOpen(p)}><ViewGlyph /></button>
  }
  return (
    <>
      <button type="button" className="shop-plus" aria-label={one ? `Add ${p.name} to cart` : `Quick add ${p.name}: choose a size`} aria-expanded={one ? undefined : open}
        onClick={() => (one ? add(p.sizes[0] || null) : setOpen(!open))}>
        <PlusGlyph />
      </button>
      <div className={`shop-tray ${open ? 'is-open' : ''}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="label !text-[9.5px] text-white/75">Quick add{one ? '' : ' — size'}</span>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close quick add" className="grid h-6 w-6 place-items-center rounded-full text-white/70 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white [@media(hover:hover)_and_(pointer:fine)]:hidden">
            <CloseGlyph className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="shop-tray__sizes" role="group" aria-label={`Add ${p.name} to cart in size`}>
          {p.sizes.map((s) => (
            <button key={s} type="button" className="shop-size" onClick={() => add(s)} aria-label={`Add ${p.name}, size ${s}, to cart`}>{s}</button>
          ))}
          {p.sizes.length === 0 && (
            <button type="button" className="shop-size shop-size--wide" onClick={() => add(null)} aria-label={`Add ${p.name} to cart`}>Add to cart — {money(p.price, sh.currency)}</button>
          )}
        </div>
      </div>
    </>
  )
}

function ProductCard({ p, sh, onOpen }) {
  const [tray, setTray] = useState(false)
  return (
    <article className={`shop-card shop-card--hover group${p.imageFit ? ' shop-card--mat' : ''}`}>
      <div className="shop-media">
        <button type="button" className="shop-media__open" onClick={() => onOpen(p)} aria-label={`View ${p.name}`}>
          <ProductImage p={p} className="shop-media__img aspect-[4/5]" />
        </button>
        <span className="shop-media__shade" aria-hidden />
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5">
          {p.badge && <Badge text={p.badge} />}
          {p.concept && <span className="shop-badge shop-badge--quiet">Concept photo</span>}
        </div>
        <QuickAdd p={p} sh={sh} open={tray} setOpen={setTray} onOpen={onOpen} />
      </div>
      <div className="flex flex-1 flex-col pt-3.5">
        <div className="flex items-center justify-between gap-3">
          <span className="label truncate !text-[9.5px] text-fg/50">{p.category}</span>
          {p.colors.length > 0 && (
            <span className="flex shrink-0 items-center gap-1.5" aria-label={`Colours: ${p.colors.map((c) => c.name).join(', ')}`}>
              {p.colors.map((c) => <span key={c.name} className="shop-swatch" style={{ background: c.hex }} />)}
            </span>
          )}
        </div>
        <h3 className="mt-1.5 font-display text-[1.12rem] leading-[1.08] text-fg sm:text-[1.3rem]">
          <button type="button" className="shop-card__name shop-focus" onClick={() => onOpen(p)}>{p.name}</button>
        </h3>
        <Price p={p} sh={sh} className="mt-2 text-[1.2rem] sm:text-[1.35rem]" />
      </div>
    </article>
  )
}

function FeaturedCard({ p, sh, rank, onOpen }) {
  const [tray, setTray] = useState(false)
  return (
    <article className={`shop-feat shop-grain group${p.imageFit ? ' shop-feat--mat' : ''}`}>
      <button type="button" className="shop-feat__open" onClick={() => onOpen(p)} aria-label={`View ${p.name}`}>
        <ProductImage p={p} className="shop-media__img" />
      </button>
      <span className="shop-feat__shade" aria-hidden />
      <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
        {p.badge && <Badge text={p.badge} />}
        {p.concept && <span className="shop-badge shop-badge--quiet">Concept photo</span>}
      </div>
      <span className="shop-feat__rank font-display" aria-hidden>{String(rank).padStart(2, '0')}</span>
      <div className="shop-feat__cap">
        <span className="label block !text-[9.5px] text-white/65">{p.category}</span>
        <h4 className="mt-1.5 font-display text-[1.55rem] leading-[1.02] sm:text-[1.7rem]">{p.name}</h4>
        <Price p={p} sh={sh} className="mt-2 block text-[1.35rem]" />
      </div>
      <QuickAdd p={p} sh={sh} open={tray} setOpen={setTray} onOpen={onOpen} />
    </article>
  )
}

function SizeTable({ guide }) {
  return (
    <div className="shop-scroll overflow-x-auto" data-lenis-prevent>
      <table className="shop-table">
        <thead>
          <tr>{guide.head.map((h, i) => <th key={i} scope="col" className="label !text-[10px]">{h}</th>)}</tr>
        </thead>
        <tbody>
          {guide.rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j} className={j === 0 ? 'font-display text-[1.05rem]' : ''}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ProductDetail({ p, sh, products, guide, tone, onClose, onSwitch }) {
  const [size, setSize] = useState(p.sizes[Math.min(1, p.sizes.length - 1)])
  const [color, setColor] = useState(p.colors[0]?.name || null)
  const [qty, setQty] = useState(1)
  const [showGuide, setShowGuide] = useState(false)
  const reduce = useReducedMotion()
  const closeRef = useRef(null)
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    const unlock = lockScroll()
    const prev = document.activeElement
    closeRef.current?.focus({ preventScroll: true })
    return () => { window.removeEventListener('keydown', onKey); unlock(); if (prev && prev.isConnected) prev.focus?.({ preventScroll: true }) }
  }, [onClose])
  // Same category first, then the rest of the range, so the row is always full.
  const related = useMemo(() => {
    const others = products.filter((x) => x.id !== p.id)
    return [...others.filter((x) => x.category === p.category), ...others.filter((x) => x.category !== p.category)].slice(0, 4)
  }, [products, p])
  const add = () => { addToCart(p, size, color, qty); onClose(); openCart() }
  const sized = p.sizes.length > 1
  const buyable = p.price != null
  const un = sh.unpriced
  // unpriced pieces: the button closes the view, then travels to its section (the page is scroll-locked until then)
  const go = (e) => {
    const el = un?.cta?.href?.startsWith('#') ? document.getElementById(un.cta.href.slice(1)) : null
    if (!el) { onClose(); return }
    e.preventDefault()
    onClose()
    setTimeout(() => el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }), 420)
  }

  return (
    <motion.div className="fixed inset-0 z-[70] flex items-end justify-center md:items-center md:p-8" role="dialog" aria-modal="true" aria-label={p.name} data-lenis-prevent
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      <div className="shop-scrim" onClick={onClose} />
      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 48 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, y: 28 }}
        transition={{ duration: 0.55, ease: EASE }}
        className={`shop-panel shop-surface tone-${tone} relative flex max-h-[94dvh] w-full max-w-[66rem] flex-col overflow-hidden rounded-t-[1.1rem] md:max-h-[90dvh] md:rounded-theme`}
      >
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close product view" className="shop-x absolute right-3 top-3 z-20 !bg-black/55 !text-white backdrop-blur md:right-4 md:top-4">
          <CloseGlyph className="h-4 w-4" />
        </button>
        <div className="shop-scroll min-h-0 flex-1">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)]">
          <div className="shop-grain relative overflow-hidden md:sticky md:top-0 md:h-[90dvh] md:max-h-[52rem]">
            <ProductImage p={p} eager className="aspect-[4/5] h-full w-full object-cover md:aspect-auto" />
            <span className={p.imageFit ? 'shop-mat-tint' : 'pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/25'} aria-hidden />
            <div className="pointer-events-none absolute left-3.5 top-3.5 flex flex-col items-start gap-1.5 md:left-4 md:top-4">
              {p.badge && <Badge text={p.badge} />}
              {p.concept && <span className="shop-badge shop-badge--quiet">Concept photo</span>}
            </div>
          </div>

          <div className="flex min-w-0 flex-col px-5 pb-6 pt-6 md:px-9 md:pb-9 md:pt-12">
            <span className="label !text-[10px] text-hl">{p.category}</span>
            <h3 className="mt-2.5 font-display text-[2.3rem] leading-[0.95] text-fg md:text-[3.1rem]">{p.name}</h3>
            <div className="mt-3.5 flex items-center gap-3">
              <Price p={p} sh={sh} className="text-[1.75rem] md:text-[2rem]" />
              {p.price != null && <span className="shop-badge shop-badge--quiet !bg-fg/10 !text-fg/70">{p.priceNote || sh.labels?.priceTag || 'Demo price'}</span>}
              {p.price == null && p.priceText && p.priceNote && <span className="shop-badge shop-badge--quiet !bg-fg/10 !text-fg/70">{p.priceNote}</span>}
            </div>
            {p.blurb && <p className="mt-4 text-[0.98rem] leading-relaxed text-fg/70">{p.blurb}</p>}
            {p.concept && <p className="shop-note mt-3"><InfoGlyph />Concept photo — shown to preview the storefront.</p>}

            <span className="shop-rule mt-6" aria-hidden />

            {p.sizes.length > 0 && <div className="mt-6">
              <div className="flex items-center justify-between gap-3">
                <span className="shop-field !mb-0">{buyable ? <>Size <span className="text-fg">— {size}</span></> : 'Sizes'}</span>
                {sized && guide && (
                  <button type="button" className="shop-link !text-[0.78rem]" onClick={() => setShowGuide(!showGuide)} aria-expanded={showGuide}>{guide.title}</button>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Choose a size">
                {buyable
                  ? p.sizes.map((s) => <button key={s} type="button" className="shop-opt" onClick={() => setSize(s)} aria-pressed={size === s}>{s}</button>)
                  : p.sizes.map((s) => <span key={s} className="shop-opt shop-opt--static">{s}</span>)}
              </div>
              <AnimatePresence initial={false}>
                {showGuide && guide && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
                    <div className="mt-4 rounded-theme-sm border border-fg/[0.12] px-1 pb-1 pt-0.5">
                      <SizeTable guide={guide} />
                      {guide.note && <p className="px-3 pb-2.5 pt-1 text-xs text-fg/55">{guide.note}</p>}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>}

            {p.colors.length > 0 && (
              <div className="mt-6">
                <span className="shop-field !mb-0">Colour <span className="text-fg">— {color}</span></span>
                <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Choose a colour">
                  {p.colors.map((c) => (
                    <button key={c.name} type="button" className="shop-color" onClick={() => setColor(c.name)} aria-pressed={color === c.name} aria-label={c.name} title={c.name}>
                      <span style={{ background: c.hex }} aria-hidden />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {sh.shippingRates === 'calculated' && (
              <p className="shop-note mt-6"><Icon name="truck" />{buyable ? 'Shipping is calculated at checkout' : 'Ships from the store'}{sh.pickup ? ` · ${sh.pickup}` : ''}</p>
            )}

            {!buyable ? (
              <>
                {un?.note && !p.priceText && <p className="shop-note shop-note--box mt-5"><InfoGlyph />{un.note}</p>}
                <div className={`shop-surface tone-${tone} sticky bottom-0 z-10 -mx-5 mt-6 border-t border-fg/[0.12] px-5 pb-4 pt-4 md:static md:mx-0 md:border-0 md:p-0`}>
                  <div className="flex items-stretch gap-2.5">
                    {un?.cta && <a href={un.cta.href} onClick={go} className="btn-cta btn-cta-primary min-w-0 flex-1 !px-3">{un.cta.label}<Arrow /></a>}
                    <button type="button" onClick={onClose} className={`btn-cta btn-cta-ghost min-w-0 !px-4 ${un?.cta ? '' : 'flex-1'}`}>Keep Browsing</button>
                  </div>
                </div>
              </>
            ) : (
            <div className={`shop-surface tone-${tone} sticky bottom-0 z-10 -mx-5 mt-7 border-t border-fg/[0.12] px-5 pb-4 pt-4 md:static md:mx-0 md:border-0 md:p-0`}>
              <div className="flex items-stretch gap-2.5">
                <div className="shop-qty" role="group" aria-label="Quantity">
                  <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button>
                  <output aria-live="polite">{qty}</output>
                  <button type="button" onClick={() => setQty(Math.min(99, qty + 1))} aria-label="Increase quantity">+</button>
                </div>
                <button type="button" onClick={add} className="btn-cta btn-cta-primary min-w-0 flex-1 !px-3">
                  <BagGlyph /> Add to Cart{p.price != null ? ` — ${money(p.price * qty, sh.currency)}` : ''}
                </button>
              </div>
              <p className="mt-3 text-center text-xs text-fg/55 md:text-left">Demo checkout — no payment is processed on this concept page.</p>
            </div>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <div className="border-t border-fg/[0.12] px-5 pb-8 pt-7 md:px-9 md:pb-10 md:pt-9">
            <h4 className="font-display text-[1.5rem] text-fg md:text-[1.8rem]">You may also like</h4>
            <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4 md:gap-4">
              {related.map((r) => (
                <button key={r.id} type="button" onClick={() => onSwitch(r)} className={`shop-card shop-focus group text-left${r.imageFit ? ' shop-card--mat' : ''}`} aria-label={`View ${r.name}`}>
                  <span className="shop-media block">
                    <ProductImage p={r} className="shop-media__img aspect-[4/5]" />
                    <span className="shop-media__shade" aria-hidden />
                  </span>
                  <span className="label mt-3 block truncate !text-[9.5px] text-fg/50">{r.category}</span>
                  <span className="mt-1 block font-display text-[1.02rem] leading-tight text-fg">{r.name}</span>
                  <Price p={r} sh={sh} className="mt-1 block text-[1.05rem]" />
                </button>
              ))}
            </div>
          </div>
        )}
        </div>
      </motion.div>
    </motion.div>
  )
}

function SizeGuide({ guide }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-fg/[0.12]">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="shop-size-guide"
        className="shop-focus group flex w-full items-center justify-between gap-4 py-6 text-left">
        <span className="flex items-baseline gap-4">
          <span className="label !text-[10px] text-hl">Fit</span>
          <span className="font-display text-[1.6rem] text-fg sm:text-[2rem]">{guide.title}</span>
        </span>
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border border-fg/20 text-fg transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:border-hl ${open ? 'rotate-45' : ''}`}>
          <PlusGlyph className="h-4 w-4" />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id="shop-size-guide" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} className="overflow-hidden">
            <div className="pb-7">
              <SizeTable guide={guide} />
              {guide.note && <p className="shop-note mt-4"><InfoGlyph />{guide.note}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Newsletter({ nl }) {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  return (
    <motion.div className="shop-news" {...rise()}>
      <div className="grid items-end gap-7 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <span className="eyebrow">Newsletter</span>
          <h3 className="mt-4 font-display text-fg h-sub">{nl.title}</h3>
          {nl.text && <p className="mt-4 max-w-md text-[0.98rem] leading-relaxed text-fg/70">{nl.text}</p>}
        </div>
        <div className="lg:col-span-6">
          {done ? (
            <p role="status" className="shop-note shop-note--box !text-[0.92rem] !text-fg">
              <Icon name="check-badge" className="!h-5 !w-5" /> {nl.successMessage}
            </p>
          ) : (
            <form className="flex flex-col gap-2.5 sm:flex-row" onSubmit={(e) => { e.preventDefault(); if (email.trim()) setDone(true) }}>
              <label className="sr-only" htmlFor="shop-newsletter-email">Email address</label>
              <input id="shop-newsletter-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" autoComplete="email" className="shop-input !h-[3.1rem] min-w-0 sm:flex-1" />
              <button type="submit" className="btn-cta btn-cta-primary shrink-0">{nl.buttonLabel}<Arrow /></button>
            </form>
          )}
          <p className="mt-3 text-[11.5px] text-fg/45">Demo signup on a concept page — nothing is sent or stored.</p>
        </div>
      </div>
    </motion.div>
  )
}

/** A sub-heading inside the shop: index label, display title, a rule running out to the right. */
function SubHead({ index, title, children }) {
  return (
    <div className="flex items-end gap-4 sm:gap-6">
      <div className="min-w-0">
        <span className="label !text-[10px] text-hl">{index}</span>
        <h3 className="mt-2 font-display text-[1.9rem] leading-none text-fg sm:text-[2.6rem]">{title}</h3>
      </div>
      <span className="shop-rule mb-2 hidden flex-1 sm:block" aria-hidden />
      {children && <div className="mb-0.5 ml-auto shrink-0">{children}</div>}
    </div>
  )
}

export default function ShopSection({ m }) {
  const shop = m.site.shop
  const tone = m.site.style.tones.shop === 'dark' ? 'dark' : 'light'
  const products = useMemo(() => shop?.products || [], [shop])
  const [cat, setCat] = useState('All')
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(null)
  const close = useCallback(() => setActive(null), [])
  const cats = useMemo(() => ['All', ...new Set(products.map((p) => p.category))], [products])
  const featured = useMemo(() => products.filter((p) => p.featured), [products])
  // Shop the look links out to their Instagram, so it leads with their own photos, never concept shots.
  const looks = useMemo(() => {
    const own = products.filter((p) => p.image?.src && !p.concept)
    const picked = own.filter((p) => p.look)
    if (picked.length >= 3) return picked.slice(0, 6)
    return (own.length >= 3 ? own : products.filter((p) => p.image?.src)).slice(0, 6)
  }, [products])
  useEffect(() => onViewProduct((id) => { const p = products.find((x) => x.id === id); if (p) setActive(p) }), [products])
  if (!shop) return null

  const q = query.trim().toLowerCase()
  const visible = products.filter((p) => (cat === 'All' || p.category === cat) && (!q || `${p.name} ${p.category} ${p.badge || ''}`.toLowerCase().includes(q)))
  const reset = () => { setCat('All'); setQuery('') }

  return (
    <Section m={m} id="shop" area="shop" form="lattice" className="py-20 sm:py-28">
      {/* the stage's lattice is parked off-screen here: nothing moves behind the products */}
      <span className="shop-hero__stage" data-stage-box aria-hidden />
      <div className="container z-content">
        {/* header */}
        <div className="grid items-end gap-7 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-5 sm:mb-6">{shop.eyebrow}</p>
            <Title lines={shop.title.map((l, i) => (i === shop.title.length - 1 && shop.title.length > 1 ? `*${l}*` : l))} accent={false} accentLine={-1} hlClass="shop-gold" className="font-display text-fg h-section" />
          </div>
          <motion.div className="lg:col-span-5 lg:pb-2" {...rise(0.1)}>
            {shop.text && <p className="lede text-fg/75">{shop.text}</p>}
            {shop.note && <p className="shop-note shop-note--box mt-5"><InfoGlyph />{shop.note}</p>}
          </motion.div>
        </div>

        {/* featured / bestsellers */}
        {featured.length > 0 && (
          <div className="mt-14 sm:mt-20">
            <SubHead index={`${String(featured.length).padStart(2, '0')} pieces`} title={shop.featuredTitle} />
            <motion.div className="shop-feat-row mt-6 sm:mt-8" {...rise(0.05)}>
              {featured.map((p, i) => <FeaturedCard key={p.id} p={p} sh={shop} rank={i + 1} onOpen={setActive} />)}
            </motion.div>
          </div>
        )}

        {/* the full range: filter + search + grid */}
        <div className="mt-16 sm:mt-24">
          <SubHead index={`${String(products.length).padStart(2, '0')} pieces`} title="Shop All" />
          <div className="mt-6 flex flex-col gap-4 sm:mt-8 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
            <div className="shop-pills" role="group" aria-label="Filter by category">
              {cats.map((c) => (
                <button key={c} type="button" className="shop-pill" onClick={() => setCat(c)} aria-pressed={cat === c}>
                  {c}<sup>{c === 'All' ? products.length : products.filter((p) => p.category === c).length}</sup>
                </button>
              ))}
            </div>
            <div className="shop-search">
              <SearchGlyph className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-fg/45" />
              <label className="sr-only" htmlFor="shop-search">Search the shop</label>
              <input id="shop-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={shop.labels?.search || 'Search the drop'} className="shop-input" autoComplete="off" />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-fg/60 transition-colors hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-[rgb(var(--hl))]">
                  <CloseGlyph className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
          <p className="label mt-5 !text-[10px] text-fg/50" role="status" aria-live="polite">
            Showing {visible.length} of {products.length}{cat !== 'All' ? ` — ${cat}` : ''}{q ? ` — “${query.trim()}”` : ''}
          </p>

          {visible.length ? (
            <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-4 sm:gap-y-12 lg:grid-cols-3 xl:grid-cols-4">
              <AnimatePresence mode="popLayout" initial={false}>
                {visible.map((p) => (
                  <motion.div key={p.id} layout initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.5, ease: EASE }}>
                    <ProductCard p={p} sh={shop} onOpen={setActive} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="mt-5 rounded-theme border border-fg/[0.12] px-6 py-14 text-center" role="status">
              <p className="font-display text-[1.6rem] text-fg">Nothing matches that yet</p>
              <p className="mt-2 text-sm text-fg/60">Try another name or category.</p>
              <button type="button" onClick={reset} className="btn-cta btn-cta-ghost mt-6">Show everything</button>
            </div>
          )}
        </div>

        {/* shipping · returns · checkout, then the size guide */}
        {(shop.shipping.length > 0 || shop.sizeGuide) && (
          <div className="mt-16 sm:mt-24">
            {shop.shipping.length > 0 && (
              <div className="shop-info" style={{ '--n': shop.shipping.length }}>
                {shop.shipping.map((b, i) => (
                  <motion.div key={b.title} {...rise(i * 0.08)}>
                    <div className="flex items-center gap-3">
                      <Icon name={b.icon} className="h-6 w-6 text-hl" strokeWidth={1.4} />
                      <h3 className="font-display text-[1.35rem] text-fg">{b.title}</h3>
                    </div>
                    <p className="mt-3 max-w-sm text-[0.94rem] leading-relaxed text-fg/70">{b.body}</p>
                  </motion.div>
                ))}
              </div>
            )}
            {shop.sizeGuide && <SizeGuide guide={shop.sizeGuide} />}
          </div>
        )}

        {/* shop the look */}
        {shop.instagram && looks.length > 0 && (
          <div className="mt-16 sm:mt-24">
            <SubHead index={shop.instagramHandle || 'Instagram'} title={shop.lookTitle}>
              <a href={shop.instagram} target="_blank" rel="noopener noreferrer" className="btn-cta btn-cta-ghost !hidden sm:!inline-flex" style={{ '--btn-h': '2.75rem', '--btn-px': '1.15rem' }}>
                <IgGlyph /> Follow<Arrow />
              </a>
            </SubHead>
            <motion.div className={`mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 ${looks.length >= 6 ? 'sm:grid-cols-3 lg:grid-cols-6' : looks.length === 5 ? 'sm:grid-cols-5' : looks.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-4'}`} {...rise(0.05)}>
              {looks.map((p) => (
                <a key={p.id} href={shop.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} — see it on Instagram ${shop.instagramHandle || ''}`.trim()} className="shop-look shop-grain">
                  <ProductImage p={p} />
                  <span className="shop-look__over" aria-hidden>
                    <span className="label !text-[9.5px]">{p.name}</span>
                    <IgGlyph className="h-5 w-5 shrink-0" />
                  </span>
                </a>
              ))}
            </motion.div>
            <a href={shop.instagram} target="_blank" rel="noopener noreferrer" className="btn-cta btn-cta-ghost mt-5 w-full sm:!hidden">
              <IgGlyph /> Follow {shop.instagramHandle || 'on Instagram'}<Arrow />
            </a>
          </div>
        )}

        {shop.newsletter && <div className="mt-16 sm:mt-24"><Newsletter nl={shop.newsletter} /></div>}
      </div>

      {/* outside .z-content on purpose: the overlay must stack above the fixed header */}
      <AnimatePresence>
        {active && (
          <ProductDetail key={active.id} p={active} sh={shop} products={products} guide={shop.sizeGuide} tone={tone}
            onClose={close} onSwitch={setActive} />
        )}
      </AnimatePresence>
    </Section>
  )
}
