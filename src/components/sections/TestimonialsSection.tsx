import { useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Info, MessageSquarePlus, Quote, Star, X } from 'lucide-react'
import type { BarberProfile, CustomerReview, DemoTestimonial } from '@/types'
import { localizeBarberName, localizeServiceName, useLanguage } from '@/i18n/LanguageContext'
import { studioRepository } from '@/services/studioRepository'
import { cn } from '@/utils/cn'

interface TestimonialsSectionProps {
  testimonials: DemoTestimonial[]
  realReviews: CustomerReview[]
  barbers: BarberProfile[]
  onReviewSubmitted: () => void
}

export function TestimonialsSection({
  testimonials,
  realReviews,
  barbers,
  onReviewSubmitted,
}: TestimonialsSectionProps) {
  const { tr, lang } = useLanguage()
  const [formOpen, setFormOpen] = useState(false)
  const [clientName, setClientName] = useState('')
  const [serviceTaken, setServiceTaken] = useState('Haircut')
  const [barberName, setBarberName] = useState(barbers[0]?.name ?? 'Topon Roy')
  const [rating, setRating] = useState(5)
  const [quote, setQuote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submittedOk, setSubmittedOk] = useState(false)

  const approvedReal = realReviews.filter((r) => r.isApproved)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (clientName.trim().length < 2) {
      setError(tr('Please enter your name.', 'অনুগ্রহ করে আপনার নাম লিখুন।'))
      return
    }
    if (quote.trim().length < 6) {
      setError(
        tr(
          'Please write a short review (at least 6 characters).',
          'অনুগ্রহ করে কমপক্ষে ৬ অক্ষরের একটি রিভিউ লিখুন।'
        )
      )
      return
    }
    setSubmitting(true)
    try {
      await studioRepository.submitCustomerReview({
        clientName,
        serviceTaken,
        barberName,
        rating,
        quote,
      })
      setClientName('')
      setQuote('')
      setRating(5)
      setSubmittedOk(true)
      setFormOpen(false)
      onReviewSubmitted()
      setTimeout(() => setSubmittedOk(false), 5000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit review.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="reviews"
      aria-label="Customer reviews"
      className="border-y border-[#F4EFE6]/10 bg-[#1A1917] py-20 text-[#F4EFE6] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header + Write a Review Button */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#F4EFE6]/12 pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="font-grotesk text-xs font-semibold tracking-[0.2em] text-[#93A88E] uppercase">
              {tr('06 / Client Voices', '০৬ / গ্রাহকদের মতামত')}
            </p>
            <h2 className="mt-3 font-clash text-4xl leading-[0.98] font-semibold text-[#F4EFE6] sm:text-5xl">
              {tr('WORDS FROM THE CHAIR.', 'গ্রাহকদের অভিজ্ঞতা।')}
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => {
                setError(null)
                setFormOpen((prev) => !prev)
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#C45D3E] px-5 py-3 font-grotesk text-xs font-bold tracking-[0.12em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
            >
              <MessageSquarePlus className="h-4 w-4" />
              {formOpen
                ? tr('Close Review Form', 'ফর্ম বন্ধ করুন')
                : tr('Write a Review', 'আপনার রিভিউ দিন')}
            </button>
          </div>
        </div>

        {/* Success Message */}
        {submittedOk && (
          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-[#D4FF3F]/40 bg-[#D4FF3F]/10 px-5 py-4 text-sm text-[#D4FF3F]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>
              {tr(
                'Thank you! Your review has been published live.',
                'ধন্যবাদ! আপনার রিভিউটি সফলভাবে যুক্ত হয়েছে।'
              )}
            </span>
          </div>
        )}

        {/* Interactive Customer Review Form */}
        {formOpen && (
          <motion.form
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSubmit}
            className="mt-8 rounded-[24px] border border-[#D4FF3F]/30 bg-[#141413] p-6 sm:p-7"
          >
            <div className="flex items-center justify-between border-b border-[#F4EFE6]/10 pb-4">
              <div>
                <h3 className="font-clash text-2xl font-semibold text-[#FAF7F2]">
                  {tr('Share Your Experience', 'আপনার অভিজ্ঞতা শেয়ার করুন')}
                </h3>
                <p className="mt-0.5 text-xs text-[#A8A29E]">
                  {tr(
                    'Tell others how your haircut or shave went at Topon Hair Dresser.',
                    'তপন হেয়ার ড্রেসারে আপনার চুল কাটা বা শেভ কেমন লাগল তা জানান।'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F4EFE6]/15 text-[#A8A29E] hover:text-[#FAF7F2] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block font-grotesk text-xs font-semibold text-[#F4EFE6]/85 uppercase">
                  {tr('Your Name *', 'আপনার নাম *')}
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder={tr('e.g. Rakib Hasan', 'যেমন: রাকিব হাসান')}
                  className="mt-1.5 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#1A1917] px-3.5 py-2.5 text-sm text-[#FAF7F2] focus:border-[#D4FF3F] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-grotesk text-xs font-semibold text-[#F4EFE6]/85 uppercase">
                  {tr('Service Taken', 'কোন সার্ভিস নিয়েছেন')}
                </label>
                <select
                  value={serviceTaken}
                  onChange={(e) => setServiceTaken(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#1A1917] px-3.5 py-2.5 text-sm text-[#FAF7F2]"
                >
                  <option value="Haircut">{tr('Haircut', 'চুল কাটা (Haircut)')}</option>
                  <option value="Shave">{tr('Shave', 'শেভ (Shave)')}</option>
                  <option value="Haircut & Shave">
                    {tr('Haircut & Shave', 'চুল কাটা ও শেভ')}
                  </option>
                  <option value="Skin Fade">{tr('Skin Fade', 'স্কিন ফেড')}</option>
                  <option value="Beard Styling">{tr('Beard Styling', 'দাড়ি স্টাইলিং')}</option>
                </select>
              </div>

              <div>
                <label className="block font-grotesk text-xs font-semibold text-[#F4EFE6]/85 uppercase">
                  {tr('Barber', 'বারবার')}
                </label>
                <select
                  value={barberName}
                  onChange={(e) => setBarberName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#1A1917] px-3.5 py-2.5 text-sm text-[#FAF7F2]"
                >
                  {barbers.map((b) => (
                    <option key={b.id} value={b.name}>
                      {localizeBarberName(b.name, lang)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Star Rating Picker */}
            <div className="mt-4">
              <label className="block font-grotesk text-xs font-semibold text-[#F4EFE6]/85 uppercase">
                {tr('Your Rating', 'আপনার রেটিং')}
              </label>
              <div className="mt-2 flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`${star} star`}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={cn(
                        'h-6 w-6 transition-colors',
                        star <= rating
                          ? 'fill-[#D4FF3F] text-[#D4FF3F]'
                          : 'text-[#A8A29E]/40 hover:text-[#D4FF3F]'
                      )}
                    />
                  </button>
                ))}
                <span className="ml-2 font-grotesk text-xs font-semibold text-[#D4FF3F]">
                  {rating} / 5
                </span>
              </div>
            </div>

            <div className="mt-4">
              <label className="block font-grotesk text-xs font-semibold text-[#F4EFE6]/85 uppercase">
                {tr('Your Review *', 'আপনার মন্তব্য *')}
              </label>
              <textarea
                rows={3}
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder={tr(
                  'Write about the haircut, shave, timing, or service…',
                  'চুল কাটা, শেভ, সময় বা ব্যবহার কেমন লাগল তা লিখুন…'
                )}
                className="mt-1.5 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#1A1917] px-3.5 py-2.5 text-sm text-[#FAF7F2] focus:border-[#D4FF3F] focus:outline-none"
              />
            </div>

            {error && <p className="mt-3 text-xs text-[#DA7859]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#D4FF3F] px-6 py-3 font-grotesk text-xs font-bold tracking-[0.12em] text-[#141413] uppercase hover:bg-[#C45D3E] hover:text-[#FAF7F2] cursor-pointer"
            >
              {submitting
                ? tr('Submitting…', 'সাবমিট হচ্ছে…')
                : tr('Publish Review', 'রিভিউ পাবলিশ করুন')}
            </button>
          </motion.form>
        )}

        {/* REAL CUSTOMER REVIEWS (Shown prominently whenever customers submit reviews) */}
        {approvedReal.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {approvedReal.map((rev, idx) => (
              <motion.article
                key={rev.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.24) }}
                className="flex flex-col justify-between rounded-[22px] border border-[#7A8E76]/35 bg-[#141413] p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            'h-4 w-4',
                            i < rev.rating
                              ? 'fill-[#D4FF3F] text-[#D4FF3F]'
                              : 'text-[#A8A29E]/30'
                          )}
                        />
                      ))}
                    </div>
                    <span className="rounded-full border border-[#7A8E76]/40 bg-[#7A8E76]/15 px-2.5 py-0.5 font-grotesk text-[10px] font-semibold text-[#93A88E] uppercase">
                      {tr('Client Review', 'গ্রাহকের রিভিউ')}
                    </span>
                  </div>

                  <blockquote className="mt-5 text-base leading-relaxed text-[#F4EFE6]/90">
                    &ldquo;{rev.quote}&rdquo;
                  </blockquote>
                </div>

                <footer className="mt-7 border-t border-[#F4EFE6]/10 pt-4">
                  <p className="font-clash text-base font-semibold text-[#F4EFE6]">
                    {rev.clientName}
                  </p>
                  <p className="mt-1 font-grotesk text-xs text-[#93A88E]">
                    {localizeServiceName(rev.serviceTaken, lang)} ·{' '}
                    {tr('Barber:', 'বারবার:')} {localizeBarberName(rev.barberName, lang)}
                  </p>
                </footer>
              </motion.article>
            ))}
          </div>
        )}

        {/* DEMO PREVIEW TESTIMONIALS (Fully Translated — shown when < 3 real reviews exist) */}
        {approvedReal.length < 3 && (
          <div className="mt-10 space-y-6">
            <div className="inline-flex max-w-2xl items-start gap-2.5 rounded-2xl border border-[#7A8E76]/35 bg-[#7A8E76]/12 px-4 py-3">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D4FF3F]" />
              <p className="text-xs leading-relaxed text-[#DCE3D8]">
                <strong className="font-grotesk uppercase tracking-wider text-[#FAF7F2]">
                  {tr('Demo Preview Testimonials:', 'নমুনা রিভিউ প্রিভিউ:')}
                </strong>{' '}
                {tr(
                  'Below are sample preview reviews. Click "Write a Review" above to submit real customer reviews — once 3 real reviews are added, these sample cards automatically disappear.',
                  'নিচেরগুলো নমুনা রিভিউ। উপরের "আপনার রিভিউ দিন" বাটনে ক্লিক করে আসল গ্রাহক রিভিউ দিন — ৩টি আসল রিভিউ যুক্ত হলে এই নমুনা কার্ডগুলো স্বয়ংক্রিয়ভাবে সরে যাবে।'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {testimonials.map((item, idx) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="flex flex-col justify-between rounded-[22px] border border-[#F4EFE6]/10 bg-[#141413] p-7"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <Quote className="h-7 w-7 text-[#C45D3E]/80" />
                      <span className="rounded-full border border-[#D4FF3F]/30 bg-[#D4FF3F]/10 px-2.5 py-0.5 font-grotesk text-[10px] font-semibold tracking-[0.12em] text-[#D4FF3F] uppercase">
                        {lang === 'bn' ? item.visitTagBn : item.visitTag}
                      </span>
                    </div>

                    <blockquote className="mt-6 text-base leading-relaxed text-[#F4EFE6]/85">
                      &ldquo;{lang === 'bn' ? item.quoteBn : item.quote}&rdquo;
                    </blockquote>
                  </div>

                  <footer className="mt-8 border-t border-[#F4EFE6]/10 pt-5">
                    <p className="font-clash text-base font-semibold text-[#F4EFE6]">
                      {lang === 'bn' ? item.clientNameBn : item.clientName}
                    </p>
                    <p className="mt-1 font-grotesk text-xs text-[#93A88E]">
                      {lang === 'bn' ? item.serviceTakenBn : item.serviceTaken} ·{' '}
                      {tr('Artist:', 'বারবার:')} {localizeBarberName(item.barberName, lang)}
                    </p>
                  </footer>
                </motion.article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
