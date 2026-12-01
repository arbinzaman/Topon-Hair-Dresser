import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, Clock, QrCode, Scissors } from 'lucide-react'
import { useLanguage } from '@/i18n/LanguageContext'
import type { BusinessSettings } from '@/types'

interface HeroSectionProps {
  settings: BusinessSettings
}

export function HeroSection({ settings }: HeroSectionProps) {
  const { tr, lang } = useLanguage()

  const marqueeItems =
    lang === 'bn'
      ? [
          'তপন হেয়ার ড্রেসার',
          'পুরুষদের আধুনিক সেলুন',
          'চুল কাটা ও শেভ সিরিয়াল',
          'সকাল ৮:০০ টা থেকে খোলা',
          'রবিবার সাপ্তাহিক বন্ধ',
          'কোনো অনলাইন চার্জ নেই',
          'তপন রায় ও দীপঙ্কর রায়',
        ]
      : [
          'TOPON HAIR DRESSER',
          "MEN'S BARBER STUDIO",
          'HAIRCUT & SHAVE SLOTS',
          'OPENS 8:00 AM ALL DAY',
          'SUNDAY WEEKLY OFF',
          'ZERO-WAIT SERIAL BOOKING',
          'TOPON ROY & DIPONKAR ROY',
        ]

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#141413] pt-24 sm:pt-28 editorial-grain"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_75%_20%,rgba(196,93,62,0.14),transparent_58%)]"
      />

      <div className="mx-auto max-w-7xl px-4 pt-3 pb-12 sm:px-8 sm:pt-6 sm:pb-16 lg:pt-10 lg:pb-24">
        <div className="grid grid-cols-1 items-center gap-9 lg:grid-cols-12 lg:gap-10">
          {/* LEFT SIDE */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#F4EFE6]/14 bg-[#1C1B19]/90 px-3.5 py-1.5">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D4FF3F] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#D4FF3F]" />
              </span>
              <span className="truncate font-grotesk text-[10px] sm:text-[11px] font-medium tracking-[0.12em] text-[#F4EFE6]/85 uppercase">
                {tr(
                  "Men's Studio · 8:00 AM Open · Sun Closed",
                  'পুরুষদের সেলুন · সকাল ৮টা খোলা · রবিবার বন্ধ'
                )}
              </span>
            </div>

            <h1 className="mt-5 sm:mt-7 font-clash text-[2.45rem] leading-[0.98] font-semibold tracking-[-0.03em] text-[#F4EFE6] sm:text-[4.4rem] xl:text-[5.3rem]">
              {tr('YOUR STYLE.', 'আপনার স্টাইল।')}
              <br />
              <span className="text-[#C45D3E]">{tr('YOUR', 'আপনার')}</span>{' '}
              <span className="relative inline-block text-[#FAF7F2]">
                {tr('STATEMENT.', 'পরিচয়।')}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1.5 left-0 h-[3px] w-full rounded-full bg-[#7A8E76]/70"
                />
              </span>
            </h1>

            <p className="mt-8 max-w-xl text-base leading-relaxed text-[#F4EFE6]/75 sm:text-lg">
              {tr(
                "Dedicated exclusively to men's barbering at Sim Fabrics Gate, Thakurbarir Tek, Murapara, Rupgonj. Book your Haircut or Shave serial online with Topon Roy or Diponkar Roy — no service booking fee, no long queues, just sharp cuts from 8:00 AM all day.",
                'সিম ফেব্রিক্স গেট, ঠাকুরবাড়ির টেক, মুড়াপাড়া, রূপগঞ্জে শুধুমাত্র পুরুষদের জন্য আধুনিক হেয়ার ড্রেসার। তপন রায় অথবা দীপঙ্কর রায়ের সাথে অনলাইনে ফ্রি চুল কাটা বা শেভের সিরিয়াল বুক করুন — কোনো অতিরিক্ত চার্জ বা লম্বা লাইন ছাড়াই সকাল ৮:০০ টা থেকে সারাদিন।'
              )}
            </p>

            <div className="mt-7 sm:mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Link
                to="/book"
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-full bg-[#C45D3E] px-7 py-4 font-grotesk text-xs font-bold tracking-[0.14em] text-[#FAF7F2] uppercase transition-all duration-300 hover:bg-[#D4FF3F] hover:text-[#141413]"
              >
                <span>{tr('Book Your Slot', 'আপনার সিরিয়াল বুক করুন')}</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#141413]/20 transition-colors group-hover:bg-[#141413] group-hover:text-[#D4FF3F]">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>

              <a
                href="#services"
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-full border border-[#F4EFE6]/25 px-7 py-4 font-grotesk text-xs font-semibold tracking-[0.14em] text-[#F4EFE6] uppercase transition-all duration-300 hover:border-[#F4EFE6] hover:bg-[#F4EFE6] hover:text-[#141413]"
              >
                <span>{tr('Explore Services', 'সার্ভিসগুলো দেখুন')}</span>
                <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
              </a>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-5 border-t border-[#F4EFE6]/12 pt-8 sm:grid-cols-3">
              <div className="flex items-start gap-3">
                <Scissors className="mt-0.5 h-4 w-4 shrink-0 text-[#C45D3E]" />
                <div>
                  <p className="font-grotesk text-xs font-semibold tracking-[0.1em] text-[#F4EFE6] uppercase">
                    {tr("Men's Craft Only", 'শুধুমাত্র পুরুষদের জন্য')}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#A8A29E]">
                    {tr(
                      'Precision haircuts, clean skin fades & smooth straight-razor shaves.',
                      'আধুনিক চুল কাটা, নিখুঁত স্কিন ফেড ও আরামদায়ক শেভ।'
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#93A88E]" />
                <div>
                  <p className="font-grotesk text-xs font-semibold tracking-[0.1em] text-[#F4EFE6] uppercase">
                    {tr('8:00 AM All-Day Slots', 'সকাল ৮টা থেকে সারাদিন')}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#A8A29E]">
                    {tr(
                      'Open Sat & Mon–Fri from 8:00 AM. Sunday closed weekly off.',
                      'শনি ও সোম–শুক্র সকাল ৮:০০ টা থেকে খোলা। প্রতি রবিবার বন্ধ।'
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <QrCode className="mt-0.5 h-4 w-4 shrink-0 text-[#D4FF3F]" />
                <div>
                  <p className="font-grotesk text-xs font-semibold tracking-[0.1em] text-[#F4EFE6] uppercase">
                    {tr('QR Instant Serial', 'কিউআর ফ্রি সিরিয়াল')}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#A8A29E]">
                    {tr(
                      'Scan in-shop QR or visit /book with zero booking fees.',
                      'দোকানের QR স্ক্যান করে কোনো চার্জ ছাড়াই সিরিয়াল নিন।'
                    )}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* RIGHT SIDE */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="relative lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute -top-4 -right-4 h-36 w-36 rounded-tr-[56px] border-t-2 border-r-2 border-[#7A8E76]/45"
              />

              <div className="relative overflow-hidden rounded-tl-[88px] rounded-tr-[20px] rounded-br-[20px] rounded-bl-[20px] border border-[#F4EFE6]/12 bg-[#1C1B19] shadow-2xl">
                <img
                  src={settings.heroMainUrl || '/images/hero-main.jpg'}
                  alt="Men's textured crop and crisp skin fade at Topon Hair Dresser barber studio"
                  className="aspect-[3/4] w-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141413]/75 via-transparent to-transparent" />

                <div className="absolute top-5 right-5 rounded-full border border-[#F4EFE6]/20 bg-[#141413]/75 px-3.5 py-1.5 backdrop-blur-md">
                  <span className="font-grotesk text-[10px] font-semibold tracking-[0.16em] text-[#F4EFE6] uppercase">
                    {tr("Men's Barber Studio", 'পুরুষদের সেলুন')}
                  </span>
                </div>

                <div className="absolute right-5 bottom-5 left-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-grotesk text-[10px] tracking-[0.2em] text-[#D4FF3F] uppercase">
                      {tr("Signature Men's Cut", 'সিগনেচার হেয়ারকাট')}
                    </p>
                    <p className="mt-0.5 font-clash text-lg font-medium text-[#FAF7F2]">
                      {tr('Textured Crop & Crisp Fade', 'আধুনিক ক্রপ ও নিখুঁত ফেড')}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#F4EFE6]/15 px-3 py-1 font-grotesk text-[11px] font-medium text-[#FAF7F2] backdrop-blur-md">
                    {tr('Sat – Fri', 'শনি – শুক্র')}
                  </span>
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.35 }}
                className="hidden sm:block absolute -bottom-8 -left-10 w-48 overflow-hidden rounded-2xl border-2 border-[#141413] bg-[#F4EFE6] p-1.5 shadow-2xl"
              >
                <div className="overflow-hidden rounded-xl">
                  <img
                    src={settings.heroCraftUrl || '/images/hero-craft.jpg'}
                    alt="Precision men's shear work at Topon Hair Dresser"
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="flex items-center justify-between px-2 pt-2 pb-1">
                  <span className="font-grotesk text-[10px] font-bold tracking-[0.12em] text-[#161513] uppercase">
                    {tr('8 AM Start', 'সকাল ৮টা')}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#141413] px-2 py-0.5 font-grotesk text-[9px] font-semibold text-[#D4FF3F]">
                    ● {tr('SERIAL', 'সিরিয়াল')}
                  </span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Editorial Animated Marquee */}
      <div className="overflow-hidden border-y border-[#F4EFE6]/12 bg-[#1A1917] py-4">
        <div className="animate-marquee flex items-center gap-10">
          {[...marqueeItems, ...marqueeItems].map((item, idx) => (
            <div key={`${item}-${idx}`} className="flex items-center gap-10 whitespace-nowrap">
              <span className="font-display text-sm font-bold tracking-[0.16em] text-[#F4EFE6]/85 uppercase sm:text-base">
                {item}
              </span>
              <span className="text-[#C45D3E]" aria-hidden="true">
                ✦
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
