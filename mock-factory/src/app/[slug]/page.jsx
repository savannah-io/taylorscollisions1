import { notFound } from 'next/navigation'
import { getMocks, getMock, getBaseUrl } from '@/lib/data'
import { faviconDataUri } from '@/lib/format'
import MockPage from '@/components/MockPage'

// Only slugs from valid mocks/*.json exist; anything else is a 404.
export const dynamicParams = false

export function generateStaticParams() {
  const mocks = getMocks()
  // Next's static export needs at least one param; this placeholder renders 404.
  return mocks.length ? mocks.map((m) => ({ slug: m.slug })) : [{ slug: 'no-mocks-yet' }]
}

export function generateMetadata({ params }) {
  const m = getMock(params.slug)
  if (!m) return { title: 'Mock not available' }
  const base = getBaseUrl()
  const description = m.subHeadline || `${m.trade} in ${m.town}.`
  const ogImage = m.hero && base ? [{ url: `${base}${m.hero.src}`, width: m.hero.width, height: m.hero.height }] : undefined
  return {
    ...(base ? { metadataBase: new URL(base) } : {}),
    title: `${m.businessName} — ${m.trade} · ${m.town}`,
    description,
    icons: { icon: faviconDataUri(m.businessName, m.theme) },
    openGraph: { title: `${m.businessName} — website concept`, description, type: 'website', images: ogImage },
    twitter: { card: ogImage ? 'summary_large_image' : 'summary', title: `${m.businessName} — website concept`, description },
  }
}

export default function Page({ params }) {
  const m = getMock(params.slug)
  if (!m) notFound()
  return <MockPage m={m} />
}
