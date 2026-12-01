import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight, Clock } from 'lucide-react'
import type { BusinessSettings, ServiceCategory, ServiceItem } from '@/types'
import { localizeServiceName, useLanguage } from '@/i18n/LanguageContext'
import { formatBdt, formatDuration } from '@/utils/format'
import { cn } from '@/utils/cn'

interface ServicesSectionProps {
  services: ServiceItem[]
  settings: BusinessSettings
}

export function ServicesSection({ services, settings }: ServicesSectionProps) {
  const { tr, lang } = useLanguage()
  const [activeFilter, setActiveFilter] = useState<'all' | ServiceCategory>('all')

  const filterOptions: { label: string; value: 'all' | ServiceCategory }[] = [
    { label: tr('All Men’s Services', 'সকল সার্ভিস'), value: 'all' },
    { label: tr('Haircut', 'চুল কাটা'), value: 'haircut' },
    { label: tr('Shave', 'শেভ'), value: 'shave' },
    { label: tr('Combo', 'কম্বো'), value: 'combo' },
    { label: tr('Skin Fade', 'স্কিন ফেড'), value: 'fade' },
    { label: tr('Beard Craft', 'দাড়ি স্টাইল'), value: 'beard' },
    { label: tr('Scalp Care', 'হেয়ার ওয়াশ'), value: 'treatment' },
  ]

  const activeServices = services.filter((s) => s.isActive)
  const visibleServices =
    activeFilter === 'all'
      ? activeServices
      : activeServices.filter((s) => s.category === activeFilter)

  return (
    <section id="services" className="bg-[#F4EFE6] py-14 text-[#161513] sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#161513]/12 pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="font-grotesk text-xs font-semibold tracking-[0.2em] text-[#C45D3E] uppercase">
              {tr("02 / Men's Grooming Menu", '০২ / পুরুষদের গ্রুমিং মেনু')}
            </p>
            <h2 className="mt-3 font-clash text-4xl leading-[0.98] font-semibold text-[#161513] sm:text-5xl lg:text-6xl">
              {tr("MEN'S SERVICES.", 'আমাদের সার্ভিসসমূহ।')}
            </h2>
          </div>

          <div className="max-w-md space-y-3">
            <p className="text-sm leading-relaxed text-[#5B564F] sm:text-base">
              {tr(
                "Exclusively tailored for men's haircuts, skin fades, clean shaves, and beard craft. Reserve your Haircut or Shave slot online with zero online booking charge.",
                'শুধুমাত্র পুরুষদের চুল কাটা, স্কিন ফেড, পরিষ্কার শেভ এবং দাড়ি স্টাইলিংয়ের জন্য। অনলাইনে কোনো চার্জ ছাড়াই আপনার সিরিয়াল বুক করুন।'
              )}
            </p>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#161513]/12 bg-[#FAF7F2] px-3.5 py-1 font-grotesk text-[11px] font-medium text-[#5B564F]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7A8E76]" />
              {tr(
                "Men's studio only · Pay directly in shop after your service",
                'শুধুমাত্র পুরুষদের জন্য · সার্ভিস শেষে দোকানে সরাসরি পেমেন্ট'
              )}
            </p>
          </div>
        </div>

        <div className="mt-6 flex gap-2 overflow-x-auto pb-2 no-scrollbar sm:mt-8 sm:flex-wrap sm:overflow-visible">
          {filterOptions.map((option) => {
            const active = activeFilter === option.value
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setActiveFilter(option.value)}
                className={cn(
                  'shrink-0 rounded-full px-4 py-2 font-grotesk text-xs font-semibold tracking-[0.08em] uppercase transition-all cursor-pointer',
                  active
                    ? 'bg-[#141413] text-[#F4EFE6]'
                    : 'border border-[#161513]/15 bg-transparent text-[#5B564F] hover:border-[#161513]/45 hover:text-[#161513]'
                )}
              >
                {option.label}
              </button>
            )
          })}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {visibleServices.map((service, index) => {
            const bookingParam = service.isBookingOption
              ? `/book?service=${encodeURIComponent(service.id)}`
              : '/book'

            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25) }}
                className="group flex flex-col overflow-hidden rounded-[22px] border border-[#161513]/12 bg-[#FAF7F2] transition-all duration-300 hover:-translate-y-1 hover:border-[#C45D3E]/50 hover:shadow-[0_24px_48px_-24px_rgba(20,20,19,0.22)]"
              >
                <div className="relative overflow-hidden bg-[#E8DFD1]">
                  <img
                    src={service.imageUrl}
                    alt={service.name}
                    loading="lazy"
                    className="aspect-[4/4.1] w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141413]/45 via-transparent to-transparent" />

                  {service.tag && (
                    <span className="absolute top-3.5 left-3.5 rounded-full bg-[#141413]/80 px-3 py-1 font-grotesk text-[10px] font-semibold tracking-[0.14em] text-[#F4EFE6] uppercase backdrop-blur-md">
                      {service.tag}
                    </span>
                  )}

                  <span className="absolute right-3.5 bottom-3.5 inline-flex items-center gap-1 rounded-full bg-[#FAF7F2]/92 px-3 py-1 font-grotesk text-[11px] font-semibold text-[#161513] backdrop-blur-sm">
                    <Clock className="h-3 w-3 text-[#C45D3E]" />
                    {formatDuration(service.durationMinutes)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-clash text-xl leading-tight font-semibold text-[#161513]">
                        {localizeServiceName(service.name, lang)}
                      </h3>
                      {settings.showPublicPrices && service.priceBdt > 0 && (
                        <span className="shrink-0 font-grotesk text-lg font-bold text-[#C45D3E]">
                          {formatBdt(service.priceBdt)}
                        </span>
                      )}
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#5B564F]">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-[#161513]/10 pt-4">
                    <Link
                      to={bookingParam}
                      className="group/btn flex w-full items-center justify-between rounded-full border border-[#161513]/20 bg-transparent px-4 py-2.5 font-grotesk text-xs font-semibold tracking-[0.12em] text-[#161513] uppercase transition-all duration-300 hover:border-[#141413] hover:bg-[#141413] hover:text-[#FAF7F2]"
                    >
                      <span>{tr('Book Slot', 'সিরিয়াল বুক করুন')}</span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#161513]/8 transition-colors group-hover/btn:bg-[#D4FF3F] group-hover/btn:text-[#141413]">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
