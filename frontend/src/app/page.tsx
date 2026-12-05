
import { LandingNavbar } from "@/features/landing/components/landing-navbar"
import { LandingHero } from "@/features/landing/components/landing-hero"
import { LandingFeatures } from "@/features/landing/components/landing-features"
import { LandingHowItWorks } from "@/features/landing/components/landing-how-it-works"
import { LandingBenefits } from "@/features/landing/components/landing-benefits"
import { LandingPreview } from "@/features/landing/components/landing-preview"
import { LandingFaq } from "@/features/landing/components/landing-faq"
import { LandingFooter } from "@/features/landing/components/landing-footer"

export default function HomePage() {
  return (
    <>
      <LandingNavbar />

      <main>
        <LandingHero />
        <LandingFeatures />
        <LandingHowItWorks />
        <LandingBenefits />
        <LandingPreview />
        <LandingFaq />
      </main>

      <LandingFooter />
    </>
  )
}
