import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  CalendarRange,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  QrCode,
  Scissors,
  Settings,
  Users,
} from 'lucide-react'
import {
  DEFAULT_BUSINESS_SETTINGS,
  INITIAL_BARBERS,
  INITIAL_HOLIDAYS,
  INITIAL_SERVICES,
} from '@/data/studioPreviewData'
import {
  useAdminSession,
  useAllAppointments,
  useInvalidateStudio,
  useStudioBarbers,
  useStudioHolidays,
  useStudioServices,
  useStudioSettings,
} from '@/hooks/useStudioData'
import { studioRepository } from '@/services/studioRepository'
import type { AppointmentStatus } from '@/types'
import { AdminOverviewTab } from '@/features/admin/AdminOverviewTab'
import { AdminAppointmentsTab } from '@/features/admin/AdminAppointmentsTab'
import { AdminBarbersTab } from '@/features/admin/AdminBarbersTab'
import { AdminServicesTab } from '@/features/admin/AdminServicesTab'
import { AdminSettingsTab } from '@/features/admin/AdminSettingsTab'
import { AdminReportsTab } from '@/features/admin/AdminReportsTab'
import { AdminQrPosterTab } from '@/features/admin/AdminQrPosterTab'
import { cn } from '@/utils/cn'

type AdminTab =
  | 'overview'
  | 'appointments'
  | 'barbers'
  | 'services'
  | 'reports'
  | 'qr'
  | 'settings'

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'appointments', label: 'Appointments', icon: CalendarRange },
  { id: 'barbers', label: 'Barbers', icon: Users },
  { id: 'services', label: 'Services', icon: Scissors },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'qr', label: 'Shop QR Poster', icon: QrCode },
  { id: 'settings', label: 'Settings & Holidays', icon: Settings },
]

export function AdminDashboardPage() {
  const navigate = useNavigate()
  const invalidateStudio = useInvalidateStudio()
  const [activeTab, setActiveTab] = useState<AdminTab>('overview')

  const { data: session, isLoading: loadingSession } = useAdminSession()

  useEffect(() => {
    if (!loadingSession && !session) {
      navigate('/admin/login', { replace: true })
    }
  }, [loadingSession, session, navigate])

  const { data: settings = DEFAULT_BUSINESS_SETTINGS } = useStudioSettings()
  const { data: services = INITIAL_SERVICES } = useStudioServices()
  const { data: barbers = INITIAL_BARBERS } = useStudioBarbers()
  const { data: holidays = INITIAL_HOLIDAYS } = useStudioHolidays()
  const { data: appointments = [] } = useAllAppointments(Boolean(session))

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
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="border-b border-[#F4EFE6]/10 bg-[#0E0E0D] p-5 lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0 print:hidden">
          <div className="flex items-center justify-between lg:block">
            <div>
              <p className="font-display text-base font-extrabold tracking-[0.12em] text-[#FAF7F2]">
                TOPON ADMIN
              </p>
              <p className="mt-0.5 font-grotesk text-[10px] tracking-[0.16em] text-[#93A88E] uppercase">
                {session.mode === 'supabase' ? 'Supabase Cloud DB' : 'Local Studio Mode'}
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

          <nav className="mt-5 flex gap-1.5 overflow-x-auto pb-1 lg:mt-8 lg:flex-col lg:overflow-visible">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    'flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 font-grotesk text-xs font-semibold transition-all cursor-pointer',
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
                {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
              </h1>
              <p className="mt-0.5 text-xs text-[#A8A29E]">
                {settings.shopName} · {settings.addressLine}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/book"
                className="rounded-full border border-[#D4FF3F]/35 bg-[#D4FF3F]/10 px-4 py-2 font-grotesk text-[11px] font-bold tracking-[0.12em] text-[#D4FF3F] uppercase hover:bg-[#D4FF3F] hover:text-[#141413]"
              >
                Open /book
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F4EFE6]/15 px-3.5 py-2 font-grotesk text-[11px] font-semibold uppercase lg:hidden cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {activeTab === 'overview' && (
            <AdminOverviewTab
              appointments={appointments}
              barbers={barbers}
              services={services}
              onQuickStatus={handleQuickStatus}
              onOpenQrTab={() => setActiveTab('qr')}
              onOpenAppointmentsTab={() => setActiveTab('appointments')}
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

          {activeTab === 'barbers' && (
            <AdminBarbersTab barbers={barbers} onRefresh={invalidateStudio} />
          )}

          {activeTab === 'services' && (
            <AdminServicesTab services={services} onRefresh={invalidateStudio} />
          )}

          {activeTab === 'reports' && (
            <AdminReportsTab appointments={appointments} barbers={barbers} />
          )}

          {activeTab === 'qr' && <AdminQrPosterTab settings={settings} />}

          {activeTab === 'settings' && (
            <AdminSettingsTab
              settings={settings}
              holidays={holidays}
              onRefresh={invalidateStudio}
            />
          )}
        </main>
      </div>
    </div>
  )
}
