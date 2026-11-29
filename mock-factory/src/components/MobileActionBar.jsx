import { PhoneIcon } from './icons'
import { telHref, ctaHref } from '@/lib/format'

/** Phone-only sticky bar: click-to-call on every screen. */
export default function MobileActionBar({ m }) {
  return (
    <div className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink/85 px-3 pt-3 backdrop-blur-md lg:hidden">
      <div className="mx-auto flex max-w-md gap-2.5">
        {m.phone && (
          <a href={telHref(m.phone)} className="btn btn-ghost flex-1 !px-3 !py-3.5">
            <PhoneIcon className="h-4 w-4" /> Call
          </a>
        )}
        <a href={ctaHref(m.cta.target)} className="btn btn-accent flex-[1.6] !px-3 !py-3.5">{m.cta.text}</a>
      </div>
    </div>
  )
}
