'use client'
/**
 * Cart drawer + demo checkout (rendered only when the mock has a "shop" block).
 * Slides over the page from the header cart button, the phone cart bar or an Add to Cart
 * click. Views: cart (free-shipping progress, line items with thumbnails, quantity
 * steppers, remove, subtotal) → checkout (order summary, contact / shipping / payment
 * presentation) → confirmation with an order number.
 * DEMO ONLY: placing an order clears the local cart and shows a confirmation —
 * no payment is processed and nothing is transmitted (the page CSP blocks posts).
 *
 * Optional, per mock: shop.currency (suffix on every amount), shop.shippingRates: "calculated"
 * (no demo shipping maths or free-shipping bar — shipping reads "Calculated at checkout" and the
 * total is the subtotal), shop.pickup (a ship / pick-up-in-store choice at checkout).
 */
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Icon } from './icons'
import { Arrow } from './ui'
import { useCartItems, useCartUi, openCart, closeCart, setQty, removeItem, clearCart, cartSubtotal, money, lockScroll, shippingFor, FREE_SHIP_OVER } from './cart'

const EASE = [0.16, 1, 0.3, 1]
const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
const CloseGlyph = (p) => <svg {...svg} strokeWidth="1.8" {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
const BackGlyph = (p) => <svg {...svg} strokeWidth="1.8" {...p}><path d="M19 12H5" /><path d="M11 6l-6 6 6 6" /></svg>
const BagGlyph = (p) => <svg {...svg} strokeWidth="1.6" {...p}><path d="M5.5 8h13l-1 12.5h-11L5.5 8Z" /><path d="M9 10V6.5a3 3 0 0 1 6 0V10" /></svg>
const LockGlyph = (p) => <svg {...svg} strokeWidth="1.7" {...p}><rect x="5" y="10.5" width="14" height="9.5" rx="1.5" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></svg>
const InfoGlyph = (p) => <svg {...svg} strokeWidth="1.7" {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.6v.2" /></svg>

const count = (items) => items.reduce((n, i) => n + i.qty, 0)

function Thumb({ item, className }) {
  return item.image
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={item.image} alt="" loading="lazy" className={`shrink-0 rounded-theme-sm object-cover shadow-[0_0_0_1px_rgb(var(--fg)/0.12)] ${className}`} />
    : <span className={`grid shrink-0 place-items-center rounded-theme-sm bg-primary-950 text-hl ${className}`}><BagGlyph className="h-6 w-6" /></span>
}

function Totals({ subtotal, shipping, total, cur, calc, pickup }) {
  return (
    <dl className="space-y-2 text-[0.92rem]">
      <div className="flex justify-between text-fg/70"><dt>Subtotal</dt><dd className="font-semibold tabular-nums text-fg">{money(subtotal, cur)}</dd></div>
      {calc
        ? <div className="flex justify-between gap-4 text-fg/70"><dt>{pickup ? 'Pickup' : 'Shipping'}</dt><dd className="text-right font-semibold text-fg">{pickup ? 'In store — no shipping' : 'Calculated at checkout'}</dd></div>
        : <div className="flex justify-between text-fg/70"><dt>Shipping <span className="text-fg/45">(demo)</span></dt><dd className="font-semibold tabular-nums text-fg">{shipping === 0 ? 'Free' : money(shipping, cur)}</dd></div>}
      <div className="flex items-baseline justify-between border-t border-fg/[0.12] pt-3"><dt className="label !text-[11px] text-fg">{calc && !pickup ? 'Total before shipping' : 'Total'}</dt><dd className="font-display shop-gold text-[1.75rem] tabular-nums">{money(total, cur)}</dd></div>
    </dl>
  )
}

/** Phones: a one-thumb "view cart" bar that appears once there is something in the cart. */
function CartBar({ items, hidden, cur }) {
  const n = count(items)
  const on = n > 0 && !hidden
  return (
    <button type="button" onClick={openCart} className={`shop-cartbar ${on ? 'is-on' : ''}`} tabIndex={on ? 0 : -1} aria-hidden={!on}
      aria-label={`View cart, ${n} item${n === 1 ? '' : 's'}, ${money(cartSubtotal(items), cur)}`}>
      <span className="inline-flex items-center gap-2.5"><BagGlyph className="h-5 w-5" strokeWidth="1.9" />View cart · {n}</span>
      <span className="inline-flex items-center gap-2 tabular-nums">{money(cartSubtotal(items), cur)}<Arrow className="h-4 w-4" /></span>
    </button>
  )
}

export default function CartDrawer({ m }) {
  const shop = m.site.shop
  const tone = m.site.style.grounds === 'light' ? 'light' : 'dark'
  const items = useCartItems(m.slug)
  const { open } = useCartUi()
  const [view, setView] = useState('cart')
  const [order, setOrder] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', address: '', city: '', zip: '', card: '', expiry: '', cvc: '' })
  const [method, setMethod] = useState('ship')
  const reduce = useReducedMotion()
  const closeRef = useRef(null)
  const cur = shop?.currency
  const calc = shop?.shippingRates === 'calculated'
  const pickup = Boolean(shop?.pickup) && method === 'pickup'
  // postcode countries read "Suburb / Town" + "Postcode"; everything else keeps City + ZIP
  const post = ['AUD', 'NZD', 'GBP'].includes(cur)
  const subtotal = cartSubtotal(items)
  const shipping = calc ? 0 : shippingFor(subtotal)
  const total = subtotal + shipping
  const toFree = Math.max(0, FREE_SHIP_OVER - subtotal)
  // demo order numbers carry the business's initials ("Appeal Galore" → AG-123456)
  const orderPrefix = (String(m.businessName).match(/\b[A-Za-z]/g) || []).slice(0, 3).join('').toUpperCase() || 'ORDER'

  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') closeCart() }
    window.addEventListener('keydown', onKey)
    const unlock = lockScroll()
    const prev = document.activeElement
    const t = setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 60)
    return () => { window.removeEventListener('keydown', onKey); unlock(); clearTimeout(t); if (prev && prev.isConnected) prev.focus?.({ preventScroll: true }) }
  }, [open])

  useEffect(() => {
    if (!open) { const t = setTimeout(() => { setView('cart'); setOrder(null) }, 350); return () => clearTimeout(t) }
  }, [open])

  useEffect(() => { if (view === 'checkout' && items.length === 0 && !order) setView('cart') }, [items.length, view, order])

  if (!shop) return null

  const set = (k) => (e) => {
    let v = e.target.value
    if (k === 'card') v = v.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ')
    if (k === 'expiry') { const d = v.replace(/\D/g, '').slice(0, 4); v = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d }
    if (k === 'cvc') v = v.replace(/\D/g, '').slice(0, 4)
    setForm((f) => ({ ...f, [k]: v }))
  }
  const formOk = form.name.trim() && /.+@.+\..+/.test(form.email) && (pickup || (form.address.trim() && form.city.trim() && form.zip.trim())) &&
    form.card.replace(/\s/g, '').length >= 12 && form.expiry.length === 5 && form.cvc.length >= 3
  const placeOrder = (e) => {
    e.preventDefault()
    if (!formOk) return
    setOrder({ no: `${orderPrefix}-${String(Date.now()).slice(-6)}`, total, count: count(items), email: form.email, pickup })
    clearCart()
    setView('done')
  }
  const Field = ({ id, label, k, half, ...rest }) => (
    <div className={half ? '' : 'col-span-2'}>
      <label className="shop-field" htmlFor={id}>{label} *</label>
      <input id={id} required value={form[k]} onChange={set(k)} className="shop-input" {...rest} />
    </div>
  )
  const steps = ['Cart', 'Checkout', 'Confirmation']
  const stepAt = view === 'cart' ? 0 : view === 'checkout' ? 1 : 2

  return (
    <>
      <CartBar items={items} hidden={open} cur={cur} />
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Shopping cart" data-lenis-prevent>
            <motion.div className="shop-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} onClick={closeCart} />
            <motion.aside
              className={`shop-panel shop-surface tone-${tone} absolute right-0 top-0 flex h-full w-full max-w-[29rem] flex-col`}
              initial={reduce ? { opacity: 0 } : { x: '100%' }} animate={reduce ? { opacity: 1 } : { x: 0 }} exit={reduce ? { opacity: 0 } : { x: '100%' }}
              transition={{ duration: 0.55, ease: EASE }}
            >
              {/* header: title + steps */}
              <div className="px-5 pb-4 pt-5 sm:px-7">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {view === 'checkout' && (
                      <button type="button" onClick={() => setView('cart')} aria-label="Back to cart" className="shop-x !h-10 !w-10 hover:!rotate-0"><BackGlyph className="h-4 w-4" /></button>
                    )}
                    <h2 className="truncate font-display text-[1.9rem] leading-none text-fg">
                      {view === 'cart' && <>Your Cart{items.length > 0 && <sup className="ml-2 align-super font-body text-[0.8rem] font-bold text-hl">{count(items)}</sup>}</>}
                      {view === 'checkout' && 'Checkout'}
                      {view === 'done' && 'Order Placed'}
                    </h2>
                  </div>
                  <button ref={closeRef} type="button" onClick={closeCart} aria-label="Close cart" className="shop-x"><CloseGlyph className="h-4 w-4" /></button>
                </div>
                <ol className="mt-4 flex items-center gap-2.5" aria-label="Checkout steps">
                  {steps.map((s, i) => (
                    <li key={s} className={`label flex items-center gap-2.5 !text-[9.5px] ${i === stepAt ? 'text-hl' : i < stepAt ? 'text-fg/70' : 'text-fg/35'}`} aria-current={i === stepAt ? 'step' : undefined}>
                      {i > 0 && <span className="h-px w-5 bg-current opacity-50" aria-hidden />}
                      <span>{String(i + 1).padStart(2, '0')} {s}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <span className="shop-rule" aria-hidden />

              {view === 'cart' && (
                <>
                  {items.length > 0 && !calc && (
                    <div className="px-5 pt-4 sm:px-7" role="status">
                      <p className="mb-2.5 text-[0.82rem] text-fg/75">
                        {toFree > 0
                          ? <>You&apos;re <strong className="font-bold text-fg">{money(toFree)}</strong> away from free demo shipping.</>
                          : <><strong className="font-bold text-hl">Free demo shipping unlocked</strong> on this order.</>}
                      </p>
                      <div className="shop-bar" aria-hidden><i style={{ transform: `scaleX(${Math.min(1, subtotal / FREE_SHIP_OVER)})` }} /></div>
                    </div>
                  )}
                  <div className="shop-scroll flex-1 px-5 sm:px-7">
                    {items.length === 0 ? (
                      <div className="grid h-full place-items-center py-10 text-center">
                        <div>
                          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full border border-fg/15 text-hl"><BagGlyph className="h-9 w-9" /></span>
                          <p className="mt-6 font-display text-[1.7rem] text-fg">Your cart is empty</p>
                          <p className="mx-auto mt-2 max-w-[16rem] text-sm text-fg/60">{shop.labels?.emptyCart || 'Add something from the drop to see it here.'}</p>
                          <button type="button" onClick={closeCart} className="btn-cta btn-cta-primary mt-7">Keep Shopping<Arrow /></button>
                        </div>
                      </div>
                    ) : (
                      <ul>
                        <AnimatePresence initial={false}>
                          {items.map((i) => (
                            <motion.li key={i.key} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.4, ease: EASE }}
                              className="flex gap-4 border-b border-fg/10 py-5">
                              <Thumb item={i} className="h-[104px] w-[84px]" />
                              <div className="flex min-w-0 flex-1 flex-col">
                                <div className="flex items-start justify-between gap-3">
                                  <p className="font-display text-[1.12rem] leading-tight text-fg">{i.name}</p>
                                  <span className="shrink-0 text-[0.95rem] font-bold tabular-nums text-fg">{money(i.price * i.qty, cur)}</span>
                                </div>
                                <p className="label mt-1.5 !text-[9.5px] text-fg/55">
                                  {[i.size && `Size ${i.size}`, i.color].filter(Boolean).join(' · ') || i.category || 'One size'}
                                </p>
                                <div className="mt-auto flex items-center justify-between pt-3">
                                  <div className="shop-qty shop-qty--sm" role="group" aria-label={`Quantity of ${i.name}`}>
                                    <button type="button" onClick={() => setQty(i.key, i.qty - 1)} aria-label={`Decrease quantity of ${i.name}`}>−</button>
                                    <output aria-live="polite">{i.qty}</output>
                                    <button type="button" onClick={() => setQty(i.key, i.qty + 1)} aria-label={`Increase quantity of ${i.name}`}>+</button>
                                  </div>
                                  <button type="button" onClick={() => removeItem(i.key)} aria-label={`Remove ${i.name} from cart`} className="shop-link !text-[0.78rem]">Remove</button>
                                </div>
                              </div>
                            </motion.li>
                          ))}
                        </AnimatePresence>
                      </ul>
                    )}
                  </div>
                  {items.length > 0 && (
                    <div className="border-t border-fg/[0.12] px-5 pb-5 pt-4 sm:px-7">
                      <Totals subtotal={subtotal} shipping={shipping} total={total} cur={cur} calc={calc} />
                      <button type="button" onClick={() => setView('checkout')} className="btn-cta btn-cta-primary mt-4 w-full" style={{ '--btn-h': '3.5rem' }}>
                        <LockGlyph /> Checkout — {money(total, cur)}<Arrow />
                      </button>
                      <p className="shop-note mt-3 justify-center !text-[0.76rem]"><InfoGlyph />Demo checkout — no payment is processed on this concept page.</p>
                      <button type="button" onClick={closeCart} className="shop-link mx-auto mt-2 !flex">Continue shopping</button>
                    </div>
                  )}
                </>
              )}

              {view === 'checkout' && (
                <form className="flex min-h-0 flex-1 flex-col" onSubmit={placeOrder} noValidate>
                  <div className="shop-scroll flex-1 space-y-7 px-5 py-5 sm:px-7">
                    {shop.note && <p className="shop-note shop-note--box"><InfoGlyph />{shop.note}</p>}
                    <fieldset>
                      <legend className="label !text-[11px] text-hl">Order summary</legend>
                      <ul className="mt-3 space-y-3">
                        {items.map((i) => (
                          <li key={i.key} className="flex items-center gap-3">
                            <span className="relative">
                              <Thumb item={i} className="h-14 w-12" />
                              <span className="absolute -right-1.5 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-fg px-1 text-[10px] font-extrabold text-[rgb(var(--fg-inv))]">{i.qty}</span>
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[0.9rem] font-semibold text-fg">{i.name}</span>
                              <span className="block text-xs text-fg/55">{[i.size && `Size ${i.size}`, i.color].filter(Boolean).join(' · ') || i.category || 'One size'}</span>
                            </span>
                            <span className="text-[0.9rem] font-semibold tabular-nums text-fg">{money(i.price * i.qty, cur)}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 border-t border-fg/[0.12] pt-4"><Totals subtotal={subtotal} shipping={shipping} total={total} cur={cur} calc={calc} pickup={pickup} /></div>
                    </fieldset>
                    <fieldset>
                      <legend className="label !text-[11px] text-hl">01 — Contact</legend>
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        {Field({ id: 'co-name', label: 'Full name', k: 'name', placeholder: 'Your name', autoComplete: 'name' })}
                        {Field({ id: 'co-email', label: 'Email', k: 'email', type: 'email', placeholder: 'you@email.com', autoComplete: 'email' })}
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend className="label !text-[11px] text-hl">{shop.pickup ? '02 — Delivery' : '02 — Shipping address'}</legend>
                      {shop.pickup && (
                        <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Delivery method">
                          <button type="button" className="shop-opt shop-opt--method" onClick={() => setMethod('ship')} aria-pressed={!pickup}><Icon name="truck" />Ship it</button>
                          <button type="button" className="shop-opt shop-opt--method" onClick={() => setMethod('pickup')} aria-pressed={pickup}><Icon name="home" />Pick up in store</button>
                        </div>
                      )}
                      {pickup ? (
                        <p className="shop-note shop-note--box mt-3"><InfoGlyph />{shop.pickup}. No shipping address needed.</p>
                      ) : (
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        {Field({ id: 'co-address', label: 'Street address', k: 'address', placeholder: 'Street and number', autoComplete: 'street-address' })}
                        {Field({ id: 'co-city', label: post ? 'Suburb / Town' : 'City', k: 'city', half: true, placeholder: post ? 'Suburb or town' : 'City', autoComplete: 'address-level2' })}
                        {Field({ id: 'co-zip', label: post ? 'Postcode' : 'ZIP', k: 'zip', half: true, placeholder: post ? 'Postcode' : 'ZIP', autoComplete: 'postal-code' })}
                      </div>
                      )}
                      {calc && !pickup && <p className="shop-note mt-3"><Icon name="truck" />Shipping rates are calculated at checkout on the live store — no shipping is added to this demo order.</p>}
                    </fieldset>
                    <fieldset>
                      <legend className="label !text-[11px] text-hl">03 — Payment <span className="text-fg/55">(presentation only)</span></legend>
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        {Field({ id: 'co-card', label: 'Card number', k: 'card', inputMode: 'numeric', placeholder: '1234 5678 9012 3456', autoComplete: 'off' })}
                        {Field({ id: 'co-expiry', label: 'Expiry', k: 'expiry', half: true, inputMode: 'numeric', placeholder: 'MM/YY', autoComplete: 'off' })}
                        {Field({ id: 'co-cvc', label: 'CVC', k: 'cvc', half: true, inputMode: 'numeric', placeholder: 'CVC', autoComplete: 'off' })}
                      </div>
                      <p className="shop-note mt-3.5">
                        <Icon name="shield-check" />
                        Demo checkout — card details are never sent or stored. On the live store this step runs through a secure payment provider.
                      </p>
                    </fieldset>
                  </div>
                  <div className="border-t border-fg/[0.12] px-5 pb-5 pt-4 sm:px-7">
                    <button type="submit" disabled={!formOk} className="btn-cta btn-cta-primary w-full disabled:cursor-not-allowed disabled:opacity-45" style={{ '--btn-h': '3.5rem' }}>
                      <LockGlyph /> Place Demo Order — {money(total, cur)}
                    </button>
                    <p className="mt-2.5 text-center text-xs text-fg/50">{formOk ? 'Nothing is charged — this is a concept page.' : 'Fill in every field to place the demo order.'}</p>
                  </div>
                </form>
              )}

              {view === 'done' && order && (
                <div className="shop-scroll flex flex-1 flex-col items-center justify-center px-7 py-10 text-center" role="status" aria-live="polite">
                  <span className="shop-check">
                    <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                  </span>
                  <p className="label mt-9 !text-[10px] text-hl">Demo order {order.no}</p>
                  <h3 className="mt-3 font-display text-[2.3rem] leading-[0.95] text-fg">This is a mock concept</h3>
                  <p className="mt-4 max-w-xs text-[0.95rem] leading-relaxed text-fg/70">
                    Nothing was charged or sent. On {m.businessName}&apos;s real store, order <span className="font-bold text-fg">{order.no}</span> — {order.count} item{order.count === 1 ? '' : 's'}, {money(order.total, cur)}{calc ? (order.pickup ? ', for pickup in store' : ' before shipping') : ''} — would be confirmed to {order.email}.
                  </p>
                  <dl className="mt-7 grid w-full max-w-xs grid-cols-2 border-y border-fg/[0.12] text-left">
                    <div className="py-4 pr-4"><dt className="label !text-[9.5px] text-fg/50">Items</dt><dd className="mt-1.5 font-display text-[1.4rem] text-fg">{order.count}</dd></div>
                    <div className="border-l border-fg/[0.12] py-4 pl-4"><dt className="label !text-[9.5px] text-fg/50">Demo total</dt><dd className="shop-gold mt-1.5 font-display text-[1.4rem]">{money(order.total, cur)}</dd></div>
                  </dl>
                  <button type="button" onClick={closeCart} className="btn-cta btn-cta-primary mt-8">Keep Shopping<Arrow /></button>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
