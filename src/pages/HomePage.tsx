import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { MobileQuickBar } from '@/components/MobileQuickBar'
import { HeroSection } from '@/components/sections/HeroSection'
import { CredibilitySection } from '@/components/sections/CredibilitySection'
import { ServicesSection } from '@/components/sections/ServicesSection'
import { AboutTeamSection } from '@/components/sections/AboutTeamSection'
import { GallerySection } from '@/components/sections/GallerySection'
import { TestimonialsSection } from '@/components/sections/TestimonialsSection'
import { ContactSection } from '@/components/sections/ContactSection'
import {
  DEFAULT_BUSINESS_SETTINGS,
  DEMO_TESTIMONIALS,
  GALLERY_ITEMS,
  INITIAL_BARBERS,
  INITIAL_SERVICES,
} from '@/data/studioPreviewData'
import {
  useCustomerReviews,
  useGalleryItems,
  useInvalidateStudio,
  useStudioBarbers,
  useStudioServices,
  useStudioSettings,
} from '@/hooks/useStudioData'

export function HomePage() {
  const invalidateStudio = useInvalidateStudio()
  const { data: settings = DEFAULT_BUSINESS_SETTINGS } = useStudioSettings()
  const { data: services = INITIAL_SERVICES } = useStudioServices()
  const { data: barbers = INITIAL_BARBERS } = useStudioBarbers()
  const { data: galleryItems = GALLERY_ITEMS } = useGalleryItems()
  const { data: customerReviews = [] } = useCustomerReviews()

  const activeServiceCount = services.filter((s) => s.isActive).length

  return (
    <div className="min-h-screen bg-[#141413] text-[#F4EFE6]">
      <Navbar />

      <main>
        <HeroSection settings={settings} />
        <CredibilitySection settings={settings} serviceCount={activeServiceCount} />
        <ServicesSection services={services} settings={settings} />
        <AboutTeamSection barbers={barbers} settings={settings} />
        <GallerySection items={galleryItems} settings={settings} />
        <TestimonialsSection
          testimonials={DEMO_TESTIMONIALS}
          realReviews={customerReviews}
          barbers={barbers}
          onReviewSubmitted={invalidateStudio}
        />
        <ContactSection settings={settings} />
      </main>

      <Footer settings={settings} services={services} />
      <MobileQuickBar settings={settings} />
    </div>
  )
}
