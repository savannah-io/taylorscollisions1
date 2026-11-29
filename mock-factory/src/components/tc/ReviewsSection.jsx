'use client'
/** Reviews — only rendered when the JSON holds REAL reviews. A star of dots behind. */
import { motion } from 'framer-motion'
import { Title, TiltCard, Arrow } from './ui'

const Star = () => (
  <svg viewBox="0 0 20 20" className="w-4 h-4" fill="currentColor" aria-hidden><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.8z" /></svg>
)

export default function ReviewsSection({ m }) {
  const r = m.site.reviewsSection
  return (
    <section id="reviews" className="relative overflow-hidden sec-dark py-24 sm:py-32" data-stage="star" data-tone="dark">
      <div className="container z-content">
        <div className="grid lg:grid-cols-12 gap-6 items-end mb-14">
          <div className="lg:col-span-8">
            <div className="inline-flex items-center gap-2.5 mb-6 px-3.5 py-1.5 rounded-full" style={{ border: '1px solid rgb(255 255 255 / .14)', background: 'rgb(255 255 255 / .04)' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {r.google && <img src="/_static/google.svg" alt="Google" width={16} height={16} className="w-4 h-4" />}
              <span className="label text-white/85">{r.badge}</span>
            </div>
            <Title lines={r.title} accent={Boolean(m.site.fonts.accent)} hlClass="text-primary-300" className="font-display text-white h-section" />
          </div>
          <div className="lg:col-span-4">
            <div className="hidden lg:block h-[200px] mb-4" data-stage-box data-stage-dim="0.85" aria-hidden />
            {r.text && <p className="lede text-white/60">{r.text}</p>}
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {m.reviews.map((review, index) => (
            <motion.div key={index} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
              <TiltCard className="card-dark rounded-[1.4rem] p-7 h-full flex flex-col">
                {review.rating > 0 && <div className="flex gap-0.5 mb-5" style={{ color: '#f5c451' }}>{[...Array(Math.round(review.rating))].map((_, i) => <Star key={i} />)}</div>}
                <p className="text-white/85 leading-relaxed text-[1.02rem] flex-1">&ldquo;{review.text}&rdquo;</p>
                {review.author && (
                  <div className="flex items-center gap-3 mt-7 pt-5 border-t border-white/10">
                    <span className="w-9 h-9 rounded-full grid place-items-center text-white text-sm font-medium" style={{ background: 'linear-gradient(135deg, rgb(var(--p-400)), rgb(var(--p-700)))' }}>{review.author[0]}</span>
                    <div>
                      <p className="text-white text-sm font-medium">{review.author}</p>
                      <p className="label text-white/45 !text-[9.5px] mt-0.5">{r.google ? 'Google review' : 'Customer'}</p>
                    </div>
                  </div>
                )}
              </TiltCard>
            </motion.div>
          ))}
        </div>
        {r.button && (
          <div className="mt-12 flex justify-center">
            <a href={r.button.href} target="_blank" rel="noopener noreferrer" className="btn-cta btn-cta-ghost">{r.button.label}<Arrow /></a>
          </div>
        )}
      </div>
    </section>
  )
}
