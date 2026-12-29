'use client'
/**
 * Demo storefront cart: one module-level store shared by the header (count badge),
 * the shop section (add to cart) and the cart drawer (line items + checkout).
 * Purely client-side — it persists to localStorage per mock slug and NEVER sends
 * anything anywhere (the page CSP blocks form posts regardless).
 */
import { useEffect, useSyncExternalStore } from 'react'

const EMPTY = []
let items = EMPTY
let slug = null
let hydrated = false
const listeners = new Set()

let ui = { open: false }
const uiListeners = new Set()

const storageKey = () => `mock-cart:${slug || 'default'}`
const emit = () => { for (const l of [...listeners]) l() }
const emitUi = () => { for (const l of [...uiListeners]) l() }

function persist() {
  try { localStorage.setItem(storageKey(), JSON.stringify(items)) } catch { /* private mode etc. */ }
}

function initCart(s) {
  if (slug === s && hydrated) return
  slug = s
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey()) || '[]')
    items = Array.isArray(parsed) ? parsed.filter((i) => i && i.id && i.name && typeof i.price === 'number') : []
  } catch { items = [] }
  hydrated = true
  emit()
}

const subscribe = (cb) => { listeners.add(cb); return () => listeners.delete(cb) }
const getSnapshot = () => items
const getServerSnapshot = () => EMPTY

export function useCartItems(s) {
  useEffect(() => { initCart(s) }, [s])
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function useCartCount(s) {
  const list = useCartItems(s)
  return list.reduce((n, i) => n + (i.qty || 0), 0)
}

export const cartSubtotal = (list) => list.reduce((n, i) => n + (i.price || 0) * (i.qty || 0), 0)
/** `cur` (shop.currency, e.g. "AUD") is appended when the mock sets one: $185.00 AUD. */
export const money = (n, cur) => `$${(Math.round((n || 0) * 100) / 100).toFixed(2)}${cur ? ` ${cur}` : ''}`

export function addToCart(product, size, color, qty = 1) {
  const k = `${product.id}|${size || ''}|${color || ''}`
  const found = items.find((i) => i.key === k)
  if (found) items = items.map((i) => (i.key === k ? { ...i, qty: Math.min(99, i.qty + qty) } : i))
  else items = [...items, {
    key: k, id: product.id, name: product.name, price: product.price || 0,
    size: size || null, color: color || null, qty,
    ...(size ? {} : { category: product.category }),
    image: product.image?.src || null,
  }]
  persist()
  emit()
}

export function setQty(k, qty) {
  items = qty <= 0 ? items.filter((i) => i.key !== k) : items.map((i) => (i.key === k ? { ...i, qty: Math.min(99, qty) } : i))
  persist()
  emit()
}

export function removeItem(k) {
  items = items.filter((i) => i.key !== k)
  persist()
  emit()
}

export function clearCart() {
  items = []
  persist()
  emit()
}

const subscribeUi = (cb) => { uiListeners.add(cb); return () => uiListeners.delete(cb) }
const getUi = () => ui

export function useCartUi() {
  return useSyncExternalStore(subscribeUi, getUi, getUi)
}

export function openCart() { ui = { open: true }; emitUi() }
export function closeCart() { ui = { open: false }; emitUi() }

/** Ask the shop section to open a product's detail view (used by the storefront hero). */
const VIEW_EVENT = 'mock-shop:view'
export function viewProduct(id) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(VIEW_EVENT, { detail: id }))
}
export function onViewProduct(cb) {
  const h = (e) => cb(e.detail)
  window.addEventListener(VIEW_EVENT, h)
  return () => window.removeEventListener(VIEW_EVENT, h)
}

/** Page scroll lock shared by the overlays (product view, cart drawer); counted, so they can stack. */
let locks = 0
export function lockScroll() {
  if (locks++ === 0) document.documentElement.style.overflow = 'hidden'
  let done = false
  return () => { if (done) return; done = true; if (--locks === 0) document.documentElement.style.overflow = '' }
}

/** Demo shipping maths, shown as "demo" wherever it appears. */
export const FREE_SHIP_OVER = 100
export const SHIP_FLAT = 8.95
export const shippingFor = (subtotal) => (subtotal >= FREE_SHIP_OVER || subtotal === 0 ? 0 : SHIP_FLAT)
