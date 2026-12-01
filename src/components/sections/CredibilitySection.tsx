import { Award, CheckCircle2, Scissors, ShieldCheck, Star } from 'lucide-react'
import type { BusinessSettings } from '@/types'

interface CredibilitySectionProps {
  settings: BusinessSettings
  serviceCount: number
}

export function CredibilitySection({ settings, serviceCount }: CredibilitySectionProps) {
  const hasVerifiedRating = settings.verifiedGoogleRating !== null
  const hasVerifiedCount = settings.verifiedGoogleReviewCount !== null

  return (
    <section
      aria-label="Studio credentials and verified metrics"
      className="border-b border-[#161513]/12 bg-[#F4EFE6] text-[#161513]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 divide-y divide-[#161513]/12 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {/* 1. Google Rating (Verified Data Only) */}
          <div className="flex flex-col justify-between py-8 sm:pr-6 lg:py-10 lg:pr-8">
            <div className="flex items-center justify-between">
              <span className="font-grotesk text-[11px] font-semibold tracking-[0.18em] text-[#5B564F] uppercase">
                Google Rating
              </span>
              <Star className="h-4 w-4 text-[#C45D3E]" />
            </div>
            <div className="mt-4">
              {hasVerifiedRating ? (
                <p className="font-clash text-4xl font-semibold text-[#161513]">
                  {settings.verifiedGoogleRating?.toFixed(1)}
                  <span className="ml-1 text-xl text-[#C45D3E]">/ 5.0</span>
                </p>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-full border border-[#7A8E76]/40 bg-[#DCE3D8]/60 px-3 py-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#4C5D49]" />
                  <span className="font-grotesk text-xs font-semibold text-[#4C5D49]">
                    Verified Sync Ready
                  </span>
                </div>
              )}
              <p className="mt-2.5 text-xs leading-relaxed text-[#5B564F]">
                {hasVerifiedRating
                  ? 'Verified Google Business Profile rating.'
                  : 'Connect verified Google rating in Admin Settings — we never invent fake scores.'}
              </p>
            </div>
          </div>

          {/* 2. Verified Customer Reviews */}
          <div className="flex flex-col justify-between py-8 sm:pl-6 lg:px-8 lg:py-10">
            <div className="flex items-center justify-between">
              <span className="font-grotesk text-[11px] font-semibold tracking-[0.18em] text-[#5B564F] uppercase">
                Verified Reviews
              </span>
              <CheckCircle2 className="h-4 w-4 text-[#7A8E76]" />
            </div>
            <div className="mt-4">
              {hasVerifiedCount ? (
                <p className="font-clash text-4xl font-semibold text-[#161513]">
                  {settings.verifiedGoogleReviewCount}+
                </p>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-full border border-[#161513]/15 bg-[#FAF7F2] px-3 py-1">
                  <span className="h-2 w-2 rounded-full bg-[#C45D3E]" />
                  <span className="font-grotesk text-xs font-semibold text-[#161513]">
                    Real Data Only
                  </span>
                </div>
              )}
              <p className="mt-2.5 text-xs leading-relaxed text-[#5B564F]">
                {hasVerifiedCount
                  ? 'Verified client reviews from real Google Maps visits.'
                  : 'Verified customer review counter activates once entered in Admin Settings.'}
              </p>
            </div>
          </div>

          {/* 3. Years of Experience (Configurable) */}
          <div className="flex flex-col justify-between py-8 sm:border-t sm:border-[#161513]/12 sm:pr-6 lg:border-t-0 lg:px-8 lg:py-10">
            <div className="flex items-center justify-between">
              <span className="font-grotesk text-[11px] font-semibold tracking-[0.18em] text-[#5B564F] uppercase">
                Barber Experience
              </span>
              <Award className="h-4 w-4 text-[#C45D3E]" />
            </div>
            <div className="mt-4">
              <p className="font-clash text-4xl font-semibold text-[#161513]">
                {settings.yearsOfExperience}
                <span className="text-[#C45D3E]">+</span>{' '}
                <span className="font-grotesk text-base font-medium text-[#5B564F]">Years</span>
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-[#5B564F]">
                Dedicated men&apos;s barbering craft by Topon Roy &amp; Diponkar Roy.
              </p>
            </div>
          </div>

          {/* 4. Men's Services */}
          <div className="flex flex-col justify-between py-8 sm:border-t sm:border-[#161513]/12 sm:pl-6 lg:border-t-0 lg:py-10 lg:pl-8">
            <div className="flex items-center justify-between">
              <span className="font-grotesk text-[11px] font-semibold tracking-[0.18em] text-[#5B564F] uppercase">
                Men&apos;s Grooming
              </span>
              <Scissors className="h-4 w-4 text-[#7A8E76]" />
            </div>
            <div className="mt-4">
              <p className="font-clash text-4xl font-semibold text-[#161513]">
                0{serviceCount}{' '}
                <span className="font-grotesk text-base font-medium text-[#5B564F]">Services</span>
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-[#5B564F]">
                Exclusively for men — haircuts, skin fades, clean shaves &amp; scalp care.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
