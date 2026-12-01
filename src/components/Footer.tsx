import { Link } from 'react-router-dom'
import { ArrowUpRight, Facebook, Lock, MapPin, MessageCircle, QrCode } from 'lucide-react'
import type { BusinessSettings, ServiceItem } from '@/types'

interface FooterProps {
  settings: BusinessSettings
  services: ServiceItem[]
}

export function Footer({ settings, services }: FooterProps) {
  const whatsappClean = settings.whatsapp.replace(/[^\d]/g, '')

  return (
    <footer className="border-t border-[#F4EFE6]/10 bg-[#0E0E0D] text-[#F4EFE6]">
      <div className="mx-auto max-w-7xl px-5 pt-16 pb-10 sm:px-8 lg:pt-24">
        {/* Oversized Editorial Wordmark */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#F4EFE6]/12 pb-12 lg:flex-row lg:items-end">
          <div>
            <p className="font-grotesk text-xs font-semibold tracking-[0.24em] text-[#C45D3E] uppercase">
              Men&apos;s Barber Studio · Nabagram, Rupganj
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#F4EFE6] sm:text-6xl lg:text-7xl">
              TOPON HAIR DRESSER
            </p>
          </div>

          <Link
            to="/book"
            className="inline-flex w-fit items-center gap-2.5 rounded-full bg-[#C45D3E] px-6 py-3.5 font-grotesk text-xs font-bold tracking-[0.16em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#D4FF3F] hover:text-[#141413]"
          >
            Reserve Your Serial
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* 4-Column Footer Navigation */}
        <div className="grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {/* Quick Links */}
          <div>
            <h3 className="font-grotesk text-xs font-bold tracking-[0.18em] text-[#93A88E] uppercase">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A8A29E]">
              {[
                { label: 'Home', href: '/#home' },
                { label: 'Services', href: '/#services' },
                { label: 'Our Barbers', href: '/#team' },
                { label: 'Gallery', href: '/#gallery' },
                { label: 'About Shop', href: '/#about' },
                { label: 'Location & Map', href: '/#contact' },
              ].map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="transition-colors hover:text-[#F4EFE6]">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Men's Services */}
          <div>
            <h3 className="font-grotesk text-xs font-bold tracking-[0.18em] text-[#93A88E] uppercase">
              Men&apos;s Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A8A29E]">
              {services
                .filter((s) => s.isActive)
                .slice(0, 6)
                .map((service) => (
                  <li key={service.id}>
                    <a href="/#services" className="transition-colors hover:text-[#F4EFE6]">
                      {service.name}
                    </a>
                  </li>
                ))}
            </ul>
          </div>

          {/* Hours & Real Contact */}
          <div>
            <h3 className="font-grotesk text-xs font-bold tracking-[0.18em] text-[#93A88E] uppercase">
              Hours &amp; Contact
            </h3>
            <div className="mt-4 space-y-2.5 text-sm text-[#A8A29E]">
              <p className="text-[#F4EFE6]">{settings.openingHoursSummary}</p>
              <p className="text-[#DA7859]">{settings.weeklyOffSummary}</p>
              <p className="pt-1">
                <a href={`tel:${settings.phone}`} className="hover:text-[#F4EFE6]">
                  Phone / WhatsApp: {settings.phoneDisplay}
                </a>
              </p>
              <p>{settings.addressLine}</p>
            </div>
          </div>

          {/* Booking, Social & Admin Portal */}
          <div>
            <h3 className="font-grotesk text-xs font-bold tracking-[0.18em] text-[#93A88E] uppercase">
              Booking &amp; Admin
            </h3>
            <div className="mt-4 space-y-2.5">
              <Link
                to="/book"
                className="flex w-full items-center justify-between rounded-xl border border-[#F4EFE6]/12 bg-[#1A1917] px-4 py-2.5 font-grotesk text-xs font-semibold tracking-[0.1em] text-[#F4EFE6] uppercase transition-colors hover:border-[#D4FF3F]"
              >
                <span className="inline-flex items-center gap-2">
                  <QrCode className="h-3.5 w-3.5 text-[#D4FF3F]" />
                  QR Slot Booking
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#D4FF3F]" />
              </Link>

              <Link
                to="/track"
                className="flex w-full items-center justify-between rounded-xl border border-[#F4EFE6]/12 bg-[#1A1917] px-4 py-2.5 font-grotesk text-xs font-semibold tracking-[0.1em] text-[#F4EFE6] uppercase transition-colors hover:border-[#C45D3E]"
              >
                <span>Track Booking Serial</span>
                <ArrowUpRight className="h-4 w-4 text-[#C45D3E]" />
              </Link>

              <Link
                to="/admin/login"
                className="flex w-full items-center justify-between rounded-xl border border-[#C45D3E]/35 bg-[#C45D3E]/10 px-4 py-2.5 font-grotesk text-xs font-semibold tracking-[0.1em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#C45D3E]"
              >
                <span className="inline-flex items-center gap-2">
                  <Lock className="h-3.5 w-3.5" />
                  Admin Dashboard Login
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

        {/* Bottom Copyright */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#F4EFE6]/10 pt-8 text-xs text-[#A8A29E] sm:flex-row">
          <p>© {new Date().getFullYear()} Topon Hair Dresser. Men&apos;s Barber Studio.</p>
          <p className="font-grotesk tracking-[0.12em] uppercase text-[#A8A29E]/75">
            Topon Roy &amp; Diponkar Roy · Nabagram, Rupganj
          </p>
        </div>
      </div>
    </footer>
  )
}
