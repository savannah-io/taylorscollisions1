/**
 * One prospect = one page. Sections render in the JSON's "sections" order; a section
 * without data is simply left out. Chrome adds the 3D stage, smooth scroll and cursor.
 */
import Header from './Header'
import Hero from './Hero'
import CtaBand from './CtaBand'
import ProcessSection from './ProcessSection'
import BookingSection from './BookingSection'
import GuaranteeSection from './GuaranteeSection'
import ServicesSection from './ServicesSection'
import ShopSection from './ShopSection'
import CartDrawer from './CartDrawer'
import ReviewsSection from './ReviewsSection'
import GallerySection from './GallerySection'
import Footer from './Footer'
import Chrome from './Chrome'
import Preloader from './Preloader'
import Ribbon from './Ribbon'
import ProofBar from './ProofBar'

const SECTIONS = { hero: Hero, ctaBand: CtaBand, process: ProcessSection, booking: BookingSection, guarantee: GuaranteeSection, services: ServicesSection, shop: ShopSection, gallery: GallerySection, reviews: ReviewsSection }

export default function SitePage({ m }) {
  const { site } = m
  const F = site.fonts, S = site.style
  const upper = F.display.upper, serif = F.display.serif
  const fontOf = (k) => `"${k === 'mono' && F.mono ? F.mono.name : k === 'display' ? F.display.name : F.body.name}"`
  const PAPER = { warm: '251 248 244', cool: '248 250 252', neutral: '250 250 248' }
  const RADIUS = { round: ['1.5rem', '1rem'], soft: ['0.85rem', '0.6rem'], sharp: ['2px', '2px'] }
  const BTN_R = { pill: '999px', soft: '0.6rem', square: '1px' }
  const sameAccent = F.accent && F.accent.name === F.display.name
  const style = {
    ...site.theme.cssVars,
    '--ink': 'var(--p-950)',
    '--paper': PAPER[S.paper] || PAPER.cool,
    '--font-display': `"${F.display.name}"`,
    '--display-weight': F.display.weight || 700,
    '--display-case': upper ? 'uppercase' : 'none',
    '--display-track': upper ? '0.01em' : serif ? '-0.012em' : '-0.035em',
    '--display-lh': upper ? '0.9' : serif ? '0.94' : '0.98',
    '--display-scale': F.display.scale || 1,
    '--font-body': `"${F.body.name}"`,
    '--font-accent': `"${F.accent?.name || F.display.name}"`,
    '--accent-weight': sameAccent ? F.display.weight || 400 : 400,
    '--accent-scale': sameAccent ? '1em' : upper ? '1.08em' : '1.05em',
    '--font-label': fontOf(S.label.font),
    '--label-size': `${S.label.size || 11}px`,
    '--label-track': S.label.track || '0.16em',
    '--label-weight': S.label.weight || 600,
    '--label-case': S.label.case === 'normal' ? 'none' : 'uppercase',
    '--font-btn': fontOf(S.buttons.font),
    '--btn-size': `${S.buttons.size || 12}px`,
    '--btn-track': S.buttons.track || '0.1em',
    '--btn-weight': S.buttons.weight || 600,
    '--btn-case': S.buttons.case === 'normal' ? 'none' : 'uppercase',
    '--btn-radius': BTN_R[S.buttons.shape] || BTN_R.pill,
    '--radius': RADIUS[S.corners]?.[0] || RADIUS.soft[0],
    '--radius-sm': RADIUS[S.corners]?.[1] || RADIUS.soft[1],
    ...(site.cursor?.light ? { '--cursor-light': `url(${site.cursor.light})` } : {}),
    ...(site.cursor ? { '--cursor-dark': `url(${site.cursor.dark || site.cursor.light})` } : {}),
  }
  return (
    <div style={style} data-mock={m.slug} data-vibe={S.vibe} data-eyebrow={S.eyebrow} data-align={S.align} {...(site.cursor ? { 'data-cursor': '' } : {})} {...(site.shop ? { 'data-shop': '' } : {})} className="font-body antialiased">
      <style dangerouslySetInnerHTML={{ __html: site.fontCss }} />
      {(site.fontPreload || []).map((f) => <link key={f} rel="preload" href={f} as="font" type="font/woff2" crossOrigin="anonymous" />)}
      {m.model?.points && site.effects.particles && <link rel="preload" href={m.model.points} as="fetch" crossOrigin="anonymous" />}
      {site.intro && <Preloader m={m} />}
      <Chrome m={m} />
      <main className="min-h-screen">
        <Header m={m} />
        {site.sections.map((id, i) => {
          const S = SECTIONS[id]
          return (
            <div key={id} style={{ display: 'contents' }}>
              <S m={m} />
              {i === 0 && <div id="after-hero" />}
              {i === 0 && site.ribbon && <Ribbon m={m} />}
              {i === 0 && <ProofBar m={m} />}
            </div>
          )
        })}
        <Footer m={m} />
      </main>
      {site.shop && <CartDrawer m={m} />}
    </div>
  )
}
