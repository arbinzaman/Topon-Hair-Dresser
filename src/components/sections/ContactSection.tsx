import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Camera,
  Car,
  Clock,
  ExternalLink,
  Facebook,
  MapPin,
  MessageCircle,
  Phone,
  ShieldAlert,
} from 'lucide-react'
import type { BusinessSettings } from '@/types'
import { useLanguage } from '@/i18n/LanguageContext'

interface ContactSectionProps {
  settings: BusinessSettings
}

export function ContactSection({ settings }: ContactSectionProps) {
  const { tr } = useLanguage()
  const whatsappClean = settings.whatsapp.replace(/[^\d]/g, '')
  const whatsappLink = `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
    'Hello Topon Hair Dresser, I would like to ask about a haircut/shave slot.'
  )}`

  return (
    <section id="contact" className="bg-[#F4EFE6] py-20 text-[#161513] sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#161513]/12 pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="font-grotesk text-xs font-semibold tracking-[0.2em] text-[#C45D3E] uppercase">
              {tr('07 / Location & Contact', '০৭ / ঠিকানা ও যোগাযোগ')}
            </p>
            <h2 className="mt-3 font-clash text-4xl leading-[0.98] font-semibold text-[#161513] sm:text-5xl lg:text-6xl">
              {tr('VISIT THE SHOP.', 'দোকানে আসুন।')}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <a
              href={settings.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#141413] px-4 py-2.5 font-grotesk text-xs font-semibold tracking-[0.1em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#C45D3E]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#D4FF3F]" />
              {tr('Open Google Maps', 'গুগল ম্যাপে দেখুন')}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={settings.shopPhotoMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#161513]/20 bg-[#FAF7F2] px-4 py-2.5 font-grotesk text-xs font-semibold tracking-[0.1em] text-[#161513] uppercase transition-colors hover:border-[#161513]"
            >
              <Camera className="h-3.5 w-3.5 text-[#C45D3E]" />
              {tr('Shop Street View Photo', 'দোকানের আসল ছবি')}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <div className="rounded-[22px] border border-[#161513]/12 bg-[#FAF7F2] p-6 sm:p-7">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <div className="flex items-center gap-2 font-grotesk text-xs font-bold tracking-[0.14em] text-[#C45D3E] uppercase">
                    <MapPin className="h-4 w-4" />
                    {tr('Shop Address', 'দোকানের ঠিকানা')}
                  </div>
                  <p className="mt-3 font-clash text-lg font-semibold text-[#161513]">
                    {tr(
                      settings.addressLine,
                      'সিম ফেব্রিক্স গেট, ঠাকুরবাড়ির টেক, মুড়াপাড়া, রূপগঞ্জ, নারায়ণগঞ্জ-১৪৬৪'
                    )}
                  </p>
                  <p className="mt-1 text-sm text-[#5B564F]">
                    {tr(settings.areaCity, 'মুড়াপাড়া, রূপগঞ্জ, নারায়ণগঞ্জ-১৪৬৪, বাংলাদেশ')}
                  </p>
                  <a
                    href={settings.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2.5 inline-flex items-center gap-1 font-grotesk text-xs font-semibold text-[#C45D3E] hover:underline"
                  >
                    {tr('Get Directions', 'দিকনির্দেশনা দেখুন')}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div>
                  <div className="flex items-center gap-2 font-grotesk text-xs font-bold tracking-[0.14em] text-[#4C5D49] uppercase">
                    <Clock className="h-4 w-4" />
                    {tr('Opening Hours', 'খোলার সময়সূচি')}
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#161513]">
                    {tr(
                      settings.openingHoursSummary,
                      'শনি, সোম – শুক্র: সকাল ৮:০০ টা থেকে সারাদিন খোলা'
                    )}
                  </p>
                  <p className="mt-1.5 inline-flex items-center rounded-full bg-[#C45D3E]/12 px-2.5 py-0.5 font-grotesk text-xs font-semibold text-[#A3472C]">
                    {tr(settings.weeklyOffSummary, 'রবিবার: সাপ্তাহিক বন্ধ')}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <a
                href={`tel:${settings.phone}`}
                className="group rounded-[22px] border border-[#161513]/12 bg-[#FAF7F2] p-6 transition-all hover:border-[#C45D3E]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-grotesk text-xs font-bold tracking-[0.14em] text-[#5B564F] uppercase">
                    {tr('Call Shop', 'সরাসরি কল করুন')}
                  </span>
                  <Phone className="h-4 w-4 text-[#C45D3E]" />
                </div>
                <p className="mt-3 font-grotesk text-base font-bold text-[#161513] group-hover:text-[#C45D3E]">
                  {settings.phoneDisplay}
                </p>
                <p className="mt-1 text-xs text-[#5B564F]">
                  {tr('Tap to call Topon Hair Dresser.', 'তপন হেয়ার ড্রেসারে কল করতে ট্যাপ করুন।')}
                </p>
              </a>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="group rounded-[22px] border border-[#7A8E76]/40 bg-[#DCE3D8]/55 p-6 transition-all hover:border-[#4C5D49]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-grotesk text-xs font-bold tracking-[0.14em] text-[#4C5D49] uppercase">
                    {tr('WhatsApp', 'হোয়াটসঅ্যাপ')}
                  </span>
                  <MessageCircle className="h-4 w-4 text-[#4C5D49]" />
                </div>
                <p className="mt-3 font-grotesk text-base font-bold text-[#161513]">
                  {settings.whatsappDisplay}
                </p>
                <p className="mt-1 text-xs text-[#4C5D49]">
                  {tr('Chat directly on WhatsApp →', 'হোয়াটসঅ্যাপে মেসেজ করুন →')}
                </p>
              </a>
            </div>

            <a
              href={settings.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-[20px] border border-[#161513]/12 bg-[#FAF7F2] px-6 py-4 transition-colors hover:border-[#C45D3E]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#141413] text-[#FAF7F2]">
                  <Facebook className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-grotesk text-xs font-bold tracking-[0.12em] text-[#5B564F] uppercase">
                    {tr('Official Facebook Profile', 'অফিশিয়াল ফেসবুক আইডি')}
                  </p>
                  <p className="font-grotesk text-sm font-semibold text-[#161513]">
                    {settings.facebookUrl}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#C45D3E]" />
            </a>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-[22px] border border-[#161513]/12 bg-[#FAF7F2] p-6">
                <div className="flex items-center gap-2 font-grotesk text-xs font-bold tracking-[0.12em] text-[#161513] uppercase">
                  <Car className="h-4 w-4 text-[#7A8E76]" />
                  {tr('Parking Info', 'পার্কিং সুবিধা')}
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#5B564F]">
                  {tr(
                    settings.parkingInstructions,
                    'সিম ফেব্রিক্স গেট, ঠাকুরবাড়ির টেক, মুড়াপাড়ায় দোকানের সামনেই মোটরসাইকেল ও গাড়ি পার্কিংয়ের সহজ ব্যবস্থা রয়েছে।'
                  )}
                </p>
              </div>

              <div className="rounded-[22px] border border-[#161513]/12 bg-[#FAF7F2] p-6">
                <div className="flex items-center gap-2 font-grotesk text-xs font-bold tracking-[0.12em] text-[#161513] uppercase">
                  <ShieldAlert className="h-4 w-4 text-[#C45D3E]" />
                  {tr('Cancellation Policy', 'বাতিল করার নিয়ম')}
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#5B564F]">
                  {tr(
                    settings.cancellationPolicy,
                    'আপনার নির্ধারিত সময়ের ২ ঘণ্টা আগে পর্যন্ত ট্র্যাক পেজ থেকে সহজেই বুকিং বাতিল বা পরিবর্তন করতে পারবেন।'
                  )}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5 lg:col-span-6">
            <div className="flex min-h-[340px] flex-1 flex-col overflow-hidden rounded-[24px] border border-[#161513]/15 bg-[#E8DFD1]">
              <div className="flex items-center justify-between border-b border-[#161513]/12 bg-[#FAF7F2] px-5 py-3">
                <span className="font-grotesk text-[11px] font-semibold tracking-[0.12em] text-[#5B564F] uppercase">
                  {tr('Sim Fabrics Gate, Murapara · Shop Pin', 'সিম ফেব্রিক্স গেট, মুড়াপাড়া · ম্যাপ')}
                </span>
                <span className="rounded-full bg-[#141413] px-2.5 py-0.5 font-grotesk text-[10px] font-semibold text-[#D4FF3F]">
                  23.7885° N, 90.5362° E
                </span>
              </div>
              <iframe
                title="Topon Hair Dresser Google Map Location"
                src={settings.googleMapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full min-h-[300px] w-full flex-1"
              />
            </div>

            <div className="flex flex-col items-start justify-between gap-4 rounded-[22px] bg-[#141413] p-6 text-[#F4EFE6] sm:flex-row sm:items-center">
              <div>
                <p className="font-grotesk text-[11px] font-semibold tracking-[0.16em] text-[#D4FF3F] uppercase">
                  {tr('Skip The Queue · Free Online Serial', 'লাইন ছাড়াই ফ্রি অনলাইন সিরিয়াল')}
                </p>
                <p className="mt-1 font-clash text-xl font-semibold">
                  {tr(
                    'Book Haircut or Shave from 8:00 AM all day.',
                    'সকাল ৮:০০ টা থেকে চুল কাটা বা শেভের সিরিয়াল নিন।'
                  )}
                </p>
              </div>
              <Link
                to="/book"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#C45D3E] px-5 py-3 font-grotesk text-xs font-bold tracking-[0.12em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#D4FF3F] hover:text-[#141413]"
              >
                {tr('Book Slot', 'বুক করুন')}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
