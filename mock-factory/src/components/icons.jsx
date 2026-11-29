const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

export const PhoneIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" /></svg>
)
export const ArrowRight = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
)
export const ArrowDown = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 5v14M6 13l6 6 6-6" /></svg>
)
export const Check = (p) => (
  <svg viewBox="0 0 24 24" {...base} strokeWidth={2.6} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
)
export const MapPin = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
)
export const Clock = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
)
export const Mail = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></svg>
)
export const Rotate = (p) => (
  <svg viewBox="0 0 24 24" {...base} strokeWidth={2.6} {...p}><path d="M5 12h14M5 12l4-4M5 12l4 4M19 12l-4-4M19 12l-4 4" /></svg>
)
export const Quote = (p) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}><path d="M9.6 5C6 6.4 3.5 9.6 3.5 13.6V19h6.3v-6.1H6.6c0-2.5 1.4-4.6 3.9-5.6L9.6 5Zm10 0c-3.6 1.4-6.1 4.6-6.1 8.6V19h6.3v-6.1h-3.2c0-2.5 1.4-4.6 3.9-5.6L19.6 5Z" /></svg>
)
export const Star = (p) => (
  <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden {...p}><path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8L10 1.6Z" /></svg>
)

/** Exact-fraction star row: 4.6 fills 4.6 stars. Only ever fed a real rating. */
export function Stars({ rating, className = 'h-4 w-4' }) {
  const pct = Math.max(0, Math.min(100, (rating / 5) * 100))
  const row = (cls) => (
    <span className={`flex gap-0.5 ${cls}`}>
      {[0, 1, 2, 3, 4].map((i) => <Star key={i} className={`${className} shrink-0`} />)}
    </span>
  )
  return (
    <span className="relative inline-flex" role="img" aria-label={`${rating} out of 5 stars`}>
      {row('text-white/25')}
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${pct}%` }}>{row('text-accent-on-dark')}</span>
    </span>
  )
}
