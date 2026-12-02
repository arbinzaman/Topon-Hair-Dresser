import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/i18n/LanguageContext'
import { DEMO_SAMPLE_LOOKUP } from '@/data/demoSeedData'
import {
  DEFAULT_BUSINESS_SETTINGS,
  INITIAL_BARBERS,
  INITIAL_HOLIDAYS,
  INITIAL_SERVICES,
} from '@/data/studioPreviewData'
import {
  useInvalidateStudio,
  useOccupiedSlots,
  useStudioBarbers,
  useStudioHolidays,
  useStudioServices,
  useStudioSettings,
} from '@/hooks/useStudioData'
import { studioRepository } from '@/services/studioRepository'
import type { AppointmentRecord, AppointmentStatus } from '@/types'
import {
  generateDayTimeSlots,
  getFirstOpenDateStr,
  getNextBookableDates,
  minutesToTime12,
} from '@/utils/slotEngine'
import { cn } from '@/utils/cn'

const STATUS_META: Record<AppointmentStatus, { label: string; color: string }> = {
  pending: { label: 'Pending Confirmation', color: 'bg-amber-500/15 text-amber-300 border-amber-500/35' },
  confirmed: { label: 'Confirmed', color: 'bg-[#D4FF3F]/15 text-[#D4FF3F] border-[#D4FF3F]/35' },
  in_progress: { label: 'In Chair Now', color: 'bg-sky-500/15 text-sky-300 border-sky-500/35' },
  completed: { label: 'Completed', color: 'bg-[#7A8E76]/20 text-[#93A88E] border-[#7A8E76]/40' },
  cancelled: { label: 'Cancelled', color: 'bg-rose-500/15 text-rose-300 border-rose-500/35' },
  no_show: { label: 'No Show', color: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/35' },
}

export function TrackBookingPage() {
  const { tr } = useLanguage()
  const [searchParams] = useSearchParams()
  const invalidateStudio = useInvalidateStudio()

  const { data: settings = DEFAULT_BUSINESS_SETTINGS } = useStudioSettings()
  const { data: services = INITIAL_SERVICES } = useStudioServices()
  const { data: barbers = INITIAL_BARBERS } = useStudioBarbers()
  const { data: holidays = INITIAL_HOLIDAYS } = useStudioHolidays()

  const [bookingRef, setBookingRef] = useState(searchParams.get('ref') ?? '')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [booking, setBooking] = useState<AppointmentRecord | null>(null)

  // Reschedule state
  const [rescheduleOpen, setRescheduleOpen] = useState(false)
  const [newDate, setNewDate] = useState(() => getFirstOpenDateStr(settings, holidays))
  const [newStartMinute, setNewStartMinute] = useState<number | null>(null)
  const [actionBusy, setActionBusy] = useState(false)

  const bookableDates = useMemo(
    () => getNextBookableDates(settings, holidays),
    [settings, holidays]
  )

  const { data: occupiedSlots = [] } = useOccupiedSlots(
    newDate,
    booking?.barberId ?? null,
    rescheduleOpen && Boolean(booking)
  )

  const rescheduleSlots = useMemo(() => {
    if (!booking) return { isClosedDay: false, slots: [] }
    const service =
      services.find((s) => s.id === booking.serviceId) ?? {
        id: booking.serviceId,
        name: booking.serviceName,
        slug: 'service',
        category: 'haircut' as const,
        description: '',
        durationMinutes: booking.durationMinutes,
        priceBdt: 0,
        imageUrl: '',
        isActive: true,
        isBookingOption: true,
      }
    return generateDayTimeSlots({
      dateStr: newDate,
      service,
      selectedBarberId: booking.barberId,
      barbers,
      settings,
      holidays,
      occupiedSlots,
    })
  }, [booking, newDate, services, barbers, settings, holidays, occupiedSlots])

  const runLookup = async (refValue: string, phoneValue: string) => {
    setError(null)
    setFeedback(null)
    setRescheduleOpen(false)

    if (!refValue.trim() || !phoneValue.trim()) {
      setError('Enter both your Booking ID and Phone Number to look up your serial.')
      return
    }

    setLoading(true)
    try {
      const found = await studioRepository.lookupCustomerBooking(refValue, phoneValue)
      if (!found) {
        setBooking(null)
        setError('No matching booking found. Check your Booking ID (e.g. TOPON-2026-0001) and Phone Number.')
      } else {
        setBooking(found)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lookup failed.')
    } finally {
      setLoading(false)
    }
  }

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault()
    await runLookup(bookingRef, phone)
  }

  const handleTrySampleSerial = async () => {
    setBookingRef(DEMO_SAMPLE_LOOKUP.bookingReference)
    setPhone(DEMO_SAMPLE_LOOKUP.phone)
    await runLookup(DEMO_SAMPLE_LOOKUP.bookingReference, DEMO_SAMPLE_LOOKUP.phone)
  }

  const handleCancel = async () => {
    if (!booking) return
    if (!window.confirm(`Cancel appointment ${booking.bookingReference}?`)) return
    setActionBusy(true)
    setError(null)
    try {
      await studioRepository.cancelCustomerBooking(booking.bookingReference, phone)
      setBooking({ ...booking, status: 'cancelled' })
      setFeedback('Your booking has been cancelled and the chair slot is released.')
      invalidateStudio()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cancellation failed.')
    } finally {
      setActionBusy(false)
    }
  }

  const handleRescheduleConfirm = async () => {
    if (!booking || newStartMinute === null) return
    setActionBusy(true)
    setError(null)
    try {
      const updated = await studioRepository.rescheduleCustomerBooking({
        bookingReference: booking.bookingReference,
        phone,
        newDate,
        newStartMinute,
      })
      setBooking(updated)
      setRescheduleOpen(false)
      setNewStartMinute(null)
      setFeedback('Appointment rescheduled successfully! Your new serial has been updated.')
      invalidateStudio()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reschedule failed.')
    } finally {
      setActionBusy(false)
    }
  }

  const canModify = booking && (booking.status === 'pending' || booking.status === 'confirmed')

  return (
    <div className="min-h-screen bg-[#141413] text-[#F4EFE6]">
      <header className="sticky top-0 z-40 border-b border-[#F4EFE6]/10 bg-[#141413]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F4EFE6]/15 bg-[#1C1B19] text-[#F4EFE6] hover:border-[#C45D3E]"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <p className="font-display text-sm font-bold tracking-[0.14em]">TOPON HAIR DRESSER</p>
              <p className="font-grotesk text-[10px] tracking-[0.18em] text-[#93A88E] uppercase">
                Customer Serial Lookup
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle compact />
            <Link
              to="/book"
              className="rounded-full bg-[#C45D3E] px-4 py-2 font-grotesk text-[11px] font-bold tracking-[0.12em] text-[#FAF7F2] uppercase hover:bg-[#D4FF3F] hover:text-[#141413]"
            >
              {tr('New Booking', 'নতুন বুকিং')}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className="rounded-[26px] border border-[#F4EFE6]/12 bg-[#1A1917] p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#7A8E76]/35 bg-[#7A8E76]/12 px-3 py-1 font-grotesk text-[10px] font-semibold tracking-[0.16em] text-[#93A88E] uppercase">
            <ShieldCheck className="h-3.5 w-3.5 text-[#D4FF3F]" />
            Private Lookup · Booking ID + Phone Required
          </div>
          <h1 className="mt-3 font-clash text-3xl font-semibold text-[#FAF7F2]">
            {tr('Track Your Serial', 'আপনার সিরিয়াল ট্র্যাক করুন')}
          </h1>
          <p className="mt-1.5 text-sm text-[#A8A29E]">
            {tr(
              "Check live appointment status, reschedule your slot, or cancel without exposing anyone else's personal details.",
              'বুকিং আইডি ও মোবাইল নম্বর দিয়ে আপনার সিরিয়ালের অবস্থা দেখুন, সময় পরিবর্তন করুন অথবা বাতিল করুন।'
            )}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D4FF3F]/25 bg-[#141413] px-4 py-3">
            <div className="text-xs text-[#A8A29E]">
              <span className="font-semibold text-[#D4FF3F]">
                {tr('Demo Sample:', 'ডেমো স্যাম্পল:')}
              </span>{' '}
              <span className="font-grotesk text-[#FAF7F2]">{DEMO_SAMPLE_LOOKUP.bookingReference}</span>{' '}
              · <span className="font-grotesk text-[#FAF7F2]">{DEMO_SAMPLE_LOOKUP.phone}</span>
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={handleTrySampleSerial}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#D4FF3F] px-3.5 py-1.5 font-grotesk text-[10px] font-extrabold tracking-wider text-[#141413] uppercase transition-transform active:scale-95 cursor-pointer"
            >
              <Sparkles className="h-3 w-3" />
              {tr('Try Sample Serial', 'স্যাম্পল সিরিয়াল দেখুন')}
            </button>
          </div>

          <form onSubmit={handleLookup} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="bookingRef"
                  className="block font-grotesk text-xs font-semibold tracking-[0.12em] text-[#F4EFE6]/85 uppercase"
                >
                  Booking ID
                </label>
                <input
                  id="bookingRef"
                  type="text"
                  value={bookingRef}
                  onChange={(e) => setBookingRef(e.target.value)}
                  placeholder="TOPON-2026-0001"
                  className="mt-1.5 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-4 py-3 font-grotesk text-sm uppercase text-[#FAF7F2] placeholder-[#A8A29E]/50 focus:border-[#D4FF3F] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="lookupPhone"
                  className="block font-grotesk text-xs font-semibold tracking-[0.12em] text-[#F4EFE6]/85 uppercase"
                >
                  Phone Number
                </label>
                <input
                  id="lookupPhone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="mt-1.5 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-4 py-3 text-sm text-[#FAF7F2] placeholder-[#A8A29E]/50 focus:border-[#D4FF3F] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C45D3E] py-3.5 font-grotesk text-xs font-bold tracking-[0.14em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
            >
              <Search className="h-4 w-4" />
              {loading ? 'Searching…' : 'Find My Booking'}
            </button>
          </form>

          {error && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#C45D3E]/50 bg-[#C45D3E]/15 p-4 text-sm text-[#FAF7F2]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DA7859]" />
              <span>{error}</span>
            </div>
          )}

          {feedback && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#D4FF3F]/40 bg-[#D4FF3F]/10 p-4 text-sm text-[#D4FF3F]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          {booking && (
            <div className="mt-7 rounded-2xl border border-[#F4EFE6]/15 bg-[#141413] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F4EFE6]/10 pb-4">
                <div>
                  <p className="font-grotesk text-[10px] tracking-[0.18em] text-[#A8A29E] uppercase">
                    Booking Reference
                  </p>
                  <p className="mt-1 font-grotesk text-xl font-bold text-[#FAF7F2]">
                    {booking.bookingReference}
                  </p>
                  <span
                    className={cn(
                      'mt-2 inline-flex rounded-full border px-3 py-0.5 font-grotesk text-[11px] font-semibold uppercase',
                      STATUS_META[booking.status].color
                    )}
                  >
                    {STATUS_META[booking.status].label}
                  </span>
                </div>

                <div className="rounded-xl bg-[#C45D3E] px-4 py-2 text-center">
                  <p className="font-grotesk text-[10px] uppercase text-[#FAF7F2]/80">Serial</p>
                  <p className="font-clash text-2xl font-bold text-[#FAF7F2]">
                    #{String(booking.serialNumber).padStart(2, '0')}
                  </p>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="font-grotesk text-[10px] uppercase text-[#A8A29E]">Customer</dt>
                  <dd className="mt-1 font-semibold">{booking.customerName}</dd>
                </div>
                <div>
                  <dt className="font-grotesk text-[10px] uppercase text-[#A8A29E]">Service</dt>
                  <dd className="mt-1 font-semibold">{booking.serviceName}</dd>
                </div>
                <div>
                  <dt className="font-grotesk text-[10px] uppercase text-[#A8A29E]">Barber</dt>
                  <dd className="mt-1 font-semibold">{booking.barberName}</dd>
                </div>
                <div>
                  <dt className="font-grotesk text-[10px] uppercase text-[#A8A29E]">
                    Date &amp; Time
                  </dt>
                  <dd className="mt-1 font-semibold text-[#D4FF3F]">
                    {format(parseISO(booking.appointmentDate), 'EEE, dd MMM')} ·{' '}
                    {minutesToTime12(booking.startMinute)}
                  </dd>
                </div>
              </dl>

              {canModify && (
                <div className="mt-6 flex flex-wrap gap-3 border-t border-[#F4EFE6]/10 pt-5">
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => setRescheduleOpen((prev) => !prev)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#F4EFE6]/20 py-2.5 font-grotesk text-xs font-semibold tracking-[0.12em] uppercase hover:border-[#D4FF3F] hover:text-[#D4FF3F] cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Reschedule Slot
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={handleCancel}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/10 py-2.5 font-grotesk text-xs font-semibold tracking-[0.12em] text-rose-300 uppercase hover:bg-rose-500/25 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel Booking
                  </button>
                </div>
              )}

              {/* Reschedule Picker */}
              {rescheduleOpen && canModify && (
                <div className="mt-5 rounded-xl border border-[#F4EFE6]/15 bg-[#1A1917] p-4">
                  <p className="inline-flex items-center gap-1.5 font-grotesk text-xs font-semibold tracking-[0.14em] text-[#D4FF3F] uppercase">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Choose New Date &amp; Time for {booking.barberName}
                  </p>

                  <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
                    {bookableDates.map((d) => (
                      <button
                        key={d.dateStr}
                        type="button"
                        disabled={d.isClosed}
                        onClick={() => {
                          setNewDate(d.dateStr)
                          setNewStartMinute(null)
                        }}
                        className={cn(
                          'min-w-[68px] shrink-0 rounded-xl border px-2.5 py-2 text-center text-xs',
                          d.isClosed
                            ? 'border-[#F4EFE6]/8 text-[#A8A29E]/35 cursor-not-allowed'
                            : newDate === d.dateStr
                              ? 'border-[#D4FF3F] bg-[#D4FF3F] text-[#141413] font-bold cursor-pointer'
                              : 'border-[#F4EFE6]/15 bg-[#141413] text-[#F4EFE6] cursor-pointer'
                        )}
                      >
                        <div>{d.dayShort}</div>
                        <div className="font-clash text-base font-bold">{d.dayNum}</div>
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {rescheduleSlots.slots
                      .filter((s) => s.available)
                      .map((slot) => (
                        <button
                          key={slot.startMinute}
                          type="button"
                          onClick={() => setNewStartMinute(slot.startMinute)}
                          className={cn(
                            'inline-flex items-center justify-center gap-1 rounded-lg border py-2 font-grotesk text-xs font-semibold cursor-pointer',
                            newStartMinute === slot.startMinute
                              ? 'border-[#C45D3E] bg-[#C45D3E] text-[#FAF7F2]'
                              : 'border-[#F4EFE6]/15 bg-[#141413] text-[#F4EFE6] hover:border-[#D4FF3F]'
                          )}
                        >
                          <Clock className="h-3 w-3" />
                          {slot.label}
                        </button>
                      ))}
                  </div>

                  <button
                    type="button"
                    disabled={actionBusy || newStartMinute === null}
                    onClick={handleRescheduleConfirm}
                    className="mt-4 w-full rounded-full bg-[#D4FF3F] py-2.5 font-grotesk text-xs font-bold tracking-[0.14em] text-[#141413] uppercase disabled:opacity-40 cursor-pointer"
                  >
                    {actionBusy ? 'Updating…' : 'Confirm New Slot'}
                  </button>
                </div>
              )}

              <p className="mt-5 text-xs text-[#A8A29E]">{settings.cancellationPolicy}</p>
            </div>
          )}
        </div>
        <footer className="mt-8 text-center text-[11px] text-[#A8A29E]">
          Powered by{' '}
          <a
            href="https://dokaan.vercel.app/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-[#D4FF3F] hover:underline"
          >
            Dokaan ERP — Salon Module
          </a>{' '}
          · © Made by{' '}
          <a
            href="https://arbin.vercel.app/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-[#FAF7F2] underline decoration-[#C45D3E] underline-offset-2 hover:text-[#D4FF3F]"
          >
            Arbin Zaman
          </a>
        </footer>
      </main>
    </div>
  )
}
