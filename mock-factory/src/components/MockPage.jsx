import TopBar from './TopBar'
import Hero from './Hero'
import Services from './Services'
import WhyUs from './WhyUs'
import About from './About'
import Gallery from './Gallery'
import Reviews from './Reviews'
import QuoteSection from './QuoteSection'
import Footer from './Footer'
import MobileActionBar from './MobileActionBar'

/**
 * One prospect = one page. Section order follows brief Part 1. A section whose
 * data is missing is simply not rendered — never filled with invented content.
 */
export default function MockPage({ m }) {
  return (
    <div style={m.theme.cssVars} data-mock={m.slug} className="min-h-screen bg-white">
      <TopBar m={m} />
      <main>
        <Hero m={m} />
        <Services m={m} />
        <WhyUs m={m} />
        {m.about && <About m={m} />}
        {m.gallery?.length > 0 && <Gallery m={m} />}
        {m.reviews?.length > 0 && <Reviews m={m} />}
        <QuoteSection m={m} />
      </main>
      <Footer m={m} />
      <MobileActionBar m={m} />
    </div>
  )
}
