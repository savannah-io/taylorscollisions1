import { MapPin, Clock, PhoneIcon } from './icons'
import { telHref, mapsHref } from '@/lib/format'

export default function About({ m }) {
  const facts = [
    m.address && { Icon: MapPin, label: 'Find us', value: m.address, href: mapsHref(m.address), external: true },
    !m.address && { Icon: MapPin, label: 'Based in', value: m.town },
    m.hours && { Icon: Clock, label: 'Hours', value: m.hours },
    m.phone && { Icon: PhoneIcon, label: 'Call', value: m.phone.display, href: telHref(m.phone) },
  ].filter(Boolean)

  return (
    <section id="about" className="relative bg-white py-20 sm:py-28" aria-labelledby="about-title">
      <div className="wrap grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div className="reveal">
          <p className="eyebrow text-accent-on-light">About</p>
          <h2 id="about-title" className="display mt-3 text-[clamp(2.6rem,7vw,4.75rem)] text-ink text-balance">{m.businessName}</h2>
          <p className="mt-6 max-w-2xl text-lg leading-[1.75] text-primary-900/75">{m.about}</p>
        </div>
        <div className="reveal card !transform-none p-2 hover:!shadow-[0_0_0_1px_rgb(var(--p-100)),0_18px_40px_-28px_rgb(var(--p-900)/0.35)]">
          <ul className="divide-y divide-primary-100">
            {facts.map(({ Icon, label, value, href, external }) => (
              <li key={label} className="flex items-start gap-4 p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-on-light ring-1 ring-primary-100">
                  <Icon className="h-[1.15rem] w-[1.15rem]" />
                </span>
                <span className="min-w-0">
                  <span className="label !mb-0.5">{label}</span>
                  {href ? (
                    <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="font-semibold text-ink underline-offset-4 transition-colors hover:text-accent-on-light hover:underline">{value}</a>
                  ) : (
                    <span className="font-semibold text-ink">{value}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
