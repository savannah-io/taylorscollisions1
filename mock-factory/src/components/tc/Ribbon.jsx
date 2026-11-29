'use client'
/** A slow marquee under the hero: their services (or "ribbon" words), with their own photos between. */
export default function Ribbon({ m }) {
  const { site } = m
  const items = site.ribbon.items
  const photos = (site.gallery?.images || []).slice(0, 6)
  const tone = site.style.tones.hero === 'dark' ? 'dark' : 'light'
  const row = items.flatMap((t, i) => {
    const out = [<span key={`t${i}`} className="ribbon__item font-display">{t}</span>]
    const ph = photos.length ? photos[i % photos.length] : null
    // eslint-disable-next-line @next/next/no-img-element
    out.push(ph ? <img key={`p${i}`} src={ph.src} alt="" width={ph.width} height={ph.height} loading="lazy" className="ribbon__photo" /> : <span key={`s${i}`} className="ribbon__star" aria-hidden>✦</span>)
    return out
  })
  return (
    <div className={`ribbon sec-${tone}`} role="marquee" aria-label={items.join(', ')}>
      <div className="ribbon__track z-content" aria-hidden>
        <div className="ribbon__row">{row}</div>
        <div className="ribbon__row">{row}</div>
      </div>
    </div>
  )
}
