'use client'
/**
 * Taylor's 3D tile chrome (corner brackets, "Live 3D" badge, "· Interactive",
 * "Drag to rotate" chip) around the drag-to-rotate viewer. The viewer mounts
 * lazily near the viewport and hides itself if the device has no WebGL.
 */
import dynamic from 'next/dynamic'
import { Component, useEffect, useRef, useState } from 'react'

const HeroModel = dynamic(() => import('./HeroModel'), { ssr: false, loading: () => null })

class Boundary extends Component {
  constructor(p) { super(p); this.state = { failed: false } }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

export function CornerBrackets() {
  const arm = 'absolute w-5 h-5 pointer-events-none z-10'
  return (
    <>
      <div className={`${arm} border-t-2 border-primary-300/70 border-l-2`} style={{ top: 8, left: 8 }} />
      <div className={`${arm} border-t-2 border-primary-300/70 border-r-2`} style={{ top: 8, right: 8 }} />
      <div className={`${arm} border-b-2 border-primary-300/70 border-l-2`} style={{ bottom: 8, left: 8 }} />
      <div className={`${arm} border-b-2 border-primary-300/70 border-r-2`} style={{ bottom: 8, right: 8 }} />
    </>
  )
}

export function DragChip({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500 shadow-[0_12px_30px_-8px_rgb(var(--p-600)/0.8)] ring-1 ring-primary-300/60 text-white text-[11px] font-bold tracking-[0.2em] uppercase whitespace-nowrap ${className}`}>
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14" /><path d="M5 12l4-4" /><path d="M5 12l4 4" /><path d="M19 12l-4-4" /><path d="M19 12l-4 4" />
      </svg>
      Drag to rotate
    </span>
  )
}

/** The canvas itself — lazy + safe. Renders nothing until near the screen. */
export function LazyModel({ model, colors }) {
  const ref = useRef(null)
  const [mount, setMount] = useState(false)
  const [ok, setOk] = useState(true)
  useEffect(() => {
    try { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) { setOk(false); return } } catch { setOk(false); return }
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setMount(true); return }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setMount(true); io.disconnect() } }, { rootMargin: '300px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  if (!ok) return null
  return (
    // Full-size *relative* box: Taylor's CSS forces direct children of
    // .hero-model-inner to position:relative, exactly like its own canvas.
    <div ref={ref} className="relative w-full h-full" data-model={model.id}>
      {mount && <Boundary><HeroModel src={model.src} view={model.view} colors={colors} /></Boundary>}
    </div>
  )
}
