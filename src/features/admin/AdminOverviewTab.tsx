import { format } from 'date-fns'
import {
  Banknote,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Phone,
  PlayCircle,
  QrCode,
  Receipt,
  Scissors,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import type {
  AppointmentRecord,
  AppointmentStatus,
  BarberProfile,
  ExpenseEntry,
  IncomeEntry,
  SalaryPayment,
  ServiceItem,
} from '@/types'
import { useLanguage } from '@/i18n/LanguageContext'
import { computeErpSummary } from '@/utils/erpEngine'
import { formatBdt } from '@/utils/format'
import { minutesToTime12 } from '@/utils/slotEngine'

interface AdminOverviewTabProps {
  appointments: AppointmentRecord[]
  barbers: BarberProfile[]
  services: ServiceItem[]
  incomes: IncomeEntry[]
  expenses: ExpenseEntry[]
  salaryPayments: SalaryPayment[]
  onQuickStatus: (id: string, status: AppointmentStatus) => Promise<void>
  onOpenTab: (tab: 'appointments' | 'income' | 'expenses' | 'salary' | 'qr') => void
}

export function AdminOverviewTab({
  appointments,
  barbers,
  services,
  incomes,
  expenses,
  salaryPayments,
  onQuickStatus,
  onOpenTab,
}: AdminOverviewTabProps) {
  const { tr } = useLanguage()
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const monthPrefix = todayStr.slice(0, 7)

  const erp = computeErpSummary({
    month: monthPrefix,
    todayStr,
    incomes,
    expenses,
    salaryPayments,
  })

  const todayAppointments = appointments
    .filter((a) => a.appointmentDate === todayStr)
    .sort((a, b) => a.startMinute - b.startMinute)

  const pendingCount = appointments.filter((a) => a.status === 'pending').length
  const completedCount = appointments.filter((a) => a.status === 'completed').length
  const activeBarbersCount = barbers.filter((b) => b.isActive).length

  const serviceCounts = new Map<string, number>()
  for (const a of appointments) {
    if (a.status !== 'cancelled') {
      serviceCounts.set(a.serviceName, (serviceCounts.get(a.serviceName) ?? 0) + 1)
    }
  }
  const popularServiceEntry = [...serviceCounts.entries()].sort((a, b) => b[1] - a[1])[0]

  const kpis = [
    {
      label: tr("Today's Income", 'আজকের আয়'),
      value: formatBdt(erp.todayIncome),
      sub: `${tr('Outflow:', 'খরচ:')} ${formatBdt(erp.todayExpenses)}`,
      icon: TrendingUp,
      accent: 'text-[#D4FF3F]',
    },
    {
      label: tr("Today's Serials", 'আজকের সিরিয়াল'),
      value: String(todayAppointments.length),
      sub: `${pendingCount} ${tr('pending', 'বাকি')} · ${completedCount} ${tr('done', 'শেষ')}`,
      icon: CalendarCheck,
      accent: 'text-[#FAF7F2]',
    },
    {
      label: tr('Monthly Income', 'মাসিক আয়'),
      value: formatBdt(erp.totalIncome),
      sub: format(new Date(), 'MMM yyyy'),
      icon: Banknote,
      accent: 'text-[#FAF7F2]',
    },
    {
      label: tr('Monthly Net Profit', 'নিট লাভ'),
      value: formatBdt(erp.netProfit),
      sub: `${tr('Margin:', 'মার্জিন:')} ${erp.profitMarginPercent}%`,
      icon: Wallet,
      accent: erp.netProfit >= 0 ? 'text-[#D4FF3F]' : 'text-rose-300',
    },
    {
      label: tr('Expenses + Salary', 'খরচ ও বেতন'),
      value: formatBdt(erp.totalOutflow),
      sub: `${tr('Shop:', 'দোকান:')} ${formatBdt(erp.operatingExpenses)}`,
      icon: TrendingDown,
      accent: 'text-rose-300',
    },
    {
      label: tr('Total Bookings', 'মোট বুকিং'),
      value: String(appointments.length),
      sub: tr('All serials', 'সকল সিরিয়াল'),
      icon: Clock,
      accent: 'text-[#93A88E]',
    },
    {
      label: tr('Active Barbers', 'সক্রিয় বারবার'),
      value: `${activeBarbersCount} / ${barbers.length}`,
      sub: barbers
        .filter((b) => b.isActive)
        .map((b) => b.name.split(' ')[0])
        .join(' & '),
      icon: Users,
      accent: 'text-[#93A88E]',
    },
    {
      label: tr('Top Service', 'জনপ্রিয় সার্ভিস'),
      value: popularServiceEntry ? popularServiceEntry[0] : services[0]?.name ?? 'Haircut',
      sub: popularServiceEntry ? `${popularServiceEntry[1]} bookings` : tr('Core service', 'প্রধান সার্ভিস'),
      icon: Scissors,
      accent: 'text-[#DA7859]',
    },
  ]

  return (
    <div className="space-y-5">
      {/* TOP ONE-TAP QUICK ACTIONS (Super fast for phone counter use!) */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => onOpenTab('income')}
          className="flex items-center gap-3 rounded-2xl border border-[#D4FF3F]/30 bg-[#D4FF3F]/10 p-3.5 text-left transition-colors active:scale-[0.98] hover:border-[#D4FF3F] cursor-pointer"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D4FF3F] text-[#141413]">
            <Banknote className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="font-grotesk text-xs font-bold text-[#D4FF3F] uppercase">
              {tr('+ Sale', '+ আয়')}
            </p>
            <p className="truncate text-[11px] text-[#FAF7F2]/80">
              {tr('Log cash/bKash', 'নগদ / বিকাশ')}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenTab('expenses')}
          className="flex items-center gap-3 rounded-2xl border border-[#C45D3E]/35 bg-[#C45D3E]/12 p-3.5 text-left transition-colors active:scale-[0.98] hover:border-[#C45D3E] cursor-pointer"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C45D3E] text-[#FAF7F2]">
            <Receipt className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="font-grotesk text-xs font-bold text-[#DA7859] uppercase">
              {tr('+ Expense', '+ খরচ')}
            </p>
            <p className="truncate text-[11px] text-[#FAF7F2]/80">
              {tr('Rent & supplies', 'ভাড়া ও বিল')}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenTab('salary')}
          className="flex items-center gap-3 rounded-2xl border border-[#7A8E76]/35 bg-[#1A1917] p-3.5 text-left transition-colors active:scale-[0.98] hover:border-[#93A88E] cursor-pointer"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7A8E76]/25 text-[#93A88E]">
            <Wallet className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="font-grotesk text-xs font-bold text-[#FAF7F2] uppercase">
              {tr('Salary', 'বেতন')}
            </p>
            <p className="truncate text-[11px] text-[#A8A29E]">
              {tr('Pay & advances', 'বেতন ও অগ্রিম')}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenTab('qr')}
          className="flex items-center gap-3 rounded-2xl border border-[#F4EFE6]/15 bg-[#1A1917] p-3.5 text-left transition-colors active:scale-[0.98] hover:border-[#D4FF3F] cursor-pointer"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#262522] text-[#D4FF3F]">
            <QrCode className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="font-grotesk text-xs font-bold text-[#FAF7F2] uppercase">
              {tr('Shop QR', 'QR কোড')}
            </p>
            <p className="truncate text-[11px] text-[#A8A29E]">
              {tr('Print poster', 'পোস্টার প্রিন্ট')}
            </p>
          </div>
        </button>
      </div>

      {/* 2-COLUMN COMPACT MOBILE KPI GRID (4 columns on desktop) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-3.5 sm:p-5"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="truncate font-grotesk text-[10px] font-semibold tracking-[0.1em] text-[#A8A29E] uppercase sm:text-[11px]">
                  {kpi.label}
                </span>
                <Icon className={`h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4 ${kpi.accent}`} />
              </div>
              <p
                className={`mt-2 truncate font-clash text-xl font-semibold sm:mt-3 sm:text-3xl ${kpi.accent}`}
              >
                {kpi.value}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[#A8A29E] sm:text-xs">{kpi.sub}</p>
            </div>
          )
        })}
      </div>

      {/* TODAY'S LIVE SERIAL QUEUE */}
      <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4EFE6]/10 pb-3.5">
          <div>
            <h2 className="font-clash text-lg font-semibold text-[#FAF7F2] sm:text-xl">
              {tr("Today's Serial Queue", 'আজকের সিরিয়াল তালিকা')}
            </h2>
            <p className="text-xs text-[#A8A29E]">{format(new Date(), 'EEEE, dd MMMM yyyy')}</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenTab('appointments')}
            className="rounded-full border border-[#F4EFE6]/15 px-3.5 py-1.5 font-grotesk text-[11px] font-semibold text-[#F4EFE6] uppercase hover:border-[#D4FF3F] hover:text-[#D4FF3F] cursor-pointer"
          >
            {tr('Manage All', 'সব দেখুন')}
          </button>
        </div>

        {todayAppointments.length === 0 ? (
          <div className="py-8 text-center text-sm text-[#A8A29E]">
            {tr(
              'No appointments booked for today yet. Share your shop QR code so customers can book from /book.',
              'আজকের জন্য এখনো কোনো সিরিয়াল বুক হয়নি। দোকানের QR কোড স্ক্যান করলে এখানে চলে আসবে।'
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {todayAppointments.map((appt) => (
              <div
                key={appt.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#F4EFE6]/10 bg-[#141413] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl border border-[#C45D3E]/40 bg-[#C45D3E]/20 text-center">
                    <span className="font-grotesk text-[9px] uppercase text-[#DA7859]">S#</span>
                    <span className="font-clash text-sm font-bold leading-none text-[#FAF7F2]">
                      {String(appt.serialNumber).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-[#FAF7F2]">
                      {appt.customerName}{' '}
                      <span className="ml-1 font-grotesk text-[11px] text-[#93A88E]">
                        ({appt.bookingReference})
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-[#D4FF3F]">
                      {minutesToTime12(appt.startMinute)} · {appt.serviceName} · {appt.barberName}
                    </p>
                    <a
                      href={`tel:${appt.customerPhone}`}
                      className="mt-1 inline-flex items-center gap-1 font-grotesk text-xs text-[#A8A29E] hover:text-[#FAF7F2]"
                    >
                      <Phone className="h-3 w-3 text-[#93A88E]" />
                      {appt.customerPhone}
                    </a>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {appt.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => onQuickStatus(appt.id, 'confirmed')}
                      className="flex-1 rounded-full bg-[#D4FF3F] px-3.5 py-2 font-grotesk text-[11px] font-bold text-[#141413] uppercase sm:flex-none cursor-pointer"
                    >
                      {tr('Confirm', 'কনফার্ম')}
                    </button>
                  )}
                  {appt.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => onQuickStatus(appt.id, 'in_progress')}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-sky-400 px-3.5 py-2 font-grotesk text-[11px] font-bold text-[#141413] uppercase sm:flex-none cursor-pointer"
                    >
                      <PlayCircle className="h-3.5 w-3.5" />
                      {tr('In Chair', 'চেয়ারে')}
                    </button>
                  )}
                  {(appt.status === 'confirmed' || appt.status === 'in_progress') && (
                    <button
                      type="button"
                      onClick={() => onQuickStatus(appt.id, 'completed')}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#7A8E76] px-3.5 py-2 font-grotesk text-[11px] font-bold text-[#141413] uppercase sm:flex-none cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {tr('Complete', 'সম্পন্ন')}
                    </button>
                  )}
                  <span className="rounded-full border border-[#F4EFE6]/15 px-3 py-1.5 font-grotesk text-[10px] uppercase text-[#A8A29E]">
                    {appt.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
