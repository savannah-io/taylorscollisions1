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
export const money = (n) => `$${(Math.round((n || 0) * 100) / 100).toFixed(2)}`

export function addToCart(product, size, color, qty = 1) {
  const k = `${product.id}|${size || ''}|${color || ''}`
  const found = items.find((i) => i.key === k)
  if (found) items = items.map((i) => (i.key === k ? { ...i, qty: Math.min(99, i.qty + qty) } : i))
  else items = [...items, {
    key: k, id: product.id, name: product.name, price: product.price || 0,
    size: size || null, color: color || null, qty,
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
