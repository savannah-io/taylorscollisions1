'use client'
/** Their OWN photos (work, premises, products). Styled like Taylor's light sections. Hidden without photos. */
import { motion } from 'framer-motion'

export default function GallerySection({ m }) {
  const g = m.site.gallery
  const n = g.images.length
  const feature = n >= 3
  return (
    <section id="gallery" className="relative overflow-hidden bg-white py-20 sm:py-28">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 -left-32 w-[520px] h-[520px] bg-primary-100/40 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-[520px] h-[520px] bg-primary-200/30 rounded-full blur-3xl" />
      </div>
      <div className="container relative">
        <motion.div className="max-w-3xl mx-auto text-center mb-12" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <span className="stat-label text-primary-600 mb-3 block">{g.eyebrow}</span>
          <h2 className="font-display text-primary-950 text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.88] mb-5">{g.title}</h2>
          {g.text && <p className="text-base sm:text-lg text-primary-900/70 leading-relaxed max-w-2xl mx-auto">{g.text}</p>}
        </motion.div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 max-w-6xl mx-auto">
          {g.images.map((img, i) => (
            <motion.figure
              key={img.src}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
              className={`group relative overflow-hidden rounded-2xl bg-primary-50 ring-1 ring-primary-100 shadow-[0_18px_40px_-24px_rgb(var(--p-900)/0.45)] ${feature && i === 0 ? 'col-span-2 row-span-2' : ''}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={img.alt} width={img.width} height={img.height} loading="lazy" decoding="async" className="h-full w-full object-cover aspect-[4/3] transition-transform duration-500 group-hover:scale-[1.04]" />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary-950/45 via-transparent to-transparent" />
              <span className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-primary-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  )
}
