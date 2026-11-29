import QuoteForm from './QuoteForm'
import { PhoneIcon, Mail } from './icons'
import { telHref } from '@/lib/format'

export default function QuoteSection({ m }) {
  return (
    <section id="quote" className="wash grain grain-light relative overflow-hidden py-20 sm:py-28" aria-labelledby="quote-title">
      <div className="wrap relative grid items-start gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div className="reveal text-center lg:pt-6 lg:text-left">
          <p className="eyebrow text-accent-on-light">{m.businessName}</p>
          <h2 id="quote-title" className="display mt-3 text-[clamp(2.6rem,7vw,4.75rem)] text-ink text-balance">{m.formTitle}</h2>
          <p className="mx-auto mt-5 max-w-md text-lg leading-[1.7] text-primary-900/70 lg:mx-0">
            Three quick steps and we’ll get back to you{m.phone ? ' — or call now and talk to us directly' : ''}.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 lg:items-start">
            {m.phone && (
              <a href={telHref(m.phone)} className="btn btn-ink">
                <PhoneIcon className="h-4 w-4" /> Call <span className="tabular-nums">{m.phone.display}</span>
              </a>
            )}
            {m.email && (
              <a href={`mailto:${m.email}`} className="inline-flex items-center gap-2 rounded-md px-1 py-1 text-sm font-semibold text-primary-on-light transition-colors hover:text-accent-on-light">
                <Mail className="h-4 w-4" /> {m.email}
              </a>
            )}
          </div>
        </div>
        <div className="reveal">
          <QuoteForm businessName={m.businessName} services={m.services.map((s) => s.name)} title={m.formTitle} town={m.town} />
        </div>
      </div>
    </section>
  )
}
