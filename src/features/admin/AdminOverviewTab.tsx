import { format } from 'date-fns'
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  DollarSign,
  PlayCircle,
  QrCode,
  Scissors,
  Users,
  XCircle,
} from 'lucide-react'
import type { AppointmentRecord, AppointmentStatus, BarberProfile, ServiceItem } from '@/types'
import { formatBdt } from '@/utils/format'
import { minutesToTime12 } from '@/utils/slotEngine'

interface AdminOverviewTabProps {
  appointments: AppointmentRecord[]
  barbers: BarberProfile[]
  services: ServiceItem[]
  onQuickStatus: (id: string, status: AppointmentStatus) => Promise<void>
  onOpenQrTab: () => void
  onOpenAppointmentsTab: () => void
}

export function AdminOverviewTab({
  appointments,
  barbers,
  services,
  onQuickStatus,
  onOpenQrTab,
  onOpenAppointmentsTab,
}: AdminOverviewTabProps) {
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const monthPrefix = todayStr.slice(0, 7)

  const todayAppointments = appointments
    .filter((a) => a.appointmentDate === todayStr)
    .sort((a, b) => a.startMinute - b.startMinute)

  const pendingCount = appointments.filter((a) => a.status === 'pending').length
  const completedCount = appointments.filter((a) => a.status === 'completed').length
  const cancelledCount = appointments.filter((a) => a.status === 'cancelled').length
  const activeBarbersCount = barbers.filter((b) => b.isActive).length

  const todayRevenue = todayAppointments
    .filter((a) => a.status === 'completed')
    .reduce((sum, a) => sum + (a.priceBdt || 0), 0)

  const monthlyRevenue = appointments
    .filter((a) => a.appointmentDate.startsWith(monthPrefix) && a.status === 'completed')
    .reduce((sum, a) => sum + (a.priceBdt || 0), 0)

  // Compute popular service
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
      sub: format(new Date(), 'EEE, dd MMM'),
      icon: CalendarCheck,
      accent: 'text-[#D4FF3F]',
    },
    {
      label: 'Total Appointments',
      value: String(appointments.length),
      sub: 'All recorded serials',
      icon: Clock,
      accent: 'text-[#F4EFE6]',
    },
    {
      label: 'Pending',
      value: String(pendingCount),
      sub: 'Awaiting confirmation',
      icon: Clock,
      accent: 'text-amber-300',
    },
    {
      label: 'Completed',
      value: String(completedCount),
      sub: 'Finished cuts & shaves',
      icon: CheckCircle2,
      accent: 'text-[#93A88E]',
    },
    {
      label: 'Cancelled',
      value: String(cancelledCount),
      sub: 'Released slots',
      icon: XCircle,
      accent: 'text-rose-300',
    },
    {
      label: "Today's Revenue",
      value: formatBdt(todayRevenue),
      sub: 'From completed services',
      icon: DollarSign,
      accent: 'text-[#DA7859]',
    },
    {
      label: 'Monthly Revenue',
      value: formatBdt(monthlyRevenue),
      sub: format(new Date(), 'MMMM yyyy'),
      icon: DollarSign,
      accent: 'text-[#D4FF3F]',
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
              <p className={`mt-3 font-clash text-3xl font-semibold ${kpi.accent}`}>{kpi.value}</p>
              <p className="mt-1 text-xs text-[#A8A29E]">{kpi.sub}</p>
            </div>
          )
        })}
      </div>

      {/* Popular Service + Shop QR Shortcut */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Today's Live Queue */}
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
              onClick={onOpenAppointmentsTab}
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
                    <div className="flex h-11 w-11 flex-col items-center justify-center rounded-xl bg-[#C45D3E]/20 border border-[#C45D3E]/40 text-center">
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
                        className="rounded-full bg-[#7A8E76] px-3 py-1 font-grotesk text-[10px] font-bold text-[#141413] uppercase cursor-pointer"
                      >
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

        {/* Right Side: Popular Services & QR Poster Quick Card */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-6">
            <div className="flex items-center justify-between">
              <span className="font-grotesk text-xs font-bold tracking-[0.16em] text-[#93A88E] uppercase">
                Popular Service
              </span>
              <Scissors className="h-4 w-4 text-[#C45D3E]" />
            </div>
            <p className="mt-3 font-clash text-2xl font-semibold text-[#FAF7F2]">
              {popularServiceEntry ? popularServiceEntry[0] : services[0]?.name ?? 'Haircut'}
            </p>
            <p className="mt-1 text-xs text-[#A8A29E]">
              {popularServiceEntry
                ? `${popularServiceEntry[1]} bookings recorded`
                : 'Ready to track popular men’s services as bookings arrive.'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#D4FF3F]/25 bg-[#141413] p-6">
            <div className="flex items-center gap-2 font-grotesk text-xs font-bold tracking-[0.16em] text-[#D4FF3F] uppercase">
              <QrCode className="h-4 w-4" />
              Customer QR Standee
            </div>
            <p className="mt-2 font-clash text-xl font-semibold text-[#FAF7F2]">
              Print Shop Booking QR
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A8A29E]">
              Place your printable QR poster on the shop mirror or entrance so walk-in customers
              scan and grab their Haircut or Shave serial instantly.
            </p>
            <button
              type="button"
              onClick={onOpenQrTab}
              className="mt-4 w-full rounded-full bg-[#C45D3E] py-2.5 font-grotesk text-xs font-bold tracking-[0.14em] text-[#FAF7F2] uppercase hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
            >
              Open Printable QR Poster
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
