'use client'
/** Their OWN photos (work, premises, products). Hidden without photos. A sheet of dots ripples behind. */
import { motion } from 'framer-motion'
import { Title, Section } from './ui'

export default function GallerySection({ m }) {
  const g = m.site.gallery
  const n = g.images.length
  const feature = n >= 3
  // Fill every row for any photo count: phone = 2 columns, desktop = 3, the first photo is 2×2.
  // A leftover last photo stretches across the rest of its row instead of leaving a hole.
  const layout = (i) => {
    if (feature && i === 0) return { fig: 'col-span-2 row-span-2', img: 'aspect-[4/3]' }
    const last = i === n - 1
    const phoneWide = last && (feature ? n - 1 : n) % 2 === 1
    // Desktop: 2 left over → the last one spans 2. 1 left over → the last two rows become a
    // 1+2 / 2+1 mosaic (or, with nothing to borrow from, the last one spans the row).
    const q = feature ? n - 3 : n
    const r = q % 3
    const fromEnd = n - 1 - i
    const desk = r === 2 ? (last ? 2 : 1) : r === 1 ? (q >= 4 ? (fromEnd === 1 || fromEnd === 2 ? 2 : 1) : last ? 3 : 1) : 1
    return {
      fig: [phoneWide && 'col-span-2', desk === 3 ? 'md:col-span-3' : desk === 2 ? 'md:col-span-2' : phoneWide && 'md:col-span-1'].filter(Boolean).join(' '),
      img: [phoneWide ? 'aspect-[2/1]' : 'aspect-[4/3]', desk === 3 ? 'md:aspect-[3/1]' : desk === 2 ? 'md:aspect-[8/3]' : phoneWide && 'md:aspect-[4/3]'].filter(Boolean).join(' '),
    }
  }
  return (
    <Section m={m} area="gallery" id="gallery" form="sheet" className="py-24 sm:py-32">
      <div className="container z-content">
        <div className="grid lg:grid-cols-12 gap-6 items-end mb-12 sm:mb-14">
          <div className="lg:col-span-7">
            {g.eyebrow && <p className="eyebrow mb-6">{g.eyebrow}</p>}
            <Title lines={[g.title]} accent={Boolean(m.site.fonts.accent)} hlClass="text-hl" className="font-display text-fg h-section" />
          </div>
          {g.text && <p className="lg:col-span-5 lede text-fg/75 lg:pb-3">{g.text}</p>}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {g.images.map((img, i) => { const l = layout(i); return (
            <motion.figure
              key={img.src}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 3) * 0.08, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className={`group relative overflow-hidden rounded-theme bg-primary-50 shadow-[0_30px_60px_-40px_rgb(var(--p-900)/0.6)] ${l.fig}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={img.alt} width={img.width} height={img.height} loading="lazy" decoding="async" className={`h-full w-full object-cover ${l.img} transition-transform duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]`} />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary-950/35 via-transparent to-transparent opacity-80 group-hover:opacity-40 transition-opacity duration-700" />
              {img.alt && <figcaption className="pointer-events-none absolute left-4 right-4 bottom-3.5 label !text-[10.5px] text-white/90 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-[opacity,transform] duration-500 hidden md:block">{img.alt}</figcaption>}
            </motion.figure>
          ) })}
        </div>
      </div>
    </Section>
  )
}
