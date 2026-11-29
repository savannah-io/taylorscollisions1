import { PhoneIcon } from './icons'
import { telHref, ctaHref } from '@/lib/format'

export default function TopBar({ m }) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink/75 backdrop-blur-md backdrop-saturate-150">
      <div className="wrap flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <a href="#top" className="group flex min-w-0 items-center gap-3 rounded-md" aria-label={`${m.businessName} — top of page`}>
          {m.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={m.logo.src} alt={m.businessName} className="h-9 w-auto max-w-[11rem] object-contain lg:h-11" />
          ) : (
            <span className="display truncate text-[1.55rem] leading-none tracking-[0.04em] text-white transition-colors duration-200 group-hover:text-accent-on-dark lg:text-[1.9rem]">
              {m.businessName}
            </span>
          )}
        </a>
        <nav className="flex shrink-0 items-center gap-2 sm:gap-3" aria-label="Contact">
          {m.phone && (
            <a href={telHref(m.phone)} className="flex items-center gap-2 rounded-full px-2 py-2 text-sm font-semibold text-white/90 transition-colors duration-200 hover:text-accent-on-dark sm:px-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15 sm:h-8 sm:w-8">
                <PhoneIcon className="h-4 w-4" />
              </span>
              <span className="hidden tabular-nums md:inline">{m.phone.display}</span>
              <span className="sr-only md:hidden">Call {m.phone.display}</span>
            </a>
          )}
          <a href={ctaHref(m.cta.target)} className="btn btn-accent hidden !px-4 !py-2.5 !text-[0.7rem] lg:inline-flex">
            {m.cta.text}
          </a>
        </nav>
      </div>
    </header>
  )
}
