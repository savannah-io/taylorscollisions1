'use client'
/**
 * The intro's shared state. Phases: 'loading' (logo fills on the loading screen) → 'go' (the logo
 * turns into dots that burst and gather into the 3D figure; the screen fades) → 'done'.
 * Pages without a loading screen start at 'done'.
 */
import { useEffect, useState } from 'react'

const S = { phase: null, data: null, stageReady: false, noStage: false, subs: new Set() }
const initial = () => (typeof document !== 'undefined' && document.querySelector('[data-intro]') ? 'loading' : 'done')

export const intro = {
  phase() { if (!S.phase) S.phase = initial(); return S.phase },
  data: () => S.data,
  set(phase, data) { S.phase = phase; if (data) S.data = data; S.subs.forEach((f) => f(phase, S.data)) },
  on(f) { S.subs.add(f); return () => S.subs.delete(f) },
  stageReady(v) { if (v === undefined) return S.stageReady; S.stageReady = v; S.subs.forEach((f) => f(S.phase, S.data)) },
  noStage(v) { if (v === undefined) return S.noStage; S.noStage = v; S.subs.forEach((f) => f(S.phase, S.data)) },
}

export function useIntroPhase() {
  const [p, setP] = useState('loading')
  useEffect(() => { setP(intro.phase()); return intro.on((ph) => setP(ph)) }, [])
  return p
}
