'use client'
import CursorHalo from './CursorHalo'
import CursorSparks from './CursorSparks'

/** Taylor's cursor halo + sparks (desktop only), recoloured by the theme. */
export default function Effects({ effects, colors }) {
  return (
    <>
      {effects.cursorHalo && <CursorHalo />}
      {effects.cursorSparks && <CursorSparks colors={colors} />}
    </>
  )
}
