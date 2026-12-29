'use client'
/**
 * Shop — the e-commerce storefront section (only rendered when the mock JSON has a
 * "shop" block). Category filtering, live search, a featured/bestsellers row, a
 * product detail view (size + colour + quantity), a size guide, shipping/returns
 * info, a shop-the-look Instagram strip and a demo newsletter signup. Adding to
 * the cart writes to the shared client-side cart store (cart.js); the cart drawer
 * + demo checkout live in CartDrawer.jsx. Nothing is ever sent anywhere.
 */
import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Icon } from './icons'
import { Title, Section, Arrow } from './ui'
import { addToCart, openCart, money } from './cart'

const ease = [0.22, 1, 0.36, 1]
const INPUT = 'w-full px-4 py-3 rounded-theme-sm bg-white ring-1 ring-primary-900/10 focus:ring-2 focus:ring-primary-500 focus:outline-none text-primary-900 placeholder:text-primary-300 transition-shadow text-sm'

const BagGlyph = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
    <path d="M5.5 8h13l-1 12.5h-11L5.5 8Z" /><path d="M9 10V6.5a3 3 0 0 1 6 0V10" />
  </svg>
)
const SearchGlyph = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden {...p}>
    <circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" />
  </svg>
)
const CloseGlyph = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)
const CrownGlyph = (p) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M3 8.2 7.2 11 12 5.6 16.8 11 21 8.2 19.6 17H4.4L3 8.2Zm1.8 10.2h14.4V20H4.8v-1.6Z" />
  </svg>
)
const IgGlyph = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" /><circle cx="12" cy="12" r="3.8" /><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
  </svg>
)

function ProductImage({ p, className = '' }) {
  if (!p.image?.src) {
    return (
      <div className={`grid place-items-center bg-primary-950 text-hl ${className}`} aria-hidden>
        <CrownGlyph className="w-14 h-14 opacity-70" />
      </div>
    )
  }
  return <img src={p.image.src} alt={p.name} loading="lazy" className={`object-cover ${className}`} />
}

function ProductCard({ p, onOpen }) {
  const quickAdd = (e) => {
    e.stopPropagation()
    addToCart(p, p.sizes[Math.min(1, p.sizes.length - 1)], p.colors[0]?.name || null, 1)
    openCart()
  }
  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-theme bg-white text-left shadow-[0_18px_40px_-24px_rgb(var(--ink)/0.35)] ring-1 ring-primary-900/10 cursor-pointer focus-within:ring-2 focus-within:ring-primary-500"
      onClick={() => onOpen(p)}
    >
      <div className="relative overflow-hidden">
        <ProductImage p={p} className="aspect-square w-full transition-transform duration-500 group-hover:scale-[1.04]" />
        {p.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-primary-950/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-hl">
            {p.badge}
          </span>
        )}
        {p.concept && (
          <span className="absolute bottom-3 left-3 rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-semibold text-primary-900/70">
            Concept photo
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <span className="label !text-[10px] text-primary-900/45">{p.category}</span>
        <h3 className="font-display text-[1.15rem] leading-tight text-primary-950">{p.name}</h3>
        <div className="mt-auto flex items-center justify-between pt-2">
          {p.price != null
            ? <span className="text-[1.05rem] font-bold text-primary-950">{money(p.price)}</span>
            : <span className="text-sm font-semibold text-primary-900/50">See the live store</span>}
          <button
            type="button"
            onClick={quickAdd}
            aria-label={`Add ${p.name} to cart`}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary-950 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-primary-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            <BagGlyph className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      </div>
    </article>
  )
}

function ProductDetail({ p, products, onClose, onSwitch }) {
  const [size, setSize] = useState(p.sizes[Math.min(1, p.sizes.length - 1)])
  const [color, setColor] = useState(p.colors[0]?.name || null)
  const [qty, setQty] = useState(1)
  const reduce = useReducedMotion()
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  const related = products.filter((x) => x.id !== p.id && x.category === p.category).slice(0, 4)
  const add = () => { addToCart(p, size, color, qty); onClose(); openCart() }
  return (
    <motion.div
      className="fixed inset-0 z-[70] grid place-items-center p-3 sm:p-6"
      role="dialog" aria-modal="true" aria-label={p.name}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-primary-950/70 backdrop-blur-[2px]" onClick={onClose} />
      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: 0.3, ease }}
        className="relative max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-theme bg-white shadow-2xl"
      >
        <button
          type="button" onClick={onClose} aria-label="Close product view"
          className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-primary-900 shadow ring-1 ring-primary-900/10 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
        >
          <CloseGlyph className="h-4 w-4" />
        </button>
        <div className="grid sm:grid-cols-2">
          <div className="relative">
            <ProductImage p={p} className="aspect-square h-full w-full sm:aspect-auto sm:min-h-[420px]" />
            {p.badge && (
              <span className="absolute left-3 top-3 rounded-full bg-primary-950/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-hl">{p.badge}</span>
            )}
          </div>
          <div className="flex flex-col p-5 sm:p-7">
            <span className="label !text-[10px] text-primary-900/45">{p.category}</span>
            <h3 className="mt-1 font-display text-[1.9rem] leading-none text-primary-950">{p.name}</h3>
            {p.price != null && <p className="mt-2 text-xl font-bold text-primary-950">{money(p.price)}</p>}
            {p.blurb && <p className="mt-3 text-sm leading-relaxed text-primary-900/70">{p.blurb}</p>}
            {p.concept && <p className="mt-2 text-xs font-semibold text-primary-900/45">Concept photo — shown to preview the storefront.</p>}

            <div className="mt-5">
              <span className="label !text-[10px] text-primary-900/55">Size — {size}</span>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Choose a size">
                {p.sizes.map((s) => (
                  <button
                    key={s} type="button" onClick={() => setSize(s)} aria-pressed={size === s}
                    className={`min-w-[2.75rem] rounded-lg px-3 py-2 text-sm font-bold ring-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${size === s ? 'bg-primary-950 text-white ring-primary-950' : 'bg-white text-primary-900 ring-primary-900/15 hover:ring-primary-500'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {p.colors.length > 0 && (
              <div className="mt-5">
                <span className="label !text-[10px] text-primary-900/55">Colour — {color}</span>
                <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Choose a colour">
                  {p.colors.map((c) => (
                    <button
                      key={c.name} type="button" onClick={() => setColor(c.name)} aria-pressed={color === c.name} aria-label={c.name}
                      className={`flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 text-sm font-semibold ring-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${color === c.name ? 'bg-primary-950 text-white ring-primary-950' : 'bg-white text-primary-900 ring-primary-900/15 hover:ring-primary-500'}`}
                    >
                      <span className="h-5 w-5 rounded-full ring-1 ring-black/20" style={{ background: c.hex }} aria-hidden />
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex items-stretch gap-3">
              <div className="flex items-center rounded-theme-sm ring-1 ring-primary-900/15" aria-label="Quantity">
                <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity" className="px-3 py-2 text-lg font-bold text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-l-theme-sm">−</button>
                <span className="w-8 text-center text-sm font-bold text-primary-950" aria-live="polite">{qty}</span>
                <button type="button" onClick={() => setQty(Math.min(99, qty + 1))} aria-label="Increase quantity" className="px-3 py-2 text-lg font-bold text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-r-theme-sm">+</button>
              </div>
              <button type="button" onClick={add} className="btn-cta btn-cta-primary flex-1">
                <BagGlyph className="mr-2 h-4 w-4" /> Add to Cart{p.price != null ? ` — ${money(p.price * qty)}` : ''}
              </button>
            </div>
            <p className="mt-3 text-center text-xs text-primary-900/50">Demo checkout — no payment is processed on this concept page.</p>
          </div>
        </div>

        {related.length > 0 && (
          <div className="border-t border-primary-900/10 p-5 sm:p-7">
            <h4 className="font-display text-[1.25rem] text-primary-950">You may also like</h4>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {related.map((r) => (
                <button
                  key={r.id} type="button" onClick={() => onSwitch(r)}
                  className="group overflow-hidden rounded-theme-sm bg-primary-50 text-left ring-1 ring-primary-900/10 transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                >
                  <ProductImage p={r} className="aspect-square w-full" />
                  <span className="block p-2.5">
                    <span className="block truncate text-[0.8rem] font-bold text-primary-950">{r.name}</span>
                    {r.price != null && <span className="text-[0.8rem] font-semibold text-primary-900/60">{money(r.price)}</span>}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

function SizeGuide({ guide }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-10 overflow-hidden rounded-theme bg-white ring-1 ring-primary-900/10">
      <button
        type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
      >
        <span className="flex items-center gap-3">
          <span className="icon-chip !h-10 !w-10"><Icon name="swatch" className="h-5 w-5" /></span>
          <span className="font-display text-[1.3rem] text-primary-950">{guide.title}</span>
        </span>
        <span className={`text-primary-900/50 transition-transform duration-300 ${open ? 'rotate-90' : ''}`}><Arrow className="h-5 w-5" /></span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease }} className="overflow-hidden"
          >
            <div className="overflow-x-auto px-5 pb-5">
              <table className="w-full min-w-[420px] border-collapse text-sm">
                <thead>
                  <tr>
                    {guide.head.map((h, i) => (
                      <th key={i} className="border-b-2 border-primary-950/70 px-3 py-2 text-left label !text-[10px] text-primary-900/60">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {guide.rows.map((r, i) => (
                    <tr key={i} className={i % 2 ? 'bg-primary-50/70' : ''}>
                      {r.map((c, j) => (
                        <td key={j} className={`px-3 py-2 ${j === 0 ? 'font-bold text-primary-950' : 'text-primary-900/75'}`}>{c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {guide.note && <p className="mt-3 text-xs text-primary-900/55">{guide.note}</p>}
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
    <div className="mt-10 rounded-theme bg-primary-950 p-6 text-white sm:p-8">
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-md">
          <h3 className="font-display text-[1.6rem] leading-tight">{nl.title}</h3>
          {nl.text && <p className="mt-1 text-sm text-white/70">{nl.text}</p>}
        </div>
        {done ? (
          <p role="status" className="flex items-center gap-2 rounded-theme-sm bg-white/10 px-4 py-3 text-sm font-semibold text-hl">
            <Icon name="check-badge" className="h-5 w-5" /> {nl.successMessage}
          </p>
        ) : (
          <form
            className="flex w-full max-w-sm gap-2"
            onSubmit={(e) => { e.preventDefault(); if (email.trim()) setDone(true) }}
          >
            <label className="sr-only" htmlFor="shop-newsletter-email">Email address</label>
            <input
              id="shop-newsletter-email" type="email" required value={email}
              onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com"
              className="min-w-0 flex-1 rounded-theme-sm bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/40 ring-1 ring-white/20 focus:outline-none focus:ring-2 focus:ring-[rgb(var(--hl))]"
            />
            <button type="submit" className="btn-cta btn-cta-primary shrink-0">{nl.buttonLabel}</button>
          </form>
        )}
      </div>
      <p className="mt-4 text-[11px] text-white/40">Demo signup on a concept page — nothing is sent or stored.</p>
    </div>
  )
}

export default function ShopSection({ m }) {
  const shop = m.site.shop
  const products = useMemo(() => shop?.products || [], [shop])
  const [cat, setCat] = useState('All')
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(null)
  const cats = useMemo(() => ['All', ...new Set(products.map((p) => p.category))], [products])
  const featured = useMemo(() => products.filter((p) => p.featured), [products])
  const visible = products.filter((p) =>
    (cat === 'All' || p.category === cat) &&
    (!query.trim() || `${p.name} ${p.category} ${p.badge || ''}`.toLowerCase().includes(query.trim().toLowerCase())))
  if (!shop) return null

  return (
    <Section m={m} id="shop" area="shop" form="lattice">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-xl">
          <span className="eyebrow"><span className="text-hl">◆</span> {shop.eyebrow}</span>
          <Title as="h2" lines={shop.title} className="h-section mt-3" />
          {shop.text && <p className="lede mt-4">{shop.text}</p>}
          {shop.note && <p className="mt-3 text-xs font-semibold text-primary-900/50">{shop.note}</p>}
        </div>
        <div className="relative w-full max-w-xs">
          <SearchGlyph className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-primary-900/35" />
          <label className="sr-only" htmlFor="shop-search">Search the drop</label>
          <input
            id="shop-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tees, hoodies, sets…" className={`${INPUT} !pl-10`}
          />
        </div>
      </div>

      {featured.length > 0 && (
        <div className="mt-12">
          <h3 className="flex items-center gap-2.5 font-display text-[1.55rem] text-primary-950">
            <Icon name="fire" className="h-6 w-6 text-hl" /> {shop.featuredTitle}
          </h3>
          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {featured.map((p) => <ProductCard key={p.id} p={p} onOpen={setActive} />)}
          </div>
        </div>
      )}

      <div className="mt-12 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {cats.map((c) => (
          <button
            key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c}
            className={`rounded-full px-4 py-2 text-sm font-bold ring-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${cat === c ? 'bg-primary-950 text-white ring-primary-950' : 'bg-white text-primary-900 ring-primary-900/15 hover:ring-primary-500'}`}
          >
            {c}
          </button>
        ))}
      </div>

      {visible.length ? (
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((p) => <ProductCard key={p.id} p={p} onOpen={setActive} />)}
        </div>
      ) : (
        <p className="mt-6 rounded-theme bg-white px-5 py-8 text-center text-sm font-semibold text-primary-900/60 ring-1 ring-primary-900/10" role="status">
          Nothing matches that search yet — try another name or category.
        </p>
      )}

      {shop.shipping.length > 0 && (
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {shop.shipping.map((b, i) => (
            <div key={i} className="card !p-5">
              <span className="icon-chip !h-10 !w-10"><Icon name={b.icon} className="h-5 w-5" /></span>
              <h3 className="h-card mt-3 !text-[1.15rem]">{b.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-primary-900/70">{b.body}</p>
            </div>
          ))}
        </div>
      )}

      {shop.sizeGuide && <SizeGuide guide={shop.sizeGuide} />}

      {shop.instagram && products.length > 0 && (
        <div className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2.5 font-display text-[1.55rem] text-primary-950">
              <IgGlyph className="h-6 w-6 text-hl" /> {shop.lookTitle}
            </h3>
            <a
              href={shop.instagram} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-800 transition-colors hover:text-primary-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded"
            >
              {shop.instagramHandle || 'Follow on Instagram'} <Arrow className="h-4 w-4" />
            </a>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {products.slice(0, 6).map((p) => (
              <a
                key={p.id} href={shop.instagram} target="_blank" rel="noreferrer"
                aria-label={`${p.name} on Instagram`}
                className="group relative block overflow-hidden rounded-theme-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              >
                <ProductImage p={p} className="aspect-square w-full transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute inset-0 grid place-items-center bg-primary-950/0 text-white opacity-0 transition-all duration-300 group-hover:bg-primary-950/45 group-hover:opacity-100">
                  <IgGlyph className="h-6 w-6" />
                </span>
              </a>
            ))}
          </div>
        </div>
      )}

      {shop.newsletter && <Newsletter nl={shop.newsletter} />}

      <AnimatePresence>
        {active && (
          <ProductDetail
            key={active.id} p={active} products={products}
            onClose={() => setActive(null)}
            onSwitch={(r) => setActive(r)}
          />
        )}
      </AnimatePresence>
    </Section>
  )
}
