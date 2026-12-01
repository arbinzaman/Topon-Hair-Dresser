import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Banknote,
  BarChart3,
  CalendarRange,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  QrCode,
  Receipt,
  Scissors,
  Settings,
  Users,
  Wallet,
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

type AdminTab =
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

  const initialTabParam = searchParams.get('tab') as AdminTab | null
  const [activeTab, setActiveTabState] = useState<AdminTab>(
    initialTabParam && VALID_TABS.includes(initialTabParam) ? initialTabParam : 'overview'
  )

  const setActiveTab = (tab: AdminTab) => {
    setActiveTabState(tab)
    setSearchParams({ tab }, { replace: true })
  }

  const { data: session, isLoading: loadingSession } = useAdminSession()

  useEffect(() => {
    if (!loadingSession && !session) {
      navigate('/admin/login', { replace: true })
    }
  }, [loadingSession, session, navigate])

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

  const navGroups: {
    group: string
    items: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[]
  }[] = [
    {
      group: tr('Operations', 'দৈনন্দিন কার্যক্রম'),
      items: [
        { id: 'overview', label: tr('Overview', 'ড্যাশবোর্ড'), icon: LayoutDashboard },
        { id: 'appointments', label: tr('Appointments', 'অ্যাপয়েন্টমেন্ট'), icon: CalendarRange },
        { id: 'qr', label: tr('Shop QR Poster', 'দোকানের QR পোস্টার'), icon: QrCode },
      ],
    },
    {
      group: tr('Shop ERP & Finance', 'হিসাব ও ERP'),
      items: [
        { id: 'income', label: tr('Income Ledger', 'আয়ের হিসাব'), icon: Banknote },
        { id: 'expenses', label: tr('Expenses', 'খরচের হিসাব'), icon: Receipt },
        { id: 'salary', label: tr('Staff Salary', 'কর্মচারী বেতন'), icon: Wallet },
        { id: 'reports', label: tr('P&L Reports', 'লাভ-ক্ষতি রিপোর্ট'), icon: BarChart3 },
      ],
    },
    {
      group: tr('Studio Setup', 'দোকান সেটআপ'),
      items: [
        { id: 'media', label: tr('Photos & Reviews', 'ছবি ও রিভিউ'), icon: ImageIcon },
        { id: 'barbers', label: tr('Barbers', 'বারবার টিম'), icon: Users },
        { id: 'services', label: tr('Services', 'সার্ভিসসমূহ'), icon: Scissors },
        { id: 'settings', label: tr('Settings & Holidays', 'সেটিংস ও ছুটি'), icon: Settings },
      ],
    },
  ]
  const allNavItems = navGroups.flatMap((g) => g.items)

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
          Verifying Admin Access…
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#141413] text-[#F4EFE6]">
      <div className="mx-auto flex max-w-[1480px] flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="border-b border-[#F4EFE6]/10 bg-[#0E0E0D] p-5 lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0 print:hidden">
          <div className="flex items-center justify-between lg:block">
            <div>
              <p className="font-display text-base font-extrabold tracking-[0.12em] text-[#FAF7F2]">
                TOPON ERP
              </p>
              <p className="mt-0.5 font-grotesk text-[10px] tracking-[0.16em] text-[#D4FF3F] uppercase">
                {session.mode === 'supabase' ? '● Supabase Live DB' : 'Local Studio Mode'}
              </p>
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-full border border-[#F4EFE6]/15 px-3 py-1 font-grotesk text-[10px] font-semibold uppercase text-[#A8A29E] hover:text-[#FAF7F2] lg:mt-3"
            >
              Live Site
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>

          {/* Mobile Horizontal Nav */}
          <nav className="mt-4 flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
            {allNavItems.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    'flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 font-grotesk text-xs font-semibold cursor-pointer',
                    active
                      ? 'bg-[#C45D3E] text-[#FAF7F2]'
                      : 'text-[#A8A29E] hover:bg-[#1A1917] hover:text-[#FAF7F2]'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>

          {/* Desktop Grouped Sidebar Nav */}
          <nav className="mt-7 hidden space-y-5 lg:block">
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
                          'flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 font-grotesk text-xs font-semibold transition-all cursor-pointer',
                          active
                            ? 'bg-[#C45D3E] text-[#FAF7F2]'
                            : 'text-[#A8A29E] hover:bg-[#1A1917] hover:text-[#FAF7F2]'
                        )}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="mt-6 hidden border-t border-[#F4EFE6]/10 pt-5 lg:block">
            <p className="truncate font-grotesk text-xs text-[#A8A29E]">{session.email}</p>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#F4EFE6]/15 py-2 font-grotesk text-xs font-semibold uppercase text-[#F4EFE6] hover:border-rose-400 hover:text-rose-300 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-5 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#F4EFE6]/10 pb-5 print:hidden">
            <div>
              <h1 className="font-clash text-2xl font-semibold text-[#FAF7F2] sm:text-3xl">
                {allNavItems.find((i) => i.id === activeTab)?.label}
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
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F4EFE6]/15 px-3.5 py-2 font-grotesk text-[11px] font-semibold uppercase lg:hidden cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                {tr('Sign Out', 'লগ আউট')}
              </button>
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
        </main>
      </div>
    </div>
  )
}
