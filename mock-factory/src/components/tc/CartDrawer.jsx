'use client'
/**
 * Cart drawer + demo checkout (rendered only when the mock has a "shop" block).
 * Slides over the page from the header cart button or an Add to Cart click.
 * Views: cart (line items, quantities, subtotal) → checkout (contact / shipping /
 * payment presentation + order summary) → confirmation with an order number.
 * DEMO ONLY: placing an order clears the local cart and shows a confirmation —
 * no payment is processed and nothing is transmitted (the page CSP blocks posts).
 */
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Icon } from './icons'
import { useCartItems, useCartUi, closeCart, setQty, removeItem, clearCart, cartSubtotal, money } from './cart'

const ease = [0.22, 1, 0.36, 1]
const FREE_SHIP_OVER = 100
const SHIP_FLAT = 8.95
const INPUT = 'w-full px-4 py-3 rounded-theme-sm bg-white ring-1 ring-primary-900/10 focus:ring-2 focus:ring-primary-500 focus:outline-none text-primary-900 placeholder:text-primary-300 transition-shadow text-sm'
const LABEL = 'block label !text-[10px] text-primary-900/55 mb-2'

const CloseGlyph = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)
const TrashGlyph = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </svg>
)

function QtyStepper({ item }) {
  return (
    <div className="flex items-center rounded-lg ring-1 ring-primary-900/15">
      <button type="button" onClick={() => setQty(item.key, item.qty - 1)} aria-label={`Decrease quantity of ${item.name}`} className="px-2.5 py-1.5 text-base font-bold text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-l-lg">−</button>
      <span className="w-7 text-center text-[0.8rem] font-bold text-primary-950" aria-live="polite">{item.qty}</span>
      <button type="button" onClick={() => setQty(item.key, item.qty + 1)} aria-label={`Increase quantity of ${item.name}`} className="px-2.5 py-1.5 text-base font-bold text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-r-lg">+</button>
    </div>
  )
}

function Summary({ subtotal }) {
  const shipping = subtotal >= FREE_SHIP_OVER || subtotal === 0 ? 0 : SHIP_FLAT
  return { shipping, total: subtotal + shipping }
}

export default function CartDrawer({ m }) {
  const shop = m.site.shop
  const items = useCartItems(m.slug)
  const { open } = useCartUi()
  const [view, setView] = useState('cart')
  const [order, setOrder] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', address: '', city: '', zip: '', card: '', expiry: '', cvc: '' })
  const reduce = useReducedMotion()
  const subtotal = cartSubtotal(items)
  const { shipping, total } = Summary({ subtotal })

  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') closeCart() }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [open ])

  useEffect(() => {
    if (!open) { const t = setTimeout(() => { setView('cart'); setOrder(null) }, 350); return () => clearTimeout(t) }
  }, [open ])

  useEffect(() => { if (view === 'checkout' && items.length === 0 && !order) setView('cart') }, [items.length, view, order])

  if (!shop) return null

  const set = (k) => (e) => {
    let v = e.target.value
    if (k === 'card') v = v.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ')
    if (k === 'expiry') { const d = v.replace(/\D/g, '').slice(0, 4); v = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d }
    if (k === 'cvc') v = v.replace(/\D/g, '').slice(0, 4)
    setForm((f) => ({ ...f, [k]: v }))
  }
  const formOk = form.name.trim() && /.+@.+\..+/.test(form.email) && form.address.trim() && form.city.trim() && form.zip.trim() &&
    form.card.replace(/\s/g, '').length >= 12 && form.expiry.length === 5 && form.cvc.length >= 3
  const placeOrder = (e) => {
    e.preventDefault()
    if (!formOk) return
    setOrder({ no: `AG-${String(Date.now()).slice(-6)}`, total, count: items.reduce((n, i) => n + i.qty, 0), email: form.email })
    clearCart()
    setView('done')
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Shopping cart">
          <motion.div
            className="absolute inset-0 bg-primary-950/60 backdrop-blur-[2px]"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={closeCart}
          />
          <motion.aside
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            initial={reduce ? { opacity: 0 } : { x: '100%' }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: 0.34, ease }}
          >
            <div className="flex items-center justify-between border-b border-primary-900/10 px-5 py-4">
              <h2 className="font-display text-[1.45rem] leading-none text-primary-950">
                {view === 'cart' && <>Your Cart {items.length > 0 && <span className="text-primary-900/40">({items.reduce((n, i) => n + i.qty, 0)})</span>}</>}
                {view === 'checkout' && 'Checkout'}
                {view === 'done' && 'Order Placed'}
              </h2>
              <button
                type="button" onClick={closeCart} aria-label="Close cart"
                className="grid h-9 w-9 place-items-center rounded-full text-primary-900 ring-1 ring-primary-900/10 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              >
                <CloseGlyph className="h-4 w-4" />
              </button>
            </div>

            {view === 'cart' && (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  {items.length === 0 ? (
                    <div className="grid h-full place-items-center text-center">
                      <div>
                        <Icon name="shopping-bag" className="mx-auto h-10 w-10 text-primary-900/25" />
                        <p className="mt-3 font-semibold text-primary-950">Your cart is empty</p>
                        <p className="mt-1 text-sm text-primary-900/55">Add something from the drop to see it here.</p>
                        <button type="button" onClick={closeCart} className="btn-cta btn-cta-primary mt-5">Keep Shopping</button>
                      </div>
                    </div>
                  ) : (
                    <ul className="divide-y divide-primary-900/8">
                      {items.map((i) => (
                        <li key={i.key} className="flex gap-3.5 py-4">
                          {i.image
                            ? <img src={i.image} alt="" className="h-[72px] w-[72px] shrink-0 rounded-theme-sm object-cover ring-1 ring-primary-900/10" />
                            : <span className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-theme-sm bg-primary-950 text-hl"><Icon name="shopping-bag" className="h-6 w-6" /></span>}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-bold leading-snug text-primary-950">{i.name}</p>
                              <button type="button" onClick={() => removeItem(i.key)} aria-label={`Remove ${i.name} from cart`} className="text-primary-900/40 transition-colors hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded">
                                <TrashGlyph className="h-[18px] w-[18px]" />
                              </button>
                            </div>
                            <p className="mt-0.5 text-xs text-primary-900/55">
                              {[i.size && `Size ${i.size}`, i.color].filter(Boolean).join(' · ') || 'One size'}
                            </p>
                            <div className="mt-2.5 flex items-center justify-between">
                              <QtyStepper item={i} />
                              <span className="text-sm font-bold text-primary-950">{money(i.price * i.qty)}</span>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                {items.length > 0 && (
                  <div className="border-t border-primary-900/10 px-5 py-4">
                    <div className="space-y-1.5 text-sm">
                      <p className="flex justify-between text-primary-900/70"><span>Subtotal</span><span className="font-semibold text-primary-950">{money(subtotal)}</span></p>
                      <p className="flex justify-between text-primary-900/70"><span>Shipping (demo)</span><span className="font-semibold text-primary-950">{shipping === 0 ? 'Free' : money(shipping)}</span></p>
                      {shipping > 0 && <p className="text-xs text-primary-900/50">Free demo shipping on orders over {money(FREE_SHIP_OVER)} — {money(FREE_SHIP_OVER - subtotal)} to go.</p>}
                      <p className="flex justify-between border-t border-primary-900/10 pt-2 text-base font-bold text-primary-950"><span>Total</span><span>{money(total)}</span></p>
                    </div>
                    <button type="button" onClick={() => setView('checkout')} className="btn-cta btn-cta-primary mt-4 w-full">
                      Checkout — {money(total)}
                    </button>
                    <p className="mt-2.5 text-center text-xs text-primary-900/50">Demo checkout — no payment is processed on this concept page.</p>
                  </div>
                )}
              </>
            )}

            {view === 'checkout' && (
              <form className="flex flex-1 flex-col overflow-hidden" onSubmit={placeOrder}>
                <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
                  <fieldset>
                    <legend className="label !text-[11px] text-primary-950">Contact</legend>
                    <div className="mt-2.5 space-y-3">
                      <div>
                        <label className={LABEL} htmlFor="co-name">Full name *</label>
                        <input id="co-name" required value={form.name} onChange={set('name')} className={INPUT} placeholder="Your name" autoComplete="name" />
                      </div>
                      <div>
                        <label className={LABEL} htmlFor="co-email">Email *</label>
                        <input id="co-email" required type="email" value={form.email} onChange={set('email')} className={INPUT} placeholder="you@email.com" autoComplete="email" />
                      </div>
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className="label !text-[11px] text-primary-950">Shipping address</legend>
                    <div className="mt-2.5 space-y-3">
                      <div>
                        <label className={LABEL} htmlFor="co-address">Street address *</label>
                        <input id="co-address" required value={form.address} onChange={set('address')} className={INPUT} placeholder="Street and number" autoComplete="street-address" />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={LABEL} htmlFor="co-city">City *</label>
                          <input id="co-city" required value={form.city} onChange={set('city')} className={INPUT} placeholder="City" autoComplete="address-level2" />
                        </div>
                        <div>
                          <label className={LABEL} htmlFor="co-zip">ZIP *</label>
                          <input id="co-zip" required value={form.zip} onChange={set('zip')} className={INPUT} placeholder="ZIP" autoComplete="postal-code" />
                        </div>
                      </div>
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className="label !text-[11px] text-primary-950">Payment (presentation only)</legend>
                    <div className="mt-2.5 space-y-3">
                      <div>
                        <label className={LABEL} htmlFor="co-card">Card number *</label>
                        <input id="co-card" required inputMode="numeric" value={form.card} onChange={set('card')} className={INPUT} placeholder="1234 5678 9012 3456" autoComplete="cc-number" />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={LABEL} htmlFor="co-expiry">Expiry *</label>
                          <input id="co-expiry" required inputMode="numeric" value={form.expiry} onChange={set('expiry')} className={INPUT} placeholder="MM/YY" autoComplete="cc-exp" />
                        </div>
                        <div>
                          <label className={LABEL} htmlFor="co-cvc">CVC *</label>
                          <input id="co-cvc" required inputMode="numeric" value={form.cvc} onChange={set('cvc')} className={INPUT} placeholder="CVC" autoComplete="cc-csc" />
                        </div>
                      </div>
                    </div>
                    <p className="mt-2.5 flex items-start gap-1.5 text-xs leading-relaxed text-primary-900/55">
                      <Icon name="shield-check" className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" />
                      Demo checkout — card details are never sent or stored. On the live store this step runs through a secure payment provider.
                    </p>
                  </fieldset>
                  <fieldset>
                    <legend className="label !text-[11px] text-primary-950">Order summary</legend>
                    <ul className="mt-2.5 space-y-1.5 text-sm text-primary-900/75">
                      {items.map((i) => (
                        <li key={i.key} className="flex justify-between gap-3">
                          <span className="min-w-0 truncate">{i.name} <span className="text-primary-900/45">× {i.qty}{i.size ? ` · ${i.size}` : ''}</span></span>
                          <span className="font-semibold text-primary-950">{money(i.price * i.qty)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 space-y-1.5 border-t border-primary-900/10 pt-2.5 text-sm">
                      <p className="flex justify-between text-primary-900/70"><span>Subtotal</span><span className="font-semibold text-primary-950">{money(subtotal)}</span></p>
                      <p className="flex justify-between text-primary-900/70"><span>Shipping (demo)</span><span className="font-semibold text-primary-950">{shipping === 0 ? 'Free' : money(shipping)}</span></p>
                      <p className="flex justify-between text-base font-bold text-primary-950"><span>Total</span><span>{money(total)}</span></p>
                    </div>
                  </fieldset>
                </div>
                <div className="border-t border-primary-900/10 px-5 py-4">
                  <button type="submit" disabled={!formOk} className="btn-cta btn-cta-primary w-full disabled:cursor-not-allowed disabled:opacity-50">
                    Place Order — {money(total)}
                  </button>
                  <button type="button" onClick={() => setView('cart')} className="mt-2.5 block w-full text-center text-sm font-semibold text-primary-700 hover:text-primary-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded">
                    Back to cart
                  </button>
                </div>
              </form>
            )}

            {view === 'done' && order && (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center" role="status" aria-live="polite">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-primary-50 ring-1 ring-primary-200">
                  <Icon name="check-badge" className="h-9 w-9 text-primary-500" />
                </span>
                <h3 className="mt-5 font-display text-[1.7rem] leading-tight text-primary-950">This is a mock concept</h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-primary-900/70">
                  Nothing was charged or sent. On {m.site.name}&apos;s real store, order <span className="font-bold text-primary-950">{order.no}</span> — {order.count} item{order.count === 1 ? '' : 's'}, {money(order.total)} — would be confirmed to {order.email}.
                </p>
                <button type="button" onClick={closeCart} className="btn-cta btn-cta-primary mt-6">Done</button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
