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
import ReviewsSection from './ReviewsSection'
import GallerySection from './GallerySection'
import Footer from './Footer'
import Chrome from './Chrome'

const SECTIONS = { hero: Hero, ctaBand: CtaBand, process: ProcessSection, booking: BookingSection, guarantee: GuaranteeSection, services: ServicesSection, gallery: GallerySection, reviews: ReviewsSection }

export default function SitePage({ m }) {
  const { site } = m
  const upper = site.fonts.display.upper
  const style = {
    ...site.theme.cssVars,
    '--font-display': `"${site.fonts.display.name}"`,
    '--font-display-weight': site.fonts.display.weight || 700,
    '--font-body': `"${site.fonts.body.name}"`,
    '--font-accent': `"${site.fonts.accent?.name || site.fonts.display.name}"`,
    '--font-mono': `"${site.fonts.mono.name}"`,
    '--display-case': upper ? 'uppercase' : 'none',
    '--display-track': upper ? '0.01em' : '-0.035em',
    '--display-lh': upper ? '0.9' : '0.96',
    '--accent-scale': upper ? '1.06em' : '1.04em',
    ...(site.cursor?.light ? { '--cursor-light': `url(${site.cursor.light})` } : {}),
    ...(site.cursor ? { '--cursor-dark': `url(${site.cursor.dark || site.cursor.light})` } : {}),
  }
  return (
    <div style={style} data-mock={m.slug} {...(site.cursor ? { 'data-cursor': '' } : {})} className="font-body antialiased">
      <style dangerouslySetInnerHTML={{ __html: site.fontCss }} />
      <Chrome m={m} />
      <main className="min-h-screen">
        <Header m={m} />
        {site.sections.map((id, i) => {
          const S = SECTIONS[id]
          return (
            <div key={id} style={{ display: 'contents' }}>
              <S m={m} />
              {i === 0 && <div id="after-hero" />}
            </div>
          )
        })}
        <Footer m={m} />
      </main>
    </div>
  )
}
