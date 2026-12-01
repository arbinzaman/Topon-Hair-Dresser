import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Lock, Menu, QrCode, Search, X } from 'lucide-react'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/i18n/LanguageContext'
import { cn } from '@/utils/cn'

export function Navbar() {
  const { tr } = useLanguage()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const navLinks = [
    { label: tr('Home', 'হোম'), href: '/#home' },
    { label: tr('Services', 'সার্ভিস'), href: '/#services' },
    { label: tr('Our Team', 'আমাদের টিম'), href: '/#team' },
    { label: tr('Gallery', 'গ্যালারি'), href: '/#gallery' },
    { label: tr('About', 'আমাদের সম্পর্কে'), href: '/#about' },
    { label: tr('Contact', 'যোগাযোগ'), href: '/#contact' },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-300',
          scrolled
            ? 'bg-[#141413]/92 backdrop-blur-md border-b border-[#F4EFE6]/10 py-3.5'
            : 'bg-[#141413]/60 backdrop-blur-sm border-b border-[#F4EFE6]/5 py-5'
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-8">
          {/* Brand Wordmark */}
          <Link
            to="/"
            className="group flex items-center gap-2.5 sm:gap-3 focus:outline-none"
            aria-label="Topon Hair Dresser Home"
          >
            <div className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-[#F4EFE6]/15 bg-[#1C1B19] transition-colors group-hover:border-[#C45D3E]">
              <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-[#F4EFE6]">
                T
              </span>
              <span className="absolute -right-1 -bottom-1 h-2.5 w-2.5 rounded-full bg-[#C45D3E] ring-2 ring-[#141413] transition-colors group-hover:bg-[#D4FF3F]" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-sm font-bold tracking-[0.12em] text-[#F4EFE6] sm:text-base">
                {tr('TOPON', 'তপন')}
              </span>
              <span className="mt-1 font-grotesk text-[9px] sm:text-[10px] font-medium tracking-[0.22em] text-[#A8A29E] uppercase">
                {tr("MEN'S HAIR DRESSER", 'হেয়ার ড্রেসার')}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-5 xl:flex" aria-label="Main navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative font-grotesk text-xs font-medium tracking-[0.1em] text-[#F4EFE6]/75 uppercase transition-colors hover:text-[#F4EFE6] after:absolute after:-bottom-1 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#C45D3E] after:transition-all hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-2 lg:flex">
            <LanguageToggle compact />
            <Link
              to="/track"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F4EFE6]/15 px-3 py-2 font-grotesk text-[11px] font-medium tracking-[0.08em] text-[#F4EFE6]/80 uppercase transition-colors hover:border-[#F4EFE6]/40 hover:text-[#F4EFE6]"
            >
              <Search className="h-3.5 w-3.5 text-[#93A88E]" />
              {tr('Track', 'সিরিয়াল')}
            </Link>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F4EFE6]/15 px-3 py-2 font-grotesk text-[11px] font-medium tracking-[0.08em] text-[#F4EFE6]/75 uppercase transition-colors hover:border-[#C45D3E] hover:text-[#FAF7F2]"
            >
              <Lock className="h-3 w-3 text-[#C45D3E]" />
              {tr('Admin', 'অ্যাডমিন')}
            </Link>
            <Link
              to="/book"
              className="group inline-flex items-center gap-1.5 rounded-full bg-[#C45D3E] px-4 py-2.5 font-grotesk text-xs font-semibold tracking-[0.12em] text-[#FAF7F2] uppercase transition-all duration-300 hover:bg-[#D4FF3F] hover:text-[#141413]"
            >
              <span>{tr('Book Now', 'বুক করুন')}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {/* Mobile Controls — Language + Book Now always accessible */}
          <div className="flex items-center gap-2 lg:hidden">
            <LanguageToggle compact />
            <Link
              to="/book"
              className="inline-flex items-center gap-1 rounded-full bg-[#C45D3E] px-3 py-2 font-grotesk text-[11px] font-semibold tracking-[0.08em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#D4FF3F] hover:text-[#141413]"
            >
              {tr('Book', 'বুক')}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F4EFE6]/15 bg-[#1C1B19] text-[#F4EFE6] cursor-pointer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fullscreen Editorial Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-[#141413] px-6 pt-28 pb-10 lg:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {navLinks.map((link, idx) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="group flex items-baseline justify-between border-b border-[#F4EFE6]/10 py-3"
                >
                  <span className="font-clash text-2xl font-semibold text-[#F4EFE6] transition-colors group-hover:text-[#C45D3E]">
                    {link.label}
                  </span>
                  <span className="font-grotesk text-xs text-[#93A88E]">0{idx + 1}</span>
                </a>
              ))}
            </nav>

            <div className="space-y-3 pt-6">
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/track"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-[#F4EFE6]/20 py-3 font-grotesk text-[11px] font-semibold tracking-[0.1em] text-[#F4EFE6] uppercase"
                >
                  <Search className="h-3.5 w-3.5 text-[#93A88E]" />
                  {tr('Track Serial', 'সিরিয়াল দেখুন')}
                </Link>
                <Link
                  to="/admin/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-[#F4EFE6]/20 py-3 font-grotesk text-[11px] font-semibold tracking-[0.1em] text-[#F4EFE6] uppercase"
                >
                  <Lock className="h-3.5 w-3.5 text-[#C45D3E]" />
                  {tr('Admin Login', 'অ্যাডমিন লগইন')}
                </Link>
              </div>
              <Link
                to="/book"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C45D3E] py-4 font-grotesk text-xs font-bold tracking-[0.14em] text-[#FAF7F2] uppercase"
              >
                <QrCode className="h-4 w-4" />
                {tr('Quick Slot Booking', 'দ্রুত সিরিয়াল বুক করুন')}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
