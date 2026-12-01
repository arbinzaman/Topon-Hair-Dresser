import { useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import {
  Banknote,
  Calendar,
  Check,
  Clock,
  Eye,
  List,
  Phone,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react'
import type {
  AppointmentRecord,
  AppointmentStatus,
  BarberProfile,
  BusinessSettings,
  HolidayItem,
  PaymentMethod,
  ServiceItem,
} from '@/types'
import { studioRepository } from '@/services/studioRepository'
import { PAYMENT_METHODS } from '@/utils/erpEngine'
import { generateDayTimeSlots, minutesToTime12 } from '@/utils/slotEngine'
import { cn } from '@/utils/cn'

interface AdminAppointmentsTabProps {
  appointments: AppointmentRecord[]
  barbers: BarberProfile[]
  services: ServiceItem[]
  settings: BusinessSettings
  holidays: HolidayItem[]
  onRefresh: () => void
}

const STATUS_OPTIONS: AppointmentStatus[] = [
  'pending',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
  'no_show',
]

const STATUS_BADGE: Record<AppointmentStatus, string> = {
  pending: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  confirmed: 'bg-[#D4FF3F]/15 text-[#D4FF3F] border-[#D4FF3F]/35',
  in_progress: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
  completed: 'bg-[#7A8E76]/20 text-[#93A88E] border-[#7A8E76]/40',
  cancelled: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
  no_show: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/35',
}

export function AdminAppointmentsTab({
  appointments,
  barbers,
  services,
  settings,
  holidays,
  onRefresh,
}: AdminAppointmentsTabProps) {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list')
  const [search, setSearch] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [filterBarber, setFilterBarber] = useState('all')
  const [filterStatus, setFilterStatus] = useState<'all' | AppointmentStatus>('all')
  const [calendarDate, setCalendarDate] = useState(() => format(new Date(), 'yyyy-MM-dd'))

  const [detailAppt, setDetailAppt] = useState<AppointmentRecord | null>(null)
  const [rescheduleAppt, setRescheduleAppt] = useState<AppointmentRecord | null>(null)
  const [resDate, setResDate] = useState('')
  const [resBarberId, setResBarberId] = useState('')
  const [resStartMinute, setResStartMinute] = useState<number | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [modalError, setModalError] = useState<string | null>(null)

  // Manual walk-in booking modal
  const [walkInOpen, setWalkInOpen] = useState(false)
  const [walkServiceId, setWalkServiceId] = useState(services[0]?.id ?? '')
  const [walkBarberId, setWalkBarberId] = useState(barbers[0]?.id ?? '')
  const [walkDate, setWalkDate] = useState(() => format(new Date(), 'yyyy-MM-dd'))
  const [walkStartMinute, setWalkStartMinute] = useState<number>(480)
  const [walkName, setWalkName] = useState('')
  const [walkPhone, setWalkPhone] = useState('')
  const [walkNotes, setWalkNotes] = useState('')

  // Quick Log Sale modal from appointment
  const [saleAppt, setSaleAppt] = useState<AppointmentRecord | null>(null)
  const [saleAmount, setSaleAmount] = useState('150')
  const [saleMethod, setSaleMethod] = useState<PaymentMethod>('cash')

  const resolvedWalkServiceId = services.some((s) => s.id === walkServiceId)
    ? walkServiceId
    : (services[0]?.id ?? '')
  const resolvedWalkBarberId =
    walkBarberId === '' || barbers.some((b) => b.id === walkBarberId)
      ? walkBarberId
      : (barbers[0]?.id ?? '')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return appointments
      .filter((a) => {
        if (filterDate && a.appointmentDate !== filterDate) return false
        if (filterBarber !== 'all' && a.barberId !== filterBarber) return false
        if (filterStatus !== 'all' && a.status !== filterStatus) return false
        if (q) {
          const hay = `${a.bookingReference} ${a.customerName} ${a.customerPhone} ${a.barberName} ${a.serviceName}`.toLowerCase()
          if (!hay.includes(q)) return false
        }
        return true
      })
      .sort((a, b) =>
        a.appointmentDate === b.appointmentDate
          ? a.startMinute - b.startMinute
          : b.appointmentDate.localeCompare(a.appointmentDate)
      )
  }, [appointments, search, filterDate, filterBarber, filterStatus])

  const calendarAppointments = useMemo(
    () =>
      appointments
        .filter((a) => a.appointmentDate === calendarDate)
        .sort((a, b) => a.startMinute - b.startMinute),
    [appointments, calendarDate]
  )

  const handleStatusChange = async (id: string, status: AppointmentStatus) => {
    setBusyId(id)
    try {
      await studioRepository.updateAppointmentStatus(id, status)
      onRefresh()
    } finally {
      setBusyId(null)
    }
  }

  const openReschedule = (appt: AppointmentRecord) => {
    setRescheduleAppt(appt)
    setResDate(appt.appointmentDate)
    setResBarberId(appt.barberId)
    setResStartMinute(appt.startMinute)
    setModalError(null)
  }

  const rescheduleAvailableSlots = useMemo(() => {
    if (!rescheduleAppt || !resDate) return []
    const svc = services.find((s) => s.id === rescheduleAppt.serviceId) ?? services[0]
    if (!svc) return []
    const occupied = appointments
      .filter(
        (a) =>
          a.id !== rescheduleAppt.id &&
          a.appointmentDate === resDate &&
          a.status !== 'cancelled' &&
          a.status !== 'no_show'
      )
      .map((a) => ({
        barberId: a.barberId,
        startMinute: a.startMinute,
        endMinute: a.endMinute,
        bufferMinutes: a.bufferMinutes,
      }))
    return generateDayTimeSlots({
      dateStr: resDate,
      service: svc,
      selectedBarberId: resBarberId || rescheduleAppt.barberId,
      barbers,
      settings,
      holidays,
      occupiedSlots: occupied,
    }).slots
  }, [rescheduleAppt, resDate, resBarberId, appointments, services, barbers, settings, holidays])

  const submitReschedule = async () => {
    if (!rescheduleAppt || resStartMinute === null) return
    setModalError(null)
    setBusyId(rescheduleAppt.id)
    try {
      await studioRepository.rescheduleAppointmentAdmin(
        rescheduleAppt.id,
        resDate,
        resStartMinute,
        resBarberId
      )
      setRescheduleAppt(null)
      onRefresh()
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Reschedule failed.')
    } finally {
      setBusyId(null)
    }
  }

  const submitWalkIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setModalError(null)
    if (!walkName.trim() || !walkPhone.trim()) {
      setModalError('Customer name and phone are required.')
      return
    }
    setBusyId('walkin')
    try {
      await studioRepository.createBooking({
        serviceId: resolvedWalkServiceId,
        barberId: resolvedWalkBarberId || null,
        appointmentDate: walkDate,
        startMinute: walkStartMinute,
        customerName: walkName,
        customerPhone: walkPhone,
        notes: walkNotes || 'Added via Admin Desk',
      })
      setWalkInOpen(false)
      setWalkName('')
      setWalkPhone('')
      setWalkNotes('')
      onRefresh()
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Could not add appointment.')
    } finally {
      setBusyId(null)
    }
  }

  const submitLogSale = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!saleAppt) return
    const num = Number(saleAmount)
    if (!Number.isFinite(num) || num <= 0) {
      setModalError('Enter a valid amount in BDT.')
      return
    }
    setBusyId(saleAppt.id)
    setModalError(null)
    try {
      await studioRepository.addIncomeEntry({
        entryDate: saleAppt.appointmentDate,
        source: 'appointment',
        category: saleAppt.serviceName,
        barberId: saleAppt.barberId,
        barberName: saleAppt.barberName,
        appointmentId: saleAppt.id,
        customerName: saleAppt.customerName,
        amountBdt: num,
        paymentMethod: saleMethod,
        notes: `Serial ${saleAppt.bookingReference}`,
      })
      if (saleAppt.status !== 'completed') {
        await studioRepository.updateAppointmentStatus(saleAppt.id, 'completed')
      }
      setSaleAppt(null)
      onRefresh()
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Could not log income.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-grotesk text-xs font-semibold uppercase cursor-pointer',
              viewMode === 'list'
                ? 'bg-[#D4FF3F] text-[#141413]'
                : 'border border-[#F4EFE6]/15 text-[#A8A29E] hover:text-[#FAF7F2]'
            )}
          >
            <List className="h-3.5 w-3.5" />
            List View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-grotesk text-xs font-semibold uppercase cursor-pointer',
              viewMode === 'calendar'
                ? 'bg-[#D4FF3F] text-[#141413]'
                : 'border border-[#F4EFE6]/15 text-[#A8A29E] hover:text-[#FAF7F2]'
            )}
          >
            <Calendar className="h-3.5 w-3.5" />
            Barber Schedule View
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setModalError(null)
            setWalkInOpen(true)
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#C45D3E] px-4 py-2 font-grotesk text-xs font-bold tracking-[0.12em] text-[#FAF7F2] uppercase hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Walk-In / Booking
        </button>
      </div>

      {viewMode === 'list' ? (
        <>
          {/* Filters */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A8A29E]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, name, phone…"
                className="w-full rounded-xl border border-[#F4EFE6]/12 bg-[#141413] py-2.5 pr-3 pl-10 text-xs text-[#FAF7F2] placeholder-[#A8A29E]/60 focus:border-[#D4FF3F] focus:outline-none"
              />
            </div>

            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full rounded-xl border border-[#F4EFE6]/12 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2] focus:border-[#D4FF3F] focus:outline-none"
            />

            <select
              value={filterBarber}
              onChange={(e) => setFilterBarber(e.target.value)}
              className="w-full rounded-xl border border-[#F4EFE6]/12 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2] focus:border-[#D4FF3F] focus:outline-none"
            >
              <option value="all">All Barbers</option>
              {barbers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as 'all' | AppointmentStatus)}
              className="w-full rounded-xl border border-[#F4EFE6]/12 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2] focus:border-[#D4FF3F] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st.replace('_', ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          {/* MOBILE NATIVE TAP CARDS (Zero Horizontal Scroll!) */}
          <div className="space-y-3 md:hidden">
            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-8 text-center text-xs text-[#A8A29E]">
                No appointments match your current filters.
              </div>
            ) : (
              filtered.map((appt) => (
                <div
                  key={appt.id}
                  className="rounded-2xl border border-[#F4EFE6]/12 bg-[#1A1917] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C45D3E]/20 font-clash text-sm font-bold text-[#DA7859]">
                        #{String(appt.serialNumber).padStart(2, '0')}
                      </span>
                      <div>
                        <p className="font-semibold text-[#FAF7F2]">{appt.customerName}</p>
                        <p className="font-grotesk text-[11px] text-[#93A88E]">
                          {appt.bookingReference}
                        </p>
                      </div>
                    </div>

                    <select
                      disabled={busyId === appt.id}
                      value={appt.status}
                      onChange={(e) =>
                        handleStatusChange(appt.id, e.target.value as AppointmentStatus)
                      }
                      className={cn(
                        'rounded-full border px-2.5 py-1 font-grotesk text-[10px] font-bold uppercase focus:outline-none',
                        STATUS_BADGE[appt.status]
                      )}
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st} className="bg-[#141413] text-[#FAF7F2]">
                          {st.replace('_', ' ')}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#141413] p-3 text-xs">
                    <div>
                      <span className="text-[10px] uppercase text-[#A8A29E]">Service / Barber</span>
                      <p className="font-semibold text-[#FAF7F2]">{appt.serviceName}</p>
                      <p className="text-[11px] text-[#93A88E]">{appt.barberName}</p>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-[#A8A29E]">Date &amp; Time</span>
                      <p className="font-semibold text-[#FAF7F2]">
                        {format(parseISO(appt.appointmentDate), 'EEE, dd MMM')}
                      </p>
                      <p className="font-semibold text-[#D4FF3F]">
                        {minutesToTime12(appt.startMinute)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-4 gap-2">
                    <a
                      href={`tel:${appt.customerPhone}`}
                      className="flex items-center justify-center gap-1 rounded-xl border border-[#7A8E76]/35 bg-[#7A8E76]/12 py-2.5 font-grotesk text-[11px] font-bold text-[#93A88E] uppercase"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setModalError(null)
                        setSaleAmount('150')
                        setSaleMethod('cash')
                        setSaleAppt(appt)
                      }}
                      className="flex items-center justify-center gap-1 rounded-xl border border-[#D4FF3F]/35 bg-[#D4FF3F]/12 py-2.5 font-grotesk text-[11px] font-bold text-[#D4FF3F] uppercase cursor-pointer"
                    >
                      <Banknote className="h-3.5 w-3.5" />
                      Log ৳
                    </button>
                    <button
                      type="button"
                      onClick={() => openReschedule(appt)}
                      className="flex items-center justify-center gap-1 rounded-xl border border-[#F4EFE6]/15 bg-[#141413] py-2.5 font-grotesk text-[11px] font-semibold text-[#FAF7F2] uppercase cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Move
                    </button>
                    <button
                      type="button"
                      onClick={() => setDetailAppt(appt)}
                      className="flex items-center justify-center gap-1 rounded-xl border border-[#F4EFE6]/15 bg-[#141413] py-2.5 font-grotesk text-[11px] font-semibold text-[#FAF7F2] uppercase cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Info
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* DESKTOP TABLE */}
          <div className="hidden overflow-x-auto rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] md:block">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-[#F4EFE6]/10 bg-[#141413] font-grotesk text-[10px] tracking-[0.16em] text-[#93A88E] uppercase">
                <tr>
                  <th className="px-4 py-3.5">Serial / ID</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Service &amp; Barber</th>
                  <th className="px-4 py-3.5">Date &amp; Time</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EFE6]/8">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-[#A8A29E]">
                      No appointments match your current filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((appt) => (
                    <tr key={appt.id} className="hover:bg-[#141413]/50">
                      <td className="px-4 py-3.5">
                        <span className="inline-block rounded-md bg-[#C45D3E]/20 px-2 py-0.5 font-grotesk font-bold text-[#DA7859]">
                          #{String(appt.serialNumber).padStart(2, '0')}
                        </span>
                        <div className="mt-1 font-grotesk font-semibold text-[#FAF7F2]">
                          {appt.bookingReference}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-[#FAF7F2]">{appt.customerName}</div>
                        <div className="text-[#A8A29E]">{appt.customerPhone}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-[#FAF7F2]">{appt.serviceName}</div>
                        <div className="text-[#93A88E]">{appt.barberName}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-[#FAF7F2]">
                          {format(parseISO(appt.appointmentDate), 'EEE, dd MMM yyyy')}
                        </div>
                        <div className="text-[#D4FF3F]">
                          {minutesToTime12(appt.startMinute)} – {minutesToTime12(appt.endMinute)}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          disabled={busyId === appt.id}
                          value={appt.status}
                          onChange={(e) =>
                            handleStatusChange(appt.id, e.target.value as AppointmentStatus)
                          }
                          className={cn(
                            'rounded-full border px-2.5 py-1 font-grotesk text-[10px] font-bold uppercase focus:outline-none cursor-pointer',
                            STATUS_BADGE[appt.status]
                          )}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st} className="bg-[#141413] text-[#FAF7F2]">
                              {st.replace('_', ' ')}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setModalError(null)
                              setSaleAmount('150')
                              setSaleMethod('cash')
                              setSaleAppt(appt)
                            }}
                            title="Log payment into Income Ledger"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D4FF3F]/35 bg-[#D4FF3F]/10 px-2 py-1 font-grotesk text-[10px] font-bold text-[#D4FF3F] uppercase hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
                          >
                            <Banknote className="h-3 w-3" />
                            Log ৳
                          </button>
                          <button
                            type="button"
                            onClick={() => setDetailAppt(appt)}
                            title="View customer details"
                            className="rounded-lg border border-[#F4EFE6]/15 p-1.5 text-[#F4EFE6] hover:border-[#D4FF3F] hover:text-[#D4FF3F] cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openReschedule(appt)}
                            title="Reschedule appointment"
                            className="rounded-lg border border-[#F4EFE6]/15 p-1.5 text-[#F4EFE6] hover:border-[#C45D3E] hover:text-[#DA7859] cursor-pointer"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        /* ===================== BARBER DAY SCHEDULE / CALENDAR VIEW ===================== */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-4">
            <div className="flex items-center gap-3">
              <label className="font-grotesk text-xs font-semibold uppercase text-[#93A88E]">
                Schedule Date:
              </label>
              <input
                type="date"
                value={calendarDate}
                onChange={(e) => setCalendarDate(e.target.value)}
                className="rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>
            <span className="text-xs text-[#A8A29E]">
              {calendarAppointments.length} serials scheduled on{' '}
              {format(parseISO(calendarDate), 'EEEE, dd MMM yyyy')}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {barbers.map((barber) => {
              const barberAppts = calendarAppointments.filter((a) => a.barberId === barber.id)
              return (
                <div
                  key={barber.id}
                  className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5"
                >
                  <div className="flex items-center gap-3 border-b border-[#F4EFE6]/10 pb-4">
                    <img
                      src={barber.photoUrl}
                      alt={barber.name}
                      className="h-11 w-11 rounded-full object-cover object-top"
                    />
                    <div>
                      <h3 className="font-clash text-lg font-semibold text-[#FAF7F2]">
                        {barber.name}
                      </h3>
                      <p className="text-xs text-[#93A88E]">
                        {barberAppts.length} bookings · {barber.startTime} – {barber.endTime}
                      </p>
                    </div>
                  </div>

                  {barberAppts.length === 0 ? (
                    <p className="py-8 text-center text-xs text-[#A8A29E]">
                      All chairs open for {barber.name} on this date.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-2.5">
                      {barberAppts.map((appt) => (
                        <div
                          key={appt.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#F4EFE6]/10 bg-[#141413] p-3"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-grotesk text-xs font-bold text-[#D4FF3F]">
                                {minutesToTime12(appt.startMinute)}
                              </span>
                              <span className="text-xs font-semibold text-[#FAF7F2]">
                                #{String(appt.serialNumber).padStart(2, '0')} · {appt.customerName}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-[#A8A29E]">
                              {appt.serviceName} · {appt.customerPhone}
                            </p>
                          </div>
                          <span
                            className={cn(
                              'rounded-full border px-2 py-0.5 font-grotesk text-[10px] font-bold uppercase',
                              STATUS_BADGE[appt.status]
                            )}
                          >
                            {appt.status.replace('_', ' ')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* CUSTOMER DETAIL MODAL */}
      {detailAppt && (
        <div
          onClick={() => setDetailAppt(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0D]/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#F4EFE6]/15 bg-[#1A1917] p-6"
          >
            <div className="flex items-center justify-between border-b border-[#F4EFE6]/10 pb-3">
              <h3 className="font-clash text-xl font-semibold">Appointment Details</h3>
              <button type="button" onClick={() => setDetailAppt(null)} className="cursor-pointer">
                <X className="h-4 w-4 text-[#A8A29E]" />
              </button>
            </div>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#A8A29E]">Booking ID</dt>
                <dd className="font-grotesk font-bold text-[#D4FF3F]">
                  {detailAppt.bookingReference}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#A8A29E]">Serial</dt>
                <dd className="font-semibold">#{String(detailAppt.serialNumber).padStart(2, '0')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#A8A29E]">Customer</dt>
                <dd className="font-semibold">{detailAppt.customerName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#A8A29E]">Phone</dt>
                <dd className="font-semibold">{detailAppt.customerPhone}</dd>
              </div>
              {detailAppt.customerEmail && (
                <div className="flex justify-between">
                  <dt className="text-[#A8A29E]">Email</dt>
                  <dd>{detailAppt.customerEmail}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#A8A29E]">Barber</dt>
                <dd className="font-semibold">{detailAppt.barberName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#A8A29E]">Service</dt>
                <dd className="font-semibold">{detailAppt.serviceName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#A8A29E]">Schedule</dt>
                <dd>
                  {detailAppt.appointmentDate} · {minutesToTime12(detailAppt.startMinute)}
                </dd>
              </div>
              {detailAppt.notes && (
                <div className="rounded-xl bg-[#141413] p-3 text-xs text-[#F4EFE6]/85">
                  <span className="block font-grotesk text-[10px] uppercase text-[#93A88E]">
                    Customer Notes
                  </span>
                  {detailAppt.notes}
                </div>
              )}
            </dl>
          </div>
        </div>
      )}

      {/* RESCHEDULE MODAL */}
      {rescheduleAppt && (
        <div
          onClick={() => setRescheduleAppt(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0D]/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#F4EFE6]/15 bg-[#1A1917] p-6"
          >
            <div className="flex items-center justify-between border-b border-[#F4EFE6]/10 pb-3">
              <h3 className="font-clash text-xl font-semibold">
                Reschedule {rescheduleAppt.bookingReference}
              </h3>
              <button
                type="button"
                onClick={() => setRescheduleAppt(null)}
                className="cursor-pointer"
              >
                <X className="h-4 w-4 text-[#A8A29E]" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#A8A29E]">Date</label>
                  <input
                    type="date"
                    value={resDate}
                    onChange={(e) => setResDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#A8A29E]">Barber</label>
                  <select
                    value={resBarberId}
                    onChange={(e) => setResBarberId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                  >
                    {barbers.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs text-[#A8A29E]">Available Time Slots</label>
                <div className="mt-2 grid max-h-48 grid-cols-4 gap-2 overflow-y-auto">
                  {rescheduleAvailableSlots.map((slot) => (
                    <button
                      key={slot.startMinute}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setResStartMinute(slot.startMinute)}
                      className={cn(
                        'rounded-lg border py-1.5 font-grotesk text-[11px] font-semibold',
                        !slot.available
                          ? 'border-[#F4EFE6]/8 text-[#A8A29E]/35 line-through cursor-not-allowed'
                          : resStartMinute === slot.startMinute
                            ? 'border-[#D4FF3F] bg-[#D4FF3F] text-[#141413] cursor-pointer'
                            : 'border-[#F4EFE6]/15 bg-[#141413] text-[#F4EFE6] cursor-pointer'
                      )}
                    >
                      {slot.label}
                    </button>
                  ))}
                </div>
              </div>

              {modalError && <p className="text-xs text-[#DA7859]">{modalError}</p>}

              <button
                type="button"
                disabled={busyId === rescheduleAppt.id}
                onClick={submitReschedule}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C45D3E] py-3 font-grotesk text-xs font-bold uppercase text-[#FAF7F2] hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
              >
                <Check className="h-4 w-4" />
                Save New Slot
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MANUAL WALK-IN BOOKING MODAL */}
      {walkInOpen && (
        <div
          onClick={() => setWalkInOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0D]/80 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={submitWalkIn}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[#F4EFE6]/15 bg-[#1A1917] p-6"
          >
            <div className="flex items-center justify-between border-b border-[#F4EFE6]/10 pb-3">
              <h3 className="font-clash text-xl font-semibold">Add Walk-In / Phone Booking</h3>
              <button type="button" onClick={() => setWalkInOpen(false)} className="cursor-pointer">
                <X className="h-4 w-4 text-[#A8A29E]" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#A8A29E]">Service</label>
                <select
                  value={resolvedWalkServiceId}
                  onChange={(e) => setWalkServiceId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                >
                  {services.filter((s) => s.isActive).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-[#A8A29E]">Barber</label>
                <select
                  value={resolvedWalkBarberId}
                  onChange={(e) => setWalkBarberId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                >
                  <option value="">Any Available</option>
                  {barbers.filter((b) => b.isActive).map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#A8A29E]">Date</label>
                <input
                  type="date"
                  value={walkDate}
                  onChange={(e) => setWalkDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                />
              </div>
              <div>
                <label className="text-xs text-[#A8A29E]">Start Time</label>
                <select
                  value={walkStartMinute}
                  onChange={(e) => setWalkStartMinute(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                >
                  {Array.from({ length: 28 }, (_, i) => 480 + i * 30).map((m) => (
                    <option key={m} value={m}>
                      {minutesToTime12(m)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#A8A29E]">Customer Name *</label>
                <input
                  type="text"
                  value={walkName}
                  onChange={(e) => setWalkName(e.target.value)}
                  placeholder="Client name"
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                />
              </div>
              <div>
                <label className="text-xs text-[#A8A29E]">Phone *</label>
                <input
                  type="tel"
                  value={walkPhone}
                  onChange={(e) => setWalkPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-[#A8A29E]">Notes</label>
              <input
                type="text"
                value={walkNotes}
                onChange={(e) => setWalkNotes(e.target.value)}
                placeholder="Optional note"
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>

            {modalError && <p className="text-xs text-[#DA7859]">{modalError}</p>}

            <button
              type="submit"
              disabled={busyId === 'walkin'}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C45D3E] py-3 font-grotesk text-xs font-bold uppercase text-[#FAF7F2] hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
            >
              <Clock className="h-4 w-4" />
              Create Serial Booking
            </button>
          </form>
        </div>
      )}

      {/* LOG PAYMENT INTO INCOME LEDGER MODAL */}
      {saleAppt && (
        <div
          onClick={() => setSaleAppt(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0D]/80 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={submitLogSale}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-4 rounded-2xl border border-[#D4FF3F]/30 bg-[#1A1917] p-6"
          >
            <div className="flex items-center justify-between border-b border-[#F4EFE6]/10 pb-3">
              <div>
                <h3 className="font-clash text-xl font-semibold">Log Payment Received</h3>
                <p className="text-xs text-[#93A88E]">
                  {saleAppt.customerName} · {saleAppt.serviceName} ({saleAppt.barberName})
                </p>
              </div>
              <button type="button" onClick={() => setSaleAppt(null)} className="cursor-pointer">
                <X className="h-4 w-4 text-[#A8A29E]" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#A8A29E]">Amount Paid (BDT) *</label>
                <input
                  type="number"
                  min={1}
                  value={saleAmount}
                  onChange={(e) => setSaleAmount(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 font-grotesk text-base font-bold text-[#D4FF3F]"
                />
              </div>
              <div>
                <label className="text-xs text-[#A8A29E]">Payment Method</label>
                <select
                  value={saleMethod}
                  onChange={(e) => setSaleMethod(e.target.value as PaymentMethod)}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm.value} value={pm.value}>
                      {pm.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {modalError && <p className="text-xs text-[#DA7859]">{modalError}</p>}

            <button
              type="submit"
              disabled={busyId === saleAppt.id}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D4FF3F] py-3 font-grotesk text-xs font-bold uppercase text-[#141413] cursor-pointer"
            >
              <Banknote className="h-4 w-4" />
              Save Income &amp; Mark Completed
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
