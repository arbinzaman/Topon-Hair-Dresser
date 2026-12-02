import { Link } from 'react-router-dom'
import { ArrowUpRight, Facebook, Lock, MapPin, MessageCircle, QrCode } from 'lucide-react'
import type { BusinessSettings, ServiceItem } from '@/types'
import { localizeServiceName, useLanguage } from '@/i18n/LanguageContext'

interface FooterProps {
  settings: BusinessSettings
  services: ServiceItem[]
}

export function Footer({ settings, services }: FooterProps) {
  const { tr, lang } = useLanguage()
  const whatsappClean = settings.whatsapp.replace(/[^\d]/g, '')

  return (
    <footer className="border-t border-[#F4EFE6]/10 bg-[#0E0E0D] text-[#F4EFE6]">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-28 sm:px-8 lg:pt-24 lg:pb-10">
        <div className="flex flex-col justify-between gap-6 border-b border-[#F4EFE6]/12 pb-12 lg:flex-row lg:items-end">
          <div>
            <p className="font-grotesk text-xs font-semibold tracking-[0.22em] text-[#C45D3E] uppercase">
              {tr(
                "Men's Barber Studio · Murapara, Rupgonj",
                'পুরুষদের সেলুন · মুড়াপাড়া, রূপগঞ্জ'
              )}
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#F4EFE6] sm:text-6xl lg:text-7xl">
              {tr('TOPON HAIR DRESSER', 'তপন হেয়ার ড্রেসার')}
            </p>
          </div>

          <Link
            to="/book"
            className="inline-flex w-fit items-center gap-2.5 rounded-full bg-[#C45D3E] px-6 py-3.5 font-grotesk text-xs font-bold tracking-[0.14em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#D4FF3F] hover:text-[#141413]"
          >
            {tr('Reserve Your Serial', 'আপনার সিরিয়াল বুক করুন')}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="font-grotesk text-xs font-bold tracking-[0.16em] text-[#93A88E] uppercase">
              {tr('Quick Links', 'দ্রুত লিংক')}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A8A29E]">
              {[
                { label: tr('Home', 'হোম'), href: '/#home' },
                { label: tr('Services', 'সার্ভিস'), href: '/#services' },
                { label: tr('Our Barbers', 'আমাদের টিম'), href: '/#team' },
                { label: tr('Gallery', 'গ্যালারি'), href: '/#gallery' },
                { label: tr('About Shop', 'আমাদের সম্পর্কে'), href: '/#about' },
                { label: tr('Location & Map', 'ঠিকানা ও ম্যাপ'), href: '/#contact' },
              ].map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="transition-colors hover:text-[#F4EFE6]">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-grotesk text-xs font-bold tracking-[0.16em] text-[#93A88E] uppercase">
              {tr("Men's Services", 'সার্ভিসসমূহ')}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A8A29E]">
              {services
                .filter((s) => s.isActive)
                .slice(0, 6)
                .map((service) => (
                  <li key={service.id}>
                    <a href="/#services" className="transition-colors hover:text-[#F4EFE6]">
                      {localizeServiceName(service.name, lang)}
                    </a>
                  </li>
                ))}
            </ul>
          </div>

          <div>
            <h3 className="font-grotesk text-xs font-bold tracking-[0.16em] text-[#93A88E] uppercase">
              {tr('Hours & Contact', 'সময় ও যোগাযোগ')}
            </h3>
            <div className="mt-4 space-y-2.5 text-sm text-[#A8A29E]">
              <p className="text-[#F4EFE6]">
                {tr(settings.openingHoursSummary, 'শনি, সোম–শুক্র: সকাল ৮:০০ টা থেকে সারাদিন')}
              </p>
              <p className="text-[#DA7859]">
                {tr(settings.weeklyOffSummary, 'রবিবার: সাপ্তাহিক বন্ধ')}
              </p>
              <p className="pt-1">
                <a href={`tel:${settings.phone}`} className="hover:text-[#F4EFE6]">
                  {tr('Phone / WhatsApp:', 'ফোন / হোয়াটসঅ্যাপ:')} {settings.phoneDisplay}
                </a>
              </p>
              <p>
                {tr(
                  settings.addressLine,
                  'সিম ফেব্রিক্স গেট, ঠাকুরবাড়ির টেক, মুড়াপাড়া, রূপগঞ্জ, নারায়ণগঞ্জ-১৪৬৪'
                )}
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-grotesk text-xs font-bold tracking-[0.16em] text-[#93A88E] uppercase">
              {tr('Booking & Admin', 'বুকিং ও অ্যাডমিন')}
            </h3>
            <div className="mt-4 space-y-2.5">
              <Link
                to="/book"
                className="flex w-full items-center justify-between rounded-xl border border-[#F4EFE6]/12 bg-[#1A1917] px-4 py-2.5 font-grotesk text-xs font-semibold tracking-[0.08em] text-[#F4EFE6] uppercase transition-colors hover:border-[#D4FF3F]"
              >
                <span className="inline-flex items-center gap-2">
                  <QrCode className="h-3.5 w-3.5 text-[#D4FF3F]" />
                  {tr('QR Slot Booking', 'কিউআর সিরিয়াল বুকিং')}
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#D4FF3F]" />
              </Link>

              <Link
                to="/track"
                className="flex w-full items-center justify-between rounded-xl border border-[#F4EFE6]/12 bg-[#1A1917] px-4 py-2.5 font-grotesk text-xs font-semibold tracking-[0.08em] text-[#F4EFE6] uppercase transition-colors hover:border-[#C45D3E]"
              >
                <span>{tr('Track Booking Serial', 'সিরিয়াল ট্র্যাক করুন')}</span>
                <ArrowUpRight className="h-4 w-4 text-[#C45D3E]" />
              </Link>

              <Link
                to="/admin/login"
                className="flex w-full items-center justify-between rounded-xl border border-[#C45D3E]/35 bg-[#C45D3E]/10 px-4 py-2.5 font-grotesk text-xs font-semibold tracking-[0.08em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#C45D3E]"
              >
                <span className="inline-flex items-center gap-2">
                  <Lock className="h-3.5 w-3.5" />
                  {tr('Admin Dashboard Login', 'অ্যাডমিন ড্যাশবোর্ড লগইন')}
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>

              <div className="flex items-center gap-4 pt-2 text-sm text-[#A8A29E]">
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F4EFE6]"
                >
                  <Facebook className="h-4 w-4 text-[#C45D3E]" />
                  Facebook
                </a>
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F4EFE6]"
                >
                  <MessageCircle className="h-4 w-4 text-[#93A88E]" />
                  WhatsApp
                </a>
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F4EFE6]"
                >
                  <MapPin className="h-4 w-4 text-[#D4FF3F]" />
                  Map
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#F4EFE6]/10 pt-8 text-xs text-[#A8A29E] sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:justify-start">
            <span>
              © {new Date().getFullYear()}{' '}
              {tr('Topon Hair Dresser.', 'তপন হেয়ার ড্রেসার।')}
            </span>
            <span className="text-[#F4EFE6]/25">·</span>
            <span>
              {tr('Powered by', 'পাওয়ার্ড বাই')}{' '}
              <a
                href="https://dokaan.vercel.app/"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#D4FF3F] hover:underline"
              >
                Dokaan ERP — Salon Module
              </a>
            </span>
          </div>
          <p className="font-grotesk text-xs text-[#A8A29E]">
            {tr('Made by', 'নির্মাতা:')}{' '}
            <a
              href="https://arbin.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#FAF7F2] underline decoration-[#C45D3E] underline-offset-4 transition-colors hover:text-[#D4FF3F]"
            >
              Arbin Zaman
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
