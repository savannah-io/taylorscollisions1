import { PhoneIcon, ArrowDown, Stars, MapPin, Clock } from './icons'
import { telHref, ctaHref, headlineSize, splitLastWord } from '@/lib/format'
import ModelTile from './ModelTile'

export default function Hero({ m }) {
  const [lead, last] = splitLastWord(m.headline)
  const hasModel = Boolean(m.model)
  const ctaLink = ctaHref(m.cta.target)

  return (
    <section id="top" className={`hero ${hasModel ? 'has-model' : ''}`} aria-label="Introduction">
      {/* ---- Background: generated hero image, or the theme-colour fallback ---- */}
      {m.hero ? (
        <div className="absolute inset-0 -z-10" style={{ backgroundColor: m.hero.dominant }}>
          <picture>
            <source media="(max-width: 767px)" srcSet={m.hero.srcSmall} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={m.hero.src}
              alt=""
              width={m.hero.width}
              height={m.hero.height}
              fetchPriority="high"
              decoding="async"
              className="h-full w-full select-none object-cover object-[65%_center] lg:object-center"
            />
          </picture>
          {/* Colour treatment + legibility layers (Taylor's hero recipe). */}
          <div className="absolute inset-0 bg-primary-900/20 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/50 via-ink/25 to-ink/70 lg:from-ink/40 lg:via-transparent lg:to-ink/60" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/35 to-transparent lg:from-ink/85 lg:via-ink/40" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink/80 to-transparent" />
        </div>
      ) : (
        <div className="hero-fallback absolute inset-0 -z-10" aria-hidden>
          <div className="hero-grid-lines absolute inset-0" />
          <div className="stripes absolute inset-0 opacity-[0.035]" />
          <div className="absolute -right-24 top-1/4 h-[28rem] w-[28rem] rounded-full bg-accent/15 blur-3xl" />
        </div>
      )}
      <div className="grain pointer-events-none absolute inset-0 -z-10" aria-hidden />

      <div className="wrap relative">
        <div className={`grid grid-cols-1 items-center gap-10 lg:gap-14 ${hasModel ? 'lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]' : m.hero ? 'lg:max-w-3xl' : 'lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]'}`}>
          {/* ---- Copy ---- */}
          <div className="min-w-0 text-center lg:text-left">
            <p className="rise rise-1 eyebrow mx-auto inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-white/85 backdrop-blur-sm lg:mx-0">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              <span className="truncate">{m.town} · {m.trade}</span>
            </p>

            <h1 className={`rise rise-2 display hl ${headlineSize(m.headline)} mt-5 text-white text-balance drop-shadow-[0_10px_30px_rgba(0,0,0,0.45)]`}>
              {lead && <>{lead} </>}
              <span className="text-accent-on-dark">{last}</span>
            </h1>

            {m.subHeadline && (
              <p className="rise rise-3 mx-auto mt-5 max-w-xl text-[1.02rem] leading-relaxed text-white/75 text-balance sm:text-lg lg:mx-0">
                {m.subHeadline}
              </p>
            )}

            <div className="rise rise-4 mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              {m.phone ? (
                <>
                  <a href={telHref(m.phone)} className="btn btn-accent">
                    <PhoneIcon className="h-4 w-4" />
                    <span>Call <span className="tabular-nums">{m.phone.display}</span></span>
                  </a>
                  <a href={ctaLink} className="btn btn-ghost group">
                    {m.cta.text}
                    <ArrowDown className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
                  </a>
                </>
              ) : (
                <a href={ctaLink} className="btn btn-accent group">
                  {m.cta.text}
                  <ArrowDown className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
                </a>
              )}
            </div>

            {/* Trust line — ONLY when a real, verified rating is in the JSON. */}
            {m.rating !== null && (
              <div className="rise rise-4 mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-white/15 pt-5 text-sm text-white/80 lg:justify-start">
                <Stars rating={m.rating} />
                <span className="font-semibold text-white">{m.rating.toFixed(1)}</span>
                <span>Google rating</span>
                {m.reviewCount !== null && (
                  <>
                    <span className="text-white/35" aria-hidden>·</span>
                    <span><span className="font-semibold text-white">{m.reviewCount}+</span> reviews</span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* ---- 3D model (only when a fitting stockpile model is set) ----
               No model and no hero image: desktop gets a glass panel built ONLY
               from the business's own services + details — nothing invented.
               No model but a hero image: the image carries the hero alone. */}
          {hasModel ? (
            <div className="rise rise-3 mx-auto w-full max-w-xl lg:max-w-none">
              <ModelTile model={m.model} swatch={m.theme.swatch} />
            </div>
          ) : !m.hero ? (
            <HeroPanel m={m} />
          ) : null}
        </div>
      </div>
    </section>
  )
}

function HeroPanel({ m }) {
  const items = m.services.slice(0, 4)
  return (
    <div className="rise rise-3 relative hidden lg:block" aria-hidden>
      {/* back plate for depth */}
      <div className="absolute -right-6 -top-6 h-full w-full rotate-[4deg] rounded-[1.75rem] bg-white/[0.04] ring-1 ring-white/10" />
      <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-accent/25 blur-3xl" />
      <div className="relative rounded-[1.75rem] bg-white/[0.07] p-8 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.7)] ring-1 ring-white/15 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <p className="eyebrow text-accent-on-dark">{m.servicesTitle}</p>
          <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_14px_rgb(var(--accent))]" />
        </div>
        <ul className="mt-6 divide-y divide-white/10">
          {items.map((s, i) => (
            <li key={s.name} className="flex items-baseline gap-5 py-3.5">
              <span className="display w-8 shrink-0 text-2xl text-accent-on-dark">{String(i + 1).padStart(2, '0')}</span>
              <span className="text-[1.05rem] font-semibold text-white">{s.name}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-sm text-white/70">
          <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-white/45" />{m.town}</span>
          {m.hours && <span className="inline-flex items-center gap-2"><Clock className="h-4 w-4 text-white/45" />{m.hours}</span>}
        </div>
      </div>
    </div>
  )
}
