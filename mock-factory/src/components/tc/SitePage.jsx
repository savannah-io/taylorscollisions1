/**
 * One prospect = one page, in Taylor's Collision's exact design. Sections render
 * in the JSON's "sections" order; a section without data is simply left out.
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
import Effects from './Effects'

const SECTIONS = { hero: Hero, ctaBand: CtaBand, process: ProcessSection, booking: BookingSection, guarantee: GuaranteeSection, services: ServicesSection, gallery: GallerySection, reviews: ReviewsSection }

export default function SitePage({ m }) {
  const { site } = m
  const style = {
    ...site.theme.cssVars,
    '--font-display': `"${site.fonts.display.name}"`,
    '--font-display-weight': site.fonts.display.weight || 400,
    '--font-body': `"${site.fonts.body.name}"`,
    ...(site.cursor?.light ? { '--cursor-light': `url(${site.cursor.light})` } : {}),
    ...(site.cursor ? { '--cursor-dark': `url(${site.cursor.dark || site.cursor.light})` } : {}),
  }
  return (
    <div style={style} data-mock={m.slug} {...(site.cursor ? { 'data-cursor': '' } : {})} className="font-body antialiased bg-white">
      <style dangerouslySetInnerHTML={{ __html: site.fontCss }} />
      <Effects effects={site.effects} colors={site.theme.colors} />
      <main className="min-h-screen bg-white">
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
