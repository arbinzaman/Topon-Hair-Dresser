import { format } from 'date-fns'
import {
  Banknote,
  CalendarCheck,
  CheckCircle2,
  Clock,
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
      label: "Today's Serials",
      value: String(todayAppointments.length),
      sub: `${pendingCount} pending · ${completedCount} completed`,
      icon: CalendarCheck,
      accent: 'text-[#F4EFE6]',
    },
    {
      label: "Today's Income",
      value: formatBdt(erp.todayIncome),
      sub: `Today's outflow: ${formatBdt(erp.todayExpenses)}`,
      icon: TrendingUp,
      accent: 'text-[#D4FF3F]',
    },
    {
      label: 'Monthly Income',
      value: formatBdt(erp.totalIncome),
      sub: format(new Date(), 'MMMM yyyy'),
      icon: Banknote,
      accent: 'text-[#FAF7F2]',
    },
    {
      label: 'Monthly Expenses + Salary',
      value: formatBdt(erp.totalOutflow),
      sub: `Shop: ${formatBdt(erp.operatingExpenses)} · Staff: ${formatBdt(erp.salaryOutflow)}`,
      icon: TrendingDown,
      accent: 'text-rose-300',
    },
    {
      label: 'Monthly Net Profit',
      value: formatBdt(erp.netProfit),
      sub: `Margin: ${erp.profitMarginPercent}%`,
      icon: Wallet,
      accent: erp.netProfit >= 0 ? 'text-[#D4FF3F]' : 'text-rose-300',
    },
    {
      label: 'Total Appointments',
      value: String(appointments.length),
      sub: 'All recorded bookings',
      icon: Clock,
      accent: 'text-[#93A88E]',
    },
    {
      label: 'Active Barbers',
      value: `${activeBarbersCount} / ${barbers.length}`,
      sub: barbers
        .filter((b) => b.isActive)
        .map((b) => b.name.split(' ')[0])
        .join(' & '),
      icon: Users,
      accent: 'text-[#93A88E]',
    },
    {
      label: 'Top Service',
      value: popularServiceEntry ? popularServiceEntry[0] : services[0]?.name ?? 'Haircut',
      sub: popularServiceEntry ? `${popularServiceEntry[1]} bookings` : 'Men’s core service',
      icon: Scissors,
      accent: 'text-[#DA7859]',
    },
  ]

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5"
            >
              <div className="flex items-center justify-between">
                <span className="font-grotesk text-[11px] font-semibold tracking-[0.14em] text-[#A8A29E] uppercase">
                  {kpi.label}
                </span>
                <Icon className={`h-4 w-4 ${kpi.accent}`} />
              </div>
              <p className={`mt-3 truncate font-clash text-2xl font-semibold sm:text-3xl ${kpi.accent}`}>
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-[#A8A29E]">{kpi.sub}</p>
            </div>
          )
        })}
      </div>

      {/* Quick ERP Actions Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onOpenTab('income')}
          className="flex items-center justify-between rounded-2xl border border-[#D4FF3F]/25 bg-[#1A1917] px-5 py-4 text-left transition-colors hover:border-[#D4FF3F] cursor-pointer"
        >
          <div>
            <p className="font-grotesk text-[10px] font-bold tracking-[0.16em] text-[#D4FF3F] uppercase">
              Cash Register
            </p>
            <p className="mt-0.5 font-clash text-lg font-semibold text-[#FAF7F2]">
              + Record Daily Sale
            </p>
          </div>
          <Banknote className="h-5 w-5 text-[#D4FF3F]" />
        </button>

        <button
          type="button"
          onClick={() => onOpenTab('expenses')}
          className="flex items-center justify-between rounded-2xl border border-[#C45D3E]/30 bg-[#1A1917] px-5 py-4 text-left transition-colors hover:border-[#C45D3E] cursor-pointer"
        >
          <div>
            <p className="font-grotesk text-[10px] font-bold tracking-[0.16em] text-[#DA7859] uppercase">
              Shop Costs
            </p>
            <p className="mt-0.5 font-clash text-lg font-semibold text-[#FAF7F2]">
              + Log Shop Expense
            </p>
          </div>
          <Receipt className="h-5 w-5 text-[#DA7859]" />
        </button>

        <button
          type="button"
          onClick={() => onOpenTab('salary')}
          className="flex items-center justify-between rounded-2xl border border-[#7A8E76]/35 bg-[#1A1917] px-5 py-4 text-left transition-colors hover:border-[#93A88E] cursor-pointer"
        >
          <div>
            <p className="font-grotesk text-[10px] font-bold tracking-[0.16em] text-[#93A88E] uppercase">
              Payroll &amp; Advances
            </p>
            <p className="mt-0.5 font-clash text-lg font-semibold text-[#FAF7F2]">
              Manage Staff Salary
            </p>
          </div>
          <Wallet className="h-5 w-5 text-[#93A88E]" />
        </button>
      </div>

      {/* Today's Queue + QR Poster */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4EFE6]/10 pb-4">
            <div>
              <h2 className="font-clash text-xl font-semibold text-[#FAF7F2]">
                Today&apos;s Serial Queue
              </h2>
              <p className="text-xs text-[#A8A29E]">{format(new Date(), 'EEEE, dd MMMM yyyy')}</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenTab('appointments')}
              className="rounded-full border border-[#F4EFE6]/15 px-3.5 py-1.5 font-grotesk text-[11px] font-semibold text-[#F4EFE6] uppercase hover:border-[#D4FF3F] hover:text-[#D4FF3F] cursor-pointer"
            >
              Manage All
            </button>
          </div>

          {todayAppointments.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#A8A29E]">
              No appointments booked for today yet. Share your shop QR code so customers can book
              from <code className="text-[#D4FF3F]">/book</code>.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#F4EFE6]/8">
              {todayAppointments.map((appt) => (
                <div
                  key={appt.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 flex-col items-center justify-center rounded-xl border border-[#C45D3E]/40 bg-[#C45D3E]/20 text-center">
                      <span className="font-grotesk text-[9px] uppercase text-[#DA7859]">S#</span>
                      <span className="font-clash text-sm font-bold leading-none text-[#FAF7F2]">
                        {String(appt.serialNumber).padStart(2, '0')}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-[#FAF7F2]">
                        {appt.customerName}{' '}
                        <span className="ml-1 font-grotesk text-xs text-[#93A88E]">
                          ({appt.bookingReference})
                        </span>
                      </p>
                      <p className="text-xs text-[#A8A29E]">
                        {minutesToTime12(appt.startMinute)} · {appt.serviceName} · {appt.barberName}{' '}
                        · {appt.customerPhone}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {appt.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => onQuickStatus(appt.id, 'confirmed')}
                        className="rounded-full bg-[#D4FF3F] px-3 py-1 font-grotesk text-[10px] font-bold text-[#141413] uppercase cursor-pointer"
                      >
                        Confirm
                      </button>
                    )}
                    {appt.status === 'confirmed' && (
                      <button
                        type="button"
                        onClick={() => onQuickStatus(appt.id, 'in_progress')}
                        className="inline-flex items-center gap-1 rounded-full bg-sky-400 px-3 py-1 font-grotesk text-[10px] font-bold text-[#141413] uppercase cursor-pointer"
                      >
                        <PlayCircle className="h-3 w-3" />
                        In Chair
                      </button>
                    )}
                    {(appt.status === 'confirmed' || appt.status === 'in_progress') && (
                      <button
                        type="button"
                        onClick={() => onQuickStatus(appt.id, 'completed')}
                        className="inline-flex items-center gap-1 rounded-full bg-[#7A8E76] px-3 py-1 font-grotesk text-[10px] font-bold text-[#141413] uppercase cursor-pointer"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Complete
                      </button>
                    )}
                    <span className="rounded-full border border-[#F4EFE6]/15 px-2.5 py-0.5 font-grotesk text-[10px] uppercase text-[#A8A29E]">
                      {appt.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#D4FF3F]/25 bg-[#141413] p-6 lg:col-span-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 font-grotesk text-xs font-bold tracking-[0.16em] text-[#D4FF3F] uppercase">
              <QrCode className="h-4 w-4" />
              Customer QR Standee
            </div>
            <p className="mt-2 font-clash text-xl font-semibold text-[#FAF7F2]">
              Print Shop Booking QR
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A8A29E]">
              Place your printable QR poster on the mirror or entrance so customers scan and reserve
              their Haircut or Shave serial instantly.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenTab('qr')}
            className="mt-6 w-full rounded-full bg-[#C45D3E] py-3 font-grotesk text-xs font-bold tracking-[0.14em] text-[#FAF7F2] uppercase hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
          >
            Open Printable QR Poster
          </button>
        </div>
      </div>
    </div>
  )
}
