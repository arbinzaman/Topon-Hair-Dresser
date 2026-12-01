import { Link } from 'react-router-dom'
import { CalendarPlus, MessageCircle, Phone, Search } from 'lucide-react'
import { useLanguage } from '@/i18n/LanguageContext'
import type { BusinessSettings } from '@/types'

interface MobileQuickBarProps {
  settings: BusinessSettings
}

export function MobileQuickBar({ settings }: MobileQuickBarProps) {
  const { tr } = useLanguage()
  const waDigits = settings.whatsapp.replace(/[^\d]/g, '')

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#F4EFE6]/14 bg-[#0E0E0D]/95 px-3 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] backdrop-blur-lg lg:hidden">
      <div className="mx-auto flex max-w-md items-center gap-2">
        <a
          href={`tel:${settings.phone}`}
          aria-label="Call Topon Hair Dresser"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F4EFE6]/18 bg-[#1A1917] text-[#F4EFE6] active:scale-95"
        >
          <Phone className="h-4 w-4 text-[#C45D3E]" />
        </a>

        <a
          href={`https://wa.me/${waDigits}`}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp Topon Hair Dresser"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#7A8E76]/40 bg-[#7A8E76]/18 text-[#93A88E] active:scale-95"
        >
          <MessageCircle className="h-4 w-4" />
        </a>

        <Link
          to="/track"
          aria-label="Track Booking Serial"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F4EFE6]/18 bg-[#1A1917] text-[#F4EFE6] active:scale-95"
        >
          <Search className="h-4 w-4 text-[#D4FF3F]" />
        </Link>

        <Link
          to="/book"
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#C45D3E] px-4 font-grotesk text-xs font-bold tracking-[0.12em] text-[#FAF7F2] uppercase shadow-lg active:scale-[0.98]"
        >
          <CalendarPlus className="h-4 w-4" />
          <span>{tr('Book Free Serial', 'ফ্রি সিরিয়াল বুক করুন')}</span>
        </Link>
      </div>
    </div>
  )
}
