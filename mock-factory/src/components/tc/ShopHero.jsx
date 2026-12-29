'use client'
/**
 * The storefront hero (used instead of Hero.jsx only when the mock JSON has a "shop" block):
 * a full-bleed editorial image under a duotone + ground gradient, an oversized headline whose
 * *starred* words take the gold treatment, a primary / secondary CTA pair, a ruled stats strip
 * and (desktop) a glass card that opens the first featured product. Every word, image and
 * colour still comes from the mock JSON — the same hero.* fields as the standard hero.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { Title, Rich, Arrow, CountUp } from './ui'
import { useIntroPhase } from './intro'
import { viewProduct } from './cart'

const EASE = [0.16, 1, 0.3, 1]

export default function ShopHero({ m }) {
  const { site } = m
  const h = site.hero
  const tone = site.style.tones.hero === 'dark' ? 'dark' : 'light'
  const reduce = useReducedMotion()
  const wf = (site.fonts.display.widthFactor || 0.5) * (site.fonts.display.scale || 1)
  const lines = (h.headline.length ? h.headline : [m.businessName]).slice(0, 3)
  const longest = Math.max(...lines.map((l) => l.replace(/\*/g, '').length))
  // No starred words in the JSON → the last line takes the gold treatment.
  const starred = lines.some((l) => /\*[^*]+\*/.test(l))
  const shown = starred ? lines : lines.map((l, i) => (i === lines.length - 1 && lines.length > 1 ? `*${l}*` : l))
  // hero.stackOnPhones: phones size the headline to its longest word and let each line wrap (big, stacked type)
  const longestM = h.stackOnPhones ? Math.max(...lines.flatMap((l) => l.replace(/\*/g, '').split(/\s+/)).map((w) => w.length)) : longest
  const sizes = {
    '--hl-d': `min(${Math.min(12.5, 58 / (longest * wf)).toFixed(2)}vw, ${Math.floor(Math.min(200, 900 / (longest * wf)))}px)`,
    '--hl-m': `min(${Math.min(21, 87 / (longestM * wf)).toFixed(2)}vw, 7rem)`,
  }
  const bg = h.background || {}
  const phase = useIntroPhase()
  const play = phase !== 'loading'
  const base = site.intro ? 0.55 : 0
  const fade = (delay) => ({ initial: { opacity: 0, y: 16 }, animate: play ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }, transition: { duration: 1, delay: base + delay, ease: EASE } })
  const zoom = reduce ? {} : { initial: { scale: 1.09 }, animate: play ? { scale: 1 } : { scale: 1.09 }, transition: { duration: 2.6, delay: base, ease: EASE } }
  const feature = site.shop?.products.find((p) => p.featured && p.image?.src) || null

  return (
    <section className={`shop-hero sec-hero sec-${tone}`} id="top" data-stage="hero" data-tone={tone}>
      <div className="shop-hero__media shop-grain" aria-hidden>
        {bg.desktop && (
          // eslint-disable-next-line @next/next/no-img-element
          <motion.img {...zoom} src={bg.desktop.src} alt="" width={bg.desktop.width} height={bg.desktop.height} fetchPriority="high" className="shop-hero__img shop-hero__img--d" />
        )}
        {(bg.mobile || bg.desktop) && (
          // eslint-disable-next-line @next/next/no-img-element
          <motion.img {...zoom} src={(bg.mobile || bg.desktop).src} alt="" width={(bg.mobile || bg.desktop).width} height={(bg.mobile || bg.desktop).height} fetchPriority="high" className={`shop-hero__img shop-hero__img--m ${bg.desktop ? 'has-d' : ''}`} />
        )}
        <span className="shop-hero__tint" />
        <span className="shop-hero__shade" />
        <span className="shop-hero__glow" />
      </div>

      {/* the stage's hero figure is parked off-screen: this hero is led by the image */}
      <span className="shop-hero__stage" data-stage-box aria-hidden />

      <div className="container shop-hero__inner">
        <div className="shop-hero__copy">
          {h.eyebrow && <motion.p {...fade(0.1)} className="label shop-hero__eyebrow">{h.eyebrow}</motion.p>}
          <Title as="h1" animate="mount" play={play} delay={base + 0.15} lines={shown} accent={false} accentLine={-1}
            hlClass="shop-gold" className="shop-hero__h1 font-display text-fg" style={sizes} />
          {(h.subheadline || h.tagline) && (
            <motion.p {...fade(0.5)} className="shop-hero__sub"><Rich text={h.subheadline || h.tagline} /></motion.p>
          )}
          <motion.div {...fade(0.65)} className="shop-hero__cta">
            {h.primaryCta && <a href={h.primaryCta.href} className="btn-cta btn-cta-primary">{h.primaryCta.label}<Arrow /></a>}
            {h.secondaryCta && <a href={h.secondaryCta.href} className="btn-cta btn-cta-ghost">{h.secondaryCta.label}</a>}
          </motion.div>
        </div>

        {feature && (
          <motion.button {...fade(0.95)} type="button" onClick={() => viewProduct(feature.id)} className="shop-hero__feature" aria-label={`Quick view: ${feature.name}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={feature.image.src} alt="" width={feature.image.width} height={feature.image.height} />
            <span className="min-w-0 flex-1">
              <span className="label block !text-[9.5px] text-hl">{feature.badge || feature.category}</span>
              <span className="font-display mt-1.5 block truncate text-[1.2rem]">{feature.name}</span>
              <span className="label mt-2.5 inline-flex items-center gap-2 !text-[10px] text-fg/70">Quick view <Arrow /></span>
            </span>
          </motion.button>
        )}

        {h.stats.length > 0 && (
          <motion.div {...fade(0.85)} className="shop-hero__stats" style={{ gridTemplateColumns: `repeat(${h.stats.length}, minmax(0, 1fr))` }}>
            {h.stats.map((stat) => (
              <div key={stat.label} className="shop-hero__stat">
                <b className="font-display"><CountUp value={stat.value} play={play} /></b>
                <span className="label">{stat.label}</span>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  )
}
