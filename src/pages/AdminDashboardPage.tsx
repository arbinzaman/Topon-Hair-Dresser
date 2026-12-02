import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Banknote,
  BarChart3,
  CalendarRange,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  QrCode,
  Receipt,
  Scissors,
  Settings,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import {
  DEFAULT_BUSINESS_SETTINGS,
  GALLERY_ITEMS,
  INITIAL_BARBERS,
  INITIAL_HOLIDAYS,
  INITIAL_SERVICES,
} from '@/data/studioPreviewData'
import {
  useAdminSession,
  useAllAppointments,
  useCustomerReviews,
  useExpenseEntries,
  useGalleryItems,
  useIncomeEntries,
  useInvalidateStudio,
  useSalaryConfigs,
  useSalaryPayments,
  useStudioBarbers,
  useStudioHolidays,
  useStudioServices,
  useStudioSettings,
} from '@/hooks/useStudioData'
import { studioRepository } from '@/services/studioRepository'
import type { AppointmentStatus } from '@/types'
import { AdminOverviewTab } from '@/features/admin/AdminOverviewTab'
import { AdminAppointmentsTab } from '@/features/admin/AdminAppointmentsTab'
import { AdminIncomeTab } from '@/features/admin/AdminIncomeTab'
import { AdminExpensesTab } from '@/features/admin/AdminExpensesTab'
import { AdminSalaryTab } from '@/features/admin/AdminSalaryTab'
import { AdminBarbersTab } from '@/features/admin/AdminBarbersTab'
import { AdminServicesTab } from '@/features/admin/AdminServicesTab'
import { AdminSettingsTab } from '@/features/admin/AdminSettingsTab'
import { AdminReportsTab } from '@/features/admin/AdminReportsTab'
import { AdminQrPosterTab } from '@/features/admin/AdminQrPosterTab'
import { AdminMediaReviewsTab } from '@/features/admin/AdminMediaReviewsTab'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/i18n/LanguageContext'
import { cn } from '@/utils/cn'

export type AdminTab =
  | 'overview'
  | 'appointments'
  | 'income'
  | 'expenses'
  | 'salary'
  | 'reports'
  | 'barbers'
  | 'services'
  | 'media'
  | 'qr'
  | 'settings'

const VALID_TABS: AdminTab[] = [
  'overview',
  'appointments',
  'income',
  'expenses',
  'salary',
  'reports',
  'barbers',
  'services',
  'media',
  'qr',
  'settings',
]

export function AdminDashboardPage() {
  const { tr } = useLanguage()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const invalidateStudio = useInvalidateStudio()
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)

  const initialTabParam = searchParams.get('tab') as AdminTab | null
  const [activeTab, setActiveTabState] = useState<AdminTab>(
    initialTabParam && VALID_TABS.includes(initialTabParam) ? initialTabParam : 'overview'
  )

  const setActiveTab = (tab: AdminTab) => {
    setActiveTabState(tab)
    setSearchParams({ tab }, { replace: true })
    setMoreMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const { data: session, isLoading: loadingSession } = useAdminSession()

  useEffect(() => {
    if (!loadingSession && !session) {
      navigate('/admin/login', { replace: true })
    }
  }, [loadingSession, session, navigate])

  useEffect(() => {
    document.body.style.overflow = moreMenuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [moreMenuOpen])

  const isAuthed = Boolean(session)
  const { data: settings = DEFAULT_BUSINESS_SETTINGS } = useStudioSettings()
  const { data: services = INITIAL_SERVICES } = useStudioServices()
  const { data: barbers = INITIAL_BARBERS } = useStudioBarbers()
  const { data: holidays = INITIAL_HOLIDAYS } = useStudioHolidays()
  const { data: appointments = [] } = useAllAppointments(isAuthed)
  const { data: incomes = [] } = useIncomeEntries(isAuthed)
  const { data: expenses = [] } = useExpenseEntries(isAuthed)
  const { data: salaryConfigs = [] } = useSalaryConfigs(isAuthed)
  const { data: salaryPayments = [] } = useSalaryPayments(isAuthed)
  const { data: galleryItems = GALLERY_ITEMS } = useGalleryItems()
  const { data: reviews = [] } = useCustomerReviews()

  const pendingAppointmentsCount = appointments.filter((a) => a.status === 'pending').length

  const navGroups: {
    group: string
    items: { id: AdminTab; label: string; shortLabel: string; icon: typeof LayoutDashboard }[]
  }[] = [
    {
      group: tr('Operations', 'দৈনন্দিন কার্যক্রম'),
      items: [
        {
          id: 'overview',
          label: tr('Overview', 'ড্যাশবোর্ড'),
          shortLabel: tr('Home', 'হোম'),
          icon: LayoutDashboard,
        },
        {
          id: 'appointments',
          label: tr('Appointments', 'অ্যাপয়েন্টমেন্ট'),
          shortLabel: tr('Serials', 'সিরিয়াল'),
          icon: CalendarRange,
        },
        {
          id: 'qr',
          label: tr('Shop QR Poster', 'দোকানের QR পোস্টার'),
          shortLabel: tr('QR Poster', 'QR'),
          icon: QrCode,
        },
      ],
    },
    {
      group: tr('Shop ERP & Finance', 'হিসাব ও ERP'),
      items: [
        {
          id: 'income',
          label: tr('Income Ledger', 'আয়ের হিসাব'),
          shortLabel: tr('Income', 'আয়'),
          icon: Banknote,
        },
        {
          id: 'expenses',
          label: tr('Expenses', 'খরচের হিসাব'),
          shortLabel: tr('Expense', 'খরচ'),
          icon: Receipt,
        },
        {
          id: 'salary',
          label: tr('Staff Salary', 'কর্মচারী বেতন'),
          shortLabel: tr('Salary', 'বেতন'),
          icon: Wallet,
        },
        {
          id: 'reports',
          label: tr('P&L Reports', 'লাভ-ক্ষতি রিপোর্ট'),
          shortLabel: tr('Reports', 'রিপোর্ট'),
          icon: BarChart3,
        },
      ],
    },
    {
      group: tr('Studio Setup', 'দোকান সেটআপ'),
      items: [
        {
          id: 'media',
          label: tr('Photos & Reviews', 'ছবি ও রিভিউ'),
          shortLabel: tr('Photos', 'ছবি'),
          icon: ImageIcon,
        },
        {
          id: 'barbers',
          label: tr('Barbers', 'বারবার টিম'),
          shortLabel: tr('Barbers', 'বারবার'),
          icon: Users,
        },
        {
          id: 'services',
          label: tr('Services', 'সার্ভিসসমূহ'),
          shortLabel: tr('Services', 'সার্ভিস'),
          icon: Scissors,
        },
        {
          id: 'settings',
          label: tr('Settings & Holidays', 'সেটিংস ও ছুটি'),
          shortLabel: tr('Settings', 'সেটিংস'),
          icon: Settings,
        },
      ],
    },
  ]

  const allNavItems = navGroups.flatMap((g) => g.items)
  const primaryBottomTabs: AdminTab[] = ['overview', 'appointments', 'income', 'expenses']
  const isMoreTabActive = !primaryBottomTabs.includes(activeTab)

  const handleLogout = async () => {
    await studioRepository.logoutAdmin()
    invalidateStudio()
    navigate('/admin/login', { replace: true })
  }

  const handleQuickStatus = async (id: string, status: AppointmentStatus) => {
    await studioRepository.updateAppointmentStatus(id, status)
    invalidateStudio()
  }

  if (loadingSession || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#141413] text-[#F4EFE6]">
        <p className="font-grotesk text-xs tracking-[0.2em] text-[#93A88E] uppercase">
          {tr('Verifying Admin Access…', 'অ্যাডমিন অ্যাক্সেস যাচাই হচ্ছে…')}
        </p>
      </div>
    )
  }

  const activeNavMeta = allNavItems.find((i) => i.id === activeTab)

  return (
    <div className="min-h-screen bg-[#141413] text-[#F4EFE6]">
      {/* STICKY MOBILE APP HEADER (< lg) */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-2 border-b border-[#F4EFE6]/10 bg-[#0E0E0D]/95 px-4 py-3 backdrop-blur-md lg:hidden print:hidden">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#D4FF3F]" />
            <p className="truncate font-display text-sm font-extrabold tracking-[0.1em] text-[#FAF7F2]">
              {activeNavMeta?.label ?? 'Dokaan ERP'}
            </p>
          </div>
          <p className="mt-0.5 truncate font-grotesk text-[10px] text-[#93A88E]">
            Dokaan ERP · Salon Module · {session.email}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <LanguageToggle compact />
          <button
            type="button"
            onClick={() => setMoreMenuOpen(true)}
            aria-label="Open admin menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#F4EFE6]/15 bg-[#1A1917] text-[#FAF7F2] cursor-pointer"
          >
            <LayoutGrid className="h-4 w-4 text-[#D4FF3F]" />
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1480px] flex-col lg:flex-row">
        {/* DESKTOP SIDEBAR (lg+) */}
        <aside className="hidden lg:block lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-r lg:border-[#F4EFE6]/10 lg:bg-[#0E0E0D] lg:p-5 print:hidden">
          <div>
            <a
              href="https://dokaan.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-display text-base font-extrabold tracking-[0.1em] text-[#FAF7F2] hover:text-[#D4FF3F]"
            >
              DOKAAN ERP
              <ExternalLink className="h-3.5 w-3.5 text-[#C45D3E]" />
            </a>
            <p className="mt-0.5 font-grotesk text-[10px] font-semibold tracking-[0.16em] text-[#D4FF3F] uppercase">
              Salon Module · {session.mode === 'supabase' ? 'Cloud Active' : 'Interactive Demo'}
            </p>
            <Link
              to="/"
              className="mt-3 inline-flex items-center gap-1 rounded-full border border-[#F4EFE6]/15 px-3 py-1 font-grotesk text-[10px] font-semibold uppercase text-[#A8A29E] hover:text-[#FAF7F2]"
            >
              {tr('Live Site', 'ওয়েবসাইট')}
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>

          <nav className="mt-7 space-y-5">
            {navGroups.map((group) => (
              <div key={group.group}>
                <p className="px-3 font-grotesk text-[10px] font-bold tracking-[0.18em] text-[#93A88E]/80 uppercase">
                  {group.group}
                </p>
                <div className="mt-2 space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    const active = activeTab === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        className={cn(
                          'flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 font-grotesk text-xs font-semibold transition-all cursor-pointer',
                          active
                            ? 'bg-[#C45D3E] text-[#FAF7F2]'
                            : 'text-[#A8A29E] hover:bg-[#1A1917] hover:text-[#FAF7F2]'
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </span>
                        {item.id === 'appointments' && pendingAppointmentsCount > 0 && (
                          <span className="rounded-full bg-[#D4FF3F] px-2 py-0.5 font-grotesk text-[10px] font-bold text-[#141413]">
                            {pendingAppointmentsCount}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="mt-6 border-t border-[#F4EFE6]/10 pt-5">
            <p className="truncate font-grotesk text-xs text-[#A8A29E]">{session.email}</p>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#F4EFE6]/15 py-2 font-grotesk text-xs font-semibold uppercase text-[#F4EFE6] hover:border-rose-400 hover:text-rose-300 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              {tr('Sign Out', 'লগ আউট')}
            </button>

            <div className="mt-5 border-t border-[#F4EFE6]/8 pt-4 text-[11px] text-[#A8A29E]">
              <a
                href="https://dokaan.vercel.app/"
                target="_blank"
                rel="noreferrer"
                className="block font-grotesk font-semibold text-[#93A88E] hover:text-[#D4FF3F]"
              >
                Dokaan ERP — Salon Module
              </a>
              <p className="mt-1">
                © Made by{' '}
                <a
                  href="https://arbin.vercel.app/"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#FAF7F2] underline decoration-[#C45D3E] underline-offset-2 hover:text-[#D4FF3F]"
                >
                  Arbin Zaman
                </a>
              </p>
            </div>
          </div>
        </aside>

        {/* MAIN WORKSPACE — extra bottom padding for mobile bottom nav */}
        <main className="flex-1 p-4 pb-28 sm:p-6 sm:pb-28 lg:p-8 lg:pb-10">
          {/* Desktop Page Header */}
          <div className="mb-6 hidden flex-wrap items-center justify-between gap-3 border-b border-[#F4EFE6]/10 pb-5 lg:flex print:hidden">
            <div>
              <h1 className="font-clash text-3xl font-semibold text-[#FAF7F2]">
                {activeNavMeta?.label}
              </h1>
              <p className="mt-0.5 text-xs text-[#A8A29E]">
                {settings.shopName} · {settings.addressLine}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <LanguageToggle compact />
              <Link
                to="/book"
                className="rounded-full border border-[#D4FF3F]/35 bg-[#D4FF3F]/10 px-4 py-2 font-grotesk text-[11px] font-bold tracking-[0.12em] text-[#D4FF3F] uppercase hover:bg-[#D4FF3F] hover:text-[#141413]"
              >
                {tr('Open /book', 'বুকিং পেজ')}
              </Link>
            </div>
          </div>

          {activeTab === 'overview' && (
            <AdminOverviewTab
              appointments={appointments}
              barbers={barbers}
              services={services}
              incomes={incomes}
              expenses={expenses}
              salaryPayments={salaryPayments}
              onQuickStatus={handleQuickStatus}
              onOpenTab={(t) => setActiveTab(t)}
            />
          )}

          {activeTab === 'appointments' && (
            <AdminAppointmentsTab
              appointments={appointments}
              barbers={barbers}
              services={services}
              settings={settings}
              holidays={holidays}
              onRefresh={invalidateStudio}
            />
          )}

          {activeTab === 'income' && (
            <AdminIncomeTab incomes={incomes} barbers={barbers} onRefresh={invalidateStudio} />
          )}

          {activeTab === 'expenses' && (
            <AdminExpensesTab expenses={expenses} onRefresh={invalidateStudio} />
          )}

          {activeTab === 'salary' && (
            <AdminSalaryTab
              barbers={barbers}
              incomes={incomes}
              salaryConfigs={salaryConfigs}
              salaryPayments={salaryPayments}
              onRefresh={invalidateStudio}
            />
          )}

          {activeTab === 'media' && (
            <AdminMediaReviewsTab
              settings={settings}
              galleryItems={galleryItems}
              reviews={reviews}
              onRefresh={invalidateStudio}
              onJumpTab={(t) => setActiveTab(t)}
            />
          )}

          {activeTab === 'barbers' && (
            <AdminBarbersTab barbers={barbers} onRefresh={invalidateStudio} />
          )}

          {activeTab === 'services' && (
            <AdminServicesTab services={services} onRefresh={invalidateStudio} />
          )}

          {activeTab === 'reports' && (
            <AdminReportsTab
              appointments={appointments}
              barbers={barbers}
              incomes={incomes}
              expenses={expenses}
              salaryPayments={salaryPayments}
            />
          )}

          {activeTab === 'qr' && <AdminQrPosterTab settings={settings} />}

          {activeTab === 'settings' && (
            <AdminSettingsTab
              settings={settings}
              holidays={holidays}
              adminEmail={session.email}
              onRefresh={invalidateStudio}
            />
          )}

          {/* Dashboard Footer Credit */}
          <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#F4EFE6]/10 pt-5 text-xs text-[#A8A29E] print:hidden">
            <span>
              <a
                href="https://dokaan.vercel.app/"
                target="_blank"
                rel="noreferrer"
                className="font-grotesk font-semibold text-[#D4FF3F] hover:underline"
              >
                Dokaan ERP — Salon Module
              </a>{' '}
              · {settings.shopName}
            </span>
            <span>
              © {new Date().getFullYear()} Made by{' '}
              <a
                href="https://arbin.vercel.app/"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#FAF7F2] underline decoration-[#C45D3E] underline-offset-4 hover:text-[#D4FF3F]"
              >
                Arbin Zaman
              </a>
            </span>
          </footer>
        </main>
      </div>

      {/* FIXED THUMB-FRIENDLY MOBILE BOTTOM NAVIGATION BAR (< lg) */}
      <nav
        aria-label="Mobile admin navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#F4EFE6]/12 bg-[#0E0E0D]/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-lg lg:hidden print:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
          {primaryBottomTabs.map((tabId) => {
            const meta = allNavItems.find((i) => i.id === tabId)!
            const Icon = meta.icon
            const active = activeTab === tabId
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 transition-colors cursor-pointer',
                  active ? 'bg-[#C45D3E]/20 text-[#D4FF3F]' : 'text-[#A8A29E]'
                )}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {tabId === 'appointments' && pendingAppointmentsCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C45D3E] px-1 font-grotesk text-[9px] font-bold text-[#FAF7F2]">
                      {pendingAppointmentsCount}
                    </span>
                  )}
                </div>
                <span className="font-grotesk text-[10px] font-semibold leading-none">
                  {meta.shortLabel}
                </span>
              </button>
            )
          })}

          <button
            type="button"
            onClick={() => setMoreMenuOpen(true)}
            className={cn(
              'flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 transition-colors cursor-pointer',
              isMoreTabActive || moreMenuOpen
                ? 'bg-[#C45D3E]/20 text-[#D4FF3F]'
                : 'text-[#A8A29E]'
            )}
          >
            <LayoutGrid className="h-5 w-5" />
            <span className="font-grotesk text-[10px] font-semibold leading-none">
              {tr('More', 'আরও')}
            </span>
          </button>
        </div>
      </nav>

      {/* MOBILE APP MENU BOTTOM SHEET (All ERP & Setup Tools in Big Easy-Tap Tiles) */}
      <AnimatePresence>
        {moreMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMoreMenuOpen(false)}
            className="fixed inset-0 z-50 flex items-end bg-[#0E0E0D]/80 backdrop-blur-sm lg:hidden"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] w-full overflow-y-auto rounded-t-[28px] border-t border-[#F4EFE6]/15 bg-[#1A1917] p-5 pb-8"
            >
              <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[#F4EFE6]/20" />
              <div className="flex items-center justify-between border-b border-[#F4EFE6]/10 pb-3">
                <div>
                  <h2 className="font-clash text-xl font-semibold text-[#FAF7F2]">
                    {tr('All Admin Tools', 'সব অ্যাডমিন মেনু')}
                  </h2>
                  <p className="text-xs text-[#93A88E]">{session.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMoreMenuOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F4EFE6]/15 bg-[#141413] text-[#FAF7F2] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-5">
                {navGroups.map((group) => (
                  <div key={group.group}>
                    <p className="font-grotesk text-[10px] font-bold tracking-[0.16em] text-[#93A88E] uppercase">
                      {group.group}
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2.5">
                      {group.items.map((item) => {
                        const Icon = item.icon
                        const active = activeTab === item.id
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveTab(item.id)}
                            className={cn(
                              'flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors cursor-pointer',
                              active
                                ? 'border-[#D4FF3F] bg-[#D4FF3F]/12 text-[#D4FF3F]'
                                : 'border-[#F4EFE6]/10 bg-[#141413] text-[#FAF7F2]'
                            )}
                          >
                            <Icon className="h-5 w-5 shrink-0" />
                            <span className="font-grotesk text-xs font-semibold leading-tight">
                              {item.label}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-2.5 border-t border-[#F4EFE6]/10 pt-4">
                  <Link
                    to="/book"
                    onClick={() => setMoreMenuOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-full border border-[#D4FF3F]/35 bg-[#D4FF3F]/10 py-3 font-grotesk text-xs font-bold text-[#D4FF3F] uppercase"
                  >
                    <QrCode className="h-4 w-4" />
                    {tr('Open /book', 'বুকিং পেজ')}
                  </Link>
                  <Link
                    to="/"
                    onClick={() => setMoreMenuOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-full border border-[#F4EFE6]/15 bg-[#141413] py-3 font-grotesk text-xs font-semibold text-[#FAF7F2] uppercase"
                  >
                    <ExternalLink className="h-4 w-4" />
                    {tr('Live Site', 'ওয়েবসাইট')}
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-rose-500/35 bg-rose-500/10 py-3 font-grotesk text-xs font-bold text-rose-300 uppercase cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  {tr('Sign Out', 'লগ আউট করুন')}
                </button>

                <div className="pt-2 text-center text-[11px] text-[#A8A29E]">
                  <a
                    href="https://dokaan.vercel.app/"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[#D4FF3F]"
                  >
                    Dokaan ERP — Salon Module
                  </a>{' '}
                  · Made by{' '}
                  <a
                    href="https://arbin.vercel.app/"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[#FAF7F2] underline"
                  >
                    Arbin Zaman
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
