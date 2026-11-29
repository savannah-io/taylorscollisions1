import { PhoneIcon, Mail, MapPin, Clock, ArrowRight } from './icons'
import { telHref, mapsHref, ctaHref } from '@/lib/format'
import { MOCK_FOOTER_LINE } from '@/lib/constants'

export default function Footer({ m }) {
  return (
    <footer className="relative overflow-hidden bg-ink-deep text-white">
      {/* CTA band */}
      <div className="relative bg-accent">
        <div className="stripes absolute inset-0 opacity-[0.07]" aria-hidden />
        <div className="wrap relative flex flex-col items-center justify-between gap-5 py-9 text-center md:flex-row md:text-left">
          <div>
            <p className="eyebrow text-on-accent/75">Ready when you are</p>
            <p className="display mt-1.5 text-[clamp(1.8rem,4vw,2.6rem)] text-on-accent">{m.businessName} · {m.town}</p>
          </div>
          <a href={m.phone ? telHref(m.phone) : ctaHref(m.cta.target)} className="btn bg-ink text-white shadow-[0_18px_36px_-14px_rgb(var(--ink)/0.8)] hover:-translate-y-px">
            {m.phone ? <><PhoneIcon className="h-4 w-4" /> Call {m.phone.display}</> : <>{m.cta.text} <ArrowRight className="h-4 w-4" /></>}
          </a>
        </div>
      </div>

      <div className="pointer-events-none absolute -right-32 top-24 h-[28rem] w-[28rem] rounded-full bg-primary-500/15 blur-3xl" aria-hidden />

      <div className="wrap relative grid gap-10 pb-10 pt-14 md:grid-cols-12" id="visit">
        <div className="md:col-span-5">
          <p className="display text-4xl text-white">{m.businessName}</p>
          <p className="mt-3 max-w-sm text-white/60">{m.trade} · {m.town}</p>
        </div>

        <div className="md:col-span-4">
          <h3 className="eyebrow mb-4 text-accent-on-dark">Contact</h3>
          <ul className="space-y-3 text-[0.95rem] text-white/80">
            {m.phone && (
              <li><a className="inline-flex items-center gap-3 transition-colors hover:text-accent-on-dark" href={telHref(m.phone)}><PhoneIcon className="h-4 w-4 text-white/50" /><span className="tabular-nums">{m.phone.display}</span></a></li>
            )}
            {m.email && (
              <li><a className="inline-flex items-center gap-3 break-all transition-colors hover:text-accent-on-dark" href={`mailto:${m.email}`}><Mail className="h-4 w-4 shrink-0 text-white/50" />{m.email}</a></li>
            )}
            {m.address && (
              <li><a className="inline-flex items-start gap-3 transition-colors hover:text-accent-on-dark" href={mapsHref(m.address)} target="_blank" rel="noopener noreferrer"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white/50" />{m.address}</a></li>
            )}
            <li className="inline-flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white/50" /><span>Service area: {m.town}</span></li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <h3 className="eyebrow mb-4 text-accent-on-dark">Hours</h3>
          {m.hours ? (
            <p className="inline-flex items-start gap-3 text-[0.95rem] text-white/80"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-white/50" />{m.hours}</p>
          ) : (
            <p className="text-[0.95rem] text-white/50">{m.phone ? 'Call for hours.' : 'Get in touch for hours.'}</p>
          )}
        </div>
      </div>

      <div className="wrap relative border-t border-white/10 pb-28 pt-6 text-xs text-white/45 lg:pb-8">
        {m.model?.attributionRequired && (
          <p className="mb-3 leading-relaxed" data-credits>
            3D model: {m.model.attributionText}
          </p>
        )}
        <p className="inline-flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-2 font-semibold leading-snug text-white/80" data-mock-line>
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-on-dark" aria-hidden />
          <span>{MOCK_FOOTER_LINE}</span>
        </p>
      </div>
    </footer>
  )
}
