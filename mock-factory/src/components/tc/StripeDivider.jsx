'use client'
/** Taylor's diagonal road-stripe divider. Colour = theme primary-500. */
export default function StripeDivider({ height = 6, opacity = 0.85 }) {
  return (
    <div aria-hidden style={{ height, width: '100%', opacity, backgroundImage: 'repeating-linear-gradient(45deg, rgb(var(--p-500)) 0 12px, transparent 12px 24px)' }} />
  )
}
