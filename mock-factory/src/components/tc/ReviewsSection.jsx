'use client'
/** Ported from Taylor's "REVIEWS PREVIEW". Only rendered when the JSON holds REAL reviews. */
import { motion } from 'framer-motion'
import { StarIcon, ArrowRightIcon } from '@heroicons/react/24/solid'

export default function ReviewsSection({ m }) {
  const r = m.site.reviewsSection
  return (
    <section id="reviews" className="py-24 bg-gradient-to-br from-primary-600 via-primary-500 to-primary-600 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-white/15 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-primary-300/20 blur-3xl" />
      </div>
      <div className="container relative">
        <div className="mb-14">
          <div className="inline-flex items-center gap-3 px-3.5 py-1.5 mb-6 rounded-full bg-white/10 backdrop-blur-sm border border-white/15">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {r.google && <img src="/_static/google.svg" alt="Google" width={18} height={18} className="w-4 h-4" />}
            <span className="stat-label text-white">{r.badge}</span>
            <svg className="w-4 h-4 text-primary-300" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
          </div>
          <motion.h2 className="font-display text-white text-[clamp(2.5rem,7vw,5rem)] leading-[0.88] mb-5" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            {r.title[0]}
            {r.title[1] && (<><br /><span className="text-primary-300">{r.title[1]}</span></>)}
          </motion.h2>
          {r.text && (
            <motion.p className="text-base sm:text-lg text-primary-100/90 leading-relaxed max-w-xl" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>{r.text}</motion.p>
          )}
        </div>
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-12">
          {m.reviews.map((review, index) => (
            <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="group relative bg-white/8 backdrop-blur-sm rounded-xl p-6 border-l-4 border-l-primary-300 border border-white/10 hover:bg-white/12 transition-colors duration-300">
              {review.rating > 0 && (
                <div className="flex text-yellow-400 mb-4 gap-0.5">
                  {[...Array(Math.round(review.rating))].map((_, i) => <StarIcon key={i} className="h-5 w-5" />)}
                </div>
              )}
              <p className="text-white/90 mb-5 leading-relaxed text-[15px]">&quot;{review.text}&quot;</p>
              {review.author && (
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-500 flex items-center justify-center text-white font-medium text-sm">{review.author[0]}</div>
                  <div>
                    <p className="font-medium text-white text-sm">{review.author}</p>
                    <p className="text-xs text-primary-200/70">{r.google ? 'Verified Customer' : 'Customer'}</p>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
        {r.button && (
          <div className="text-center">
            <motion.a href={r.button.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-sm rounded-lg text-white font-medium text-sm transition-colors duration-200 group" whileHover={{ y: -2 }}>
              {r.button.label}
              <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </motion.a>
          </div>
        )}
      </div>
    </section>
  )
}
