import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  LayoutDashboard,
  QrCode,
  RotateCcw,
  Search,
  Sparkles,
  Store,
} from 'lucide-react'
import { studioRepository } from '@/services/studioRepository'
import { useInvalidateStudio } from '@/hooks/useStudioData'
import { useLanguage } from '@/i18n/LanguageContext'
import { cn } from '@/utils/cn'

export function DemoExperienceBar() {
  const { tr } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate()
  const invalidateStudio = useInvalidateStudio()
  const [minimized, setMinimized] = useState(false)
  const [resetDone, setResetDone] = useState(false)

  const handleEnterDemoAdmin = async () => {
    await studioRepository.loginDemoInstant()
    invalidateStudio()
    navigate('/admin')
  }

  const handleResetDemo = () => {
    studioRepository.resetDemoSandbox()
    invalidateStudio()
    setResetDone(true)
    setTimeout(() => setResetDone(false), 2000)
  }

  if (minimized) {
    return (
      <div className="fixed right-3 bottom-20 z-50 lg:bottom-4 print:hidden">
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="inline-flex items-center gap-2 rounded-full border border-[#D4FF3F]/50 bg-[#141413]/95 px-4 py-2 font-grotesk text-[11px] font-bold tracking-wider text-[#D4FF3F] uppercase shadow-2xl backdrop-blur-md cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {tr('Demo Tour', 'ডেমো ট্যুর')}
          <ChevronUp className="h-3.5 w-3.5" />
        </button>
      </div>
    )
  }

  return (
    <div className="relative z-[60] border-b border-[#D4FF3F]/30 bg-[#111110] px-3 py-2 text-[#F4EFE6] print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4FF3F] px-2.5 py-0.5 font-grotesk text-[10px] font-extrabold tracking-[0.14em] text-[#141413] uppercase">
            <Sparkles className="h-3 w-3" />
            {tr('Live Demo', 'লাইভ ডেমো')}
          </span>
          <a
            href="https://dokaan.vercel.app/"
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1 font-grotesk text-xs font-semibold text-[#FAF7F2] hover:text-[#D4FF3F] sm:inline-flex"
          >
            Dokaan ERP — Salon Module
            <ExternalLink className="h-3 w-3 text-[#93A88E]" />
          </a>
          <span className="hidden text-xs text-[#A8A29E] xl:inline">
            · Made by{' '}
            <a
              href="https://arbin.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#FAF7F2] underline decoration-[#C45D3E]"
            >
              Arbin Zaman
            </a>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Link
            to="/"
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-grotesk text-[10px] font-bold uppercase transition-colors',
              location.pathname === '/'
                ? 'bg-[#C45D3E] text-[#FAF7F2]'
                : 'border border-[#F4EFE6]/15 text-[#F4EFE6]/80 hover:border-[#F4EFE6]'
            )}
          >
            <Store className="h-3 w-3" />
            {tr('Site', 'সাইট')}
          </Link>

          <Link
            to="/book"
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-grotesk text-[10px] font-bold uppercase transition-colors',
              location.pathname === '/book' || location.pathname === '/qr'
                ? 'bg-[#C45D3E] text-[#FAF7F2]'
                : 'border border-[#F4EFE6]/15 text-[#F4EFE6]/80 hover:border-[#F4EFE6]'
            )}
          >
            <QrCode className="h-3 w-3" />
            {tr('QR Book', 'QR বুকিং')}
          </Link>

          <Link
            to="/track"
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-grotesk text-[10px] font-bold uppercase transition-colors',
              location.pathname === '/track'
                ? 'bg-[#C45D3E] text-[#FAF7F2]'
                : 'border border-[#F4EFE6]/15 text-[#F4EFE6]/80 hover:border-[#F4EFE6]'
            )}
          >
            <Search className="h-3 w-3" />
            {tr('Track', 'ট্র্যাক')}
          </Link>

          <button
            type="button"
            onClick={handleEnterDemoAdmin}
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-3 py-1 font-grotesk text-[10px] font-extrabold uppercase transition-colors cursor-pointer',
              location.pathname.startsWith('/admin')
                ? 'bg-[#D4FF3F] text-[#141413]'
                : 'border border-[#D4FF3F]/60 bg-[#D4FF3F]/15 text-[#D4FF3F] hover:bg-[#D4FF3F] hover:text-[#141413]'
            )}
          >
            <LayoutDashboard className="h-3 w-3" />
            {tr('1-Click ERP Admin', '১-ক্লিক ERP অ্যাডমিন')}
          </button>

          <button
            type="button"
            onClick={handleResetDemo}
            title="Reset demo sample data"
            className="inline-flex items-center gap-1 rounded-full border border-[#F4EFE6]/15 px-2.5 py-1 font-grotesk text-[10px] font-semibold text-[#A8A29E] uppercase hover:border-[#D4FF3F] hover:text-[#D4FF3F] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">{resetDone ? tr('Reset!', 'রিসেট!') : tr('Reset', 'রিসেট')}</span>
          </button>

          <button
            type="button"
            onClick={() => setMinimized(true)}
            aria-label="Minimize demo bar"
            className="flex h-6 w-6 items-center justify-center rounded-full border border-[#F4EFE6]/15 text-[#A8A29E] hover:text-[#FAF7F2] cursor-pointer"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
