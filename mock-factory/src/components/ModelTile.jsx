'use client'

import dynamic from 'next/dynamic'
import { Component, useEffect, useRef, useState } from 'react'
import { Rotate } from './icons'

// three.js only loads when a mock actually has a model, and only once the
// tile is near the screen — the page paints first.
const HeroModel = dynamic(() => import('./HeroModel'), { ssr: false, loading: () => null })

class CanvasBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false } }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail?.() }
  render() { return this.state.failed ? null : this.props.children }
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { return false }
}

export default function ModelTile({ model, swatch }) {
  const ref = useRef(null)
  const [mount, setMount] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!webglAvailable()) { setHidden(true); return }
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setMount(true); return }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setMount(true); io.disconnect() }
    }, { rootMargin: '300px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  if (hidden) return null

  return (
    <div ref={ref} className="model-tile" data-model={model.id}>
      {mount && (
        <CanvasBoundary onFail={() => setHidden(true)}>
          <HeroModel src={model.src} view={model.view} swatch={swatch} onReady={() => setReady(true)} />
        </CanvasBoundary>
      )}

      {!ready && (
        <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center" aria-hidden>
          <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-accent-on-dark" />
        </div>
      )}

      {/* Soft floor glow */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-1/3 bg-gradient-to-t from-accent/25 via-accent/5 to-transparent blur-2xl" />

      {/* Corner brackets — Taylor's "target lock" frame */}
      <span className="bracket left-2 top-2 border-l-2 border-t-2" />
      <span className="bracket right-2 top-2 border-r-2 border-t-2" />
      <span className="bracket bottom-2 left-2 border-b-2 border-l-2" />
      <span className="bracket bottom-2 right-2 border-b-2 border-r-2" />

      <span className="pointer-events-none absolute left-3.5 top-3.5 z-20 inline-flex items-center gap-1.5 rounded-full bg-ink/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white ring-1 ring-white/15 backdrop-blur-sm">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent-on-dark" />
        Live 3D
      </span>
      <span className="pointer-events-none absolute right-3.5 top-3.5 z-20 text-[10px] font-bold uppercase tracking-[0.22em] text-white/70">
        · Interactive
      </span>
      <span className="pointer-events-none absolute bottom-4 left-1/2 z-20 -translate-x-1/2">
        <span className="btn-accent inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em]">
          <Rotate className="h-4 w-4" />
          Drag to rotate
        </span>
      </span>
    </div>
  )
}
