import { motion } from 'framer-motion'
import { Info, Quote } from 'lucide-react'
import type { DemoTestimonial } from '@/types'

interface TestimonialsSectionProps {
  testimonials: DemoTestimonial[]
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  return (
    <section
      aria-label="Client testimonials preview"
      className="border-y border-[#F4EFE6]/10 bg-[#1A1917] py-20 text-[#F4EFE6] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header + Transparent Demo Label */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#F4EFE6]/12 pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="font-grotesk text-xs font-semibold tracking-[0.22em] text-[#93A88E] uppercase">
              06 / Client Voices
            </p>
            <h2 className="mt-3 font-clash text-4xl leading-[0.98] font-semibold text-[#F4EFE6] sm:text-5xl">
              WORDS FROM THE CHAIR.
            </h2>
          </div>

          <div className="inline-flex max-w-lg items-start gap-2.5 rounded-2xl border border-[#7A8E76]/35 bg-[#7A8E76]/12 px-4 py-3">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D4FF3F]" />
            <p className="text-xs leading-relaxed text-[#DCE3D8]">
              <strong className="font-grotesk uppercase tracking-wider text-[#FAF7F2]">
                Demo Preview Testimonials:
              </strong>{' '}
              The quotes below are clearly marked development placeholders. Replace with genuine,
              verified client reviews before production launch.
            </p>
          </div>
        </div>

        {/* Editorial Testimonial Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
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
                  <span className="rounded-full border border-[#D4FF3F]/30 bg-[#D4FF3F]/10 px-2.5 py-0.5 font-grotesk text-[10px] font-semibold tracking-[0.14em] text-[#D4FF3F] uppercase">
                    {item.visitTag}
                  </span>
                </div>

                <blockquote className="mt-6 text-base leading-relaxed text-[#F4EFE6]/85">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <footer className="mt-8 border-t border-[#F4EFE6]/10 pt-5">
                <p className="font-clash text-base font-semibold text-[#F4EFE6]">
                  {item.clientName}
                </p>
                <p className="mt-1 font-grotesk text-xs text-[#93A88E]">
                  {item.serviceTaken} · Artist: {item.barberName}
                </p>
              </footer>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
