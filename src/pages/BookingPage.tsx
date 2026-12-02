import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format, parseISO } from 'date-fns'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MessageCircle,
  QrCode,
  Scissors,
  Search,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react'
import { LanguageToggle } from '@/components/LanguageToggle'
import {
  localizeBarberName,
  localizeDayShort,
  localizeServiceName,
  useLanguage,
} from '@/i18n/LanguageContext'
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
import type { AppointmentRecord } from '@/types'
import {
  generateDayTimeSlots,
  getFirstOpenDateStr,
  getNextBookableDates,
  minutesToTime12,
} from '@/utils/slotEngine'
import { formatDuration } from '@/utils/format'
import { cn } from '@/utils/cn'

const bookingFormSchema = z.object({
  customerName: z.string().trim().min(2, 'Please enter your name (at least 2 characters).'),
  customerPhone: z
    .string()
    .trim()
    .min(10, 'Please enter a valid mobile number (e.g. 017XXXXXXXX).')
    .max(20, 'Phone number is too long.'),
  customerEmail: z
    .string()
    .trim()
    .email('Enter a valid email or leave blank.')
    .optional()
    .or(z.literal('')),
  notes: z.string().trim().max(240, 'Keep notes under 240 characters.').optional(),
})

type BookingFormValues = z.infer<typeof bookingFormSchema>

export function BookingPage() {
  const { tr, lang } = useLanguage()
  const [searchParams] = useSearchParams()
  const invalidateStudio = useInvalidateStudio()

  const { data: settings = DEFAULT_BUSINESS_SETTINGS } = useStudioSettings()
  const { data: allServices = INITIAL_SERVICES } = useStudioServices()
  const { data: allBarbers = INITIAL_BARBERS } = useStudioBarbers()
  const { data: holidays = INITIAL_HOLIDAYS } = useStudioHolidays()

  // Strictly Haircut, Shave, Haircut & Shave — NO PRICING!
  const bookingServices = useMemo(() => {
    const filtered = allServices.filter((s) => s.isActive && s.isBookingOption)
    return filtered.length > 0 ? filtered : allServices.filter((s) => s.isActive).slice(0, 3)
  }, [allServices])

  const activeBarbers = useMemo(() => allBarbers.filter((b) => b.isActive), [allBarbers])

  const urlService = searchParams.get('service')
  const urlBarber = searchParams.get('barber')

  const [selectedServiceId, setSelectedServiceId] = useState<string>('')
  const [selectedBarberId, setSelectedBarberId] = useState<string | null>(urlBarber || null)
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getFirstOpenDateStr(settings, holidays)
  )
  const [selectedStartMinute, setSelectedStartMinute] = useState<number | null>(null)
  const [periodFilter, setPeriodFilter] = useState<'all' | 'morning' | 'afternoon' | 'evening'>('all')
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmedBooking, setConfirmedBooking] = useState<AppointmentRecord | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!bookingServices.length) return
    if (urlService && bookingServices.some((s) => s.id === urlService)) {
      setSelectedServiceId(urlService)
    } else if (!selectedServiceId || !bookingServices.some((s) => s.id === selectedServiceId)) {
      setSelectedServiceId(bookingServices[0].id)
    }
  }, [bookingServices, selectedServiceId, urlService])

  useEffect(() => {
    if (urlBarber && activeBarbers.some((b) => b.id === urlBarber)) {
      setSelectedBarberId(urlBarber)
    } else if (selectedBarberId && !activeBarbers.some((b) => b.id === selectedBarberId)) {
      setSelectedBarberId(null)
    }
  }, [activeBarbers, urlBarber, selectedBarberId])

  const selectedService =
    bookingServices.find((s) => s.id === selectedServiceId) ?? bookingServices[0]

  const bookableDates = useMemo(
    () => getNextBookableDates(settings, holidays),
    [settings, holidays]
  )

  const { data: occupiedSlots = [], isFetching: loadingSlots } = useOccupiedSlots(
    selectedDate,
    selectedBarberId,
    Boolean(selectedDate)
  )

  const slotResult = useMemo(() => {
    if (!selectedService) return { isClosedDay: false, slots: [] }
    return generateDayTimeSlots({
      dateStr: selectedDate,
      service: selectedService,
      selectedBarberId,
      barbers: activeBarbers,
      settings,
      holidays,
      occupiedSlots,
    })
  }, [selectedDate, selectedService, selectedBarberId, activeBarbers, settings, holidays, occupiedSlots])

  useEffect(() => {
    if (selectedStartMinute === null) return
    const stillValid = slotResult.slots.some(
      (s) => s.startMinute === selectedStartMinute && s.available
    )
    if (!stillValid) setSelectedStartMinute(null)
  }, [slotResult.slots, selectedStartMinute])

  const groupedSlots = useMemo(() => {
    return {
      morning: slotResult.slots.filter((s) => s.period === 'morning'),
      afternoon: slotResult.slots.filter((s) => s.period === 'afternoon'),
      evening: slotResult.slots.filter((s) => s.period === 'evening'),
    }
  }, [slotResult.slots])

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      notes: '',
    },
  })

  const onSubmit = async (values: BookingFormValues) => {
    setSubmitError(null)
    if (!selectedService) {
      setSubmitError(tr('Please choose a service first.', 'অনুগ্রহ করে প্রথমে একটি সার্ভিস বেছে নিন।'))
      return
    }
    if (selectedStartMinute === null) {
      setSubmitError(tr('Please tap an available time slot first.', 'অনুগ্রহ করে একটি খালি সময় বেছে নিন।'))
      return
    }

    setIsSubmitting(true)
    try {
      const created = await studioRepository.createBooking({
        serviceId: selectedService.id,
        barberId: selectedBarberId,
        appointmentDate: selectedDate,
        startMinute: selectedStartMinute,
        customerName: values.customerName,
        customerPhone: values.customerPhone,
        customerEmail: values.customerEmail || undefined,
        notes: values.notes || undefined,
      })
      invalidateStudio()
      setConfirmedBooking(created)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not complete booking.')
      invalidateStudio()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCopyRef = async (ref: string) => {
    try {
      await navigator.clipboard.writeText(ref)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  const handleStartAnother = () => {
    setConfirmedBooking(null)
    setSelectedStartMinute(null)
    setSubmitError(null)
    reset()
  }

  const whatsappNumber = settings.whatsapp.replace(/[^\d]/g, '')

  return (
    <div className="min-h-screen bg-[#141413] text-[#F4EFE6]">
      {/* Compact QR-Friendly Mobile-First Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#F4EFE6]/10 bg-[#141413]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              to="/"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F4EFE6]/15 bg-[#1C1B19] text-[#F4EFE6] transition-colors hover:border-[#C45D3E]"
              aria-label="Back to homepage"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <p className="font-display text-xs sm:text-sm font-bold tracking-[0.12em] text-[#FAF7F2]">
                {tr('TOPON HAIR DRESSER', 'তপন হেয়ার ড্রেসার')}
              </p>
              <p className="font-grotesk text-[10px] tracking-[0.14em] text-[#93A88E] uppercase">
                {tr("Men's Quick Serial Booking", 'দ্রুত সিরিয়াল বুকিং')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle compact />
            <Link
              to="/track"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F4EFE6]/15 px-3 py-1.5 font-grotesk text-[11px] font-semibold tracking-[0.08em] text-[#F4EFE6]/85 uppercase hover:border-[#D4FF3F] hover:text-[#D4FF3F]"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tr('Track Serial', 'সিরিয়াল দেখুন')}</span>
              <span className="sm:hidden">{tr('Track', 'ট্র্যাক')}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-3.5 py-5 pb-32 sm:px-6 sm:py-10 sm:pb-24">
        {confirmedBooking ? (
          /* ===================== CONFIRMATION TICKET ===================== */
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-xl rounded-[28px] border border-[#D4FF3F]/30 bg-[#1A1917] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#D4FF3F] text-[#141413]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <p className="mt-4 font-grotesk text-xs font-bold tracking-[0.18em] text-[#D4FF3F] uppercase">
                {tr('Serial Confirmed · No Booking Fee', 'সিরিয়াল কনফার্ম হয়েছে · কোনো বুকিং ফি নেই')}
              </p>
              <h1 className="mt-2 font-clash text-3xl font-semibold text-[#FAF7F2] sm:text-4xl">
                {tr("You're On The Chair List!", 'আপনার সিরিয়াল বুক হয়েছে!')}
              </h1>
              <p className="mt-2 text-sm text-[#A8A29E]">
                {tr(
                  'Save your Booking ID below. Show it at Topon Hair Dresser when you arrive.',
                  'নিচের বুকিং আইডিটি সংরক্ষণ করুন এবং দোকানে এসে দেখান।'
                )}
              </p>
            </div>

            <div className="mt-7 rounded-2xl border border-[#F4EFE6]/15 bg-[#141413] p-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F4EFE6]/10 pb-4">
                <div>
                  <p className="font-grotesk text-[10px] font-semibold tracking-[0.16em] text-[#93A88E] uppercase">
                    {tr('Booking ID', 'বুকিং আইডি')}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-grotesk text-xl font-bold tracking-wider text-[#FAF7F2]">
                      {confirmedBooking.bookingReference}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyRef(confirmedBooking.bookingReference)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#F4EFE6]/15 px-2.5 py-1 font-grotesk text-[10px] font-semibold text-[#D4FF3F] uppercase hover:bg-[#F4EFE6]/10 cursor-pointer"
                    >
                      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copied ? tr('Copied', 'কপি হয়েছে') : tr('Copy', 'কপি')}
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-[#C45D3E] px-4 py-2 text-center">
                  <p className="font-grotesk text-[10px] font-semibold tracking-[0.14em] text-[#FAF7F2]/85 uppercase">
                    {tr('Daily Serial', 'দৈনিক সিরিয়াল')}
                  </p>
                  <p className="font-clash text-2xl font-bold text-[#FAF7F2]">
                    #{String(confirmedBooking.serialNumber).padStart(2, '0')}
                  </p>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="font-grotesk text-[10px] tracking-[0.14em] text-[#A8A29E] uppercase">
                    {tr('Service', 'সার্ভিস')}
                  </dt>
                  <dd className="mt-1 font-semibold text-[#FAF7F2]">
                    {localizeServiceName(confirmedBooking.serviceName, lang)}
                  </dd>
                </div>
                <div>
                  <dt className="font-grotesk text-[10px] tracking-[0.14em] text-[#A8A29E] uppercase">
                    {tr('Barber', 'বারবার')}
                  </dt>
                  <dd className="mt-1 font-semibold text-[#FAF7F2]">
                    {localizeBarberName(confirmedBooking.barberName, lang)}
                  </dd>
                </div>
                <div>
                  <dt className="font-grotesk text-[10px] tracking-[0.14em] text-[#A8A29E] uppercase">
                    {tr('Date', 'তারিখ')}
                  </dt>
                  <dd className="mt-1 font-semibold text-[#FAF7F2]">
                    {format(parseISO(confirmedBooking.appointmentDate), 'EEE, dd MMM yyyy')}
                  </dd>
                </div>
                <div>
                  <dt className="font-grotesk text-[10px] tracking-[0.14em] text-[#A8A29E] uppercase">
                    {tr('Time Slot', 'সময়')}
                  </dt>
                  <dd className="mt-1 font-semibold text-[#D4FF3F]">
                    {minutesToTime12(confirmedBooking.startMinute)} –{' '}
                    {minutesToTime12(confirmedBooking.endMinute)}
                  </dd>
                </div>
                <div>
                  <dt className="font-grotesk text-[10px] tracking-[0.14em] text-[#A8A29E] uppercase">
                    {tr('Customer', 'গ্রাহকের নাম')}
                  </dt>
                  <dd className="mt-1 font-semibold text-[#FAF7F2]">
                    {confirmedBooking.customerName}
                  </dd>
                </div>
                <div>
                  <dt className="font-grotesk text-[10px] tracking-[0.14em] text-[#A8A29E] uppercase">
                    {tr('Phone', 'মোবাইল')}
                  </dt>
                  <dd className="mt-1 font-semibold text-[#FAF7F2]">
                    {confirmedBooking.customerPhone}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 space-y-3">
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                  `Hello Topon Hair Dresser! My serial is booked:\nID: ${confirmedBooking.bookingReference}\nSerial: #${confirmedBooking.serialNumber}\nService: ${confirmedBooking.serviceName}\nBarber: ${confirmedBooking.barberName}\nDate: ${confirmedBooking.appointmentDate}\nTime: ${minutesToTime12(confirmedBooking.startMinute)}\nName: ${confirmedBooking.customerName}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#7A8E76] py-3.5 font-grotesk text-xs font-bold tracking-[0.12em] text-[#141413] uppercase transition-colors hover:bg-[#D4FF3F]"
              >
                <MessageCircle className="h-4 w-4" />
                {tr('Send Booking Ticket via WhatsApp', 'হোয়াটসঅ্যাপে সিরিয়াল পাঠান')}
              </a>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Link
                  to={`/track?ref=${encodeURIComponent(confirmedBooking.bookingReference)}`}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-[#F4EFE6]/20 py-3 font-grotesk text-xs font-semibold tracking-[0.1em] text-[#F4EFE6] uppercase hover:border-[#F4EFE6]"
                >
                  {tr('Track / Manage Booking', 'বুকিং ট্র্যাক / বাতিল')}
                </Link>
                <button
                  type="button"
                  onClick={handleStartAnother}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-[#C45D3E]/50 bg-[#C45D3E]/15 py-3 font-grotesk text-xs font-semibold tracking-[0.1em] text-[#FAF7F2] uppercase hover:bg-[#C45D3E] cursor-pointer"
                >
                  {tr('Book Another Slot', 'আরেকটি সিরিয়াল নিন')}
                </button>
              </div>
            </div>
          </motion.section>
        ) : (
          /* ===================== SIMPLE QR BOOKING FLOW ===================== */
          <div className="space-y-7">
            <div className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#F4EFE6]/12 bg-[#1A1917] p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-[#D4FF3F]/12 px-3 py-1 font-grotesk text-[10px] font-bold tracking-[0.16em] text-[#D4FF3F] uppercase">
                  <QrCode className="h-3.5 w-3.5" />
                  {tr('QR Instant Slot Booking · Zero Service Charge', 'কিউআর ফ্রি সিরিয়াল বুকিং · কোনো চার্জ নেই')}
                </div>
                <h1 className="mt-2.5 font-clash text-3xl font-semibold text-[#FAF7F2] sm:text-4xl">
                  {tr("Book Your Men's Serial", 'আপনার সিরিয়াল বুক করুন')}
                </h1>
                <p className="mt-1 text-sm text-[#A8A29E]">
                  {tr(
                    'Pick Service → Barber → Date & Time → Enter Name & Phone. Done in 15 seconds.',
                    'সার্ভিস → বারবার → তারিখ ও সময় → নাম ও মোবাইল নম্বর দিন। মাত্র ১৫ সেকেন্ডে সম্পন্ন।'
                  )}
                </p>
              </div>
              <div className="shrink-0 rounded-2xl border border-[#F4EFE6]/10 bg-[#141413] px-4 py-3 text-xs">
                <p className="font-grotesk font-semibold text-[#93A88E] uppercase">
                  {tr('Shop Timings', 'দোকানের সময়')}
                </p>
                <p className="mt-1 font-semibold text-[#FAF7F2]">
                  {tr(
                    `Opens ${minutesToTime12(Number(settings.openingTime.split(':')[0]) * 60)} All Day`,
                    'সকাল ৮:০০ টা থেকে সারাদিন'
                  )}
                </p>
                <p className="mt-0.5 text-[#DA7859]">{tr('Sunday Closed', 'রবিবার বন্ধ')}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-7">
              {/* STEP 1: SERVICE */}
              <section className="rounded-[24px] border border-[#F4EFE6]/12 bg-[#1A1917] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C45D3E] font-grotesk text-xs font-bold text-[#FAF7F2]">
                      1
                    </span>
                    <h2 className="font-clash text-xl font-semibold text-[#FAF7F2]">
                      {tr('Select Service', 'সার্ভিস বেছে নিন')}
                    </h2>
                  </div>
                  <span className="font-grotesk text-[11px] font-medium text-[#93A88E]">
                    {tr("Men's Only · Free Online Booking", 'পুরুষদের জন্য · ফ্রি বুকিং')}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
                  {bookingServices.map((service) => {
                    const selected = selectedService?.id === service.id
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => setSelectedServiceId(service.id)}
                        className={cn(
                          'flex flex-col justify-between rounded-2xl border p-3 sm:p-4 text-left transition-all active:scale-[0.98] cursor-pointer',
                          selected
                            ? 'border-[#D4FF3F] bg-[#D4FF3F]/12 ring-1 ring-[#D4FF3F]/50'
                            : 'border-[#F4EFE6]/12 bg-[#141413] hover:border-[#F4EFE6]/35'
                        )}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <Scissors
                            className={cn(
                              'h-4 w-4 sm:h-5 sm:w-5 shrink-0',
                              selected ? 'text-[#D4FF3F]' : 'text-[#C45D3E]'
                            )}
                          />
                          <span className="rounded-full bg-[#F4EFE6]/10 px-2 py-0.5 font-grotesk text-[10px] sm:text-[11px] font-medium text-[#F4EFE6]/85">
                            {formatDuration(service.durationMinutes)}
                          </span>
                        </div>
                        <div className="mt-3 sm:mt-4">
                          <p className="font-clash text-sm sm:text-xl font-semibold leading-tight text-[#FAF7F2]">
                            {localizeServiceName(service.name, lang)}
                          </p>
                          <p className="mt-1 hidden sm:line-clamp-2 text-xs text-[#A8A29E]">
                            {service.description}
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </section>

              {/* STEP 2: BARBER */}
              <section className="rounded-[24px] border border-[#F4EFE6]/12 bg-[#1A1917] p-5 sm:p-6">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C45D3E] font-grotesk text-xs font-bold text-[#FAF7F2]">
                    2
                  </span>
                  <h2 className="font-clash text-xl font-semibold text-[#FAF7F2]">
                    {tr('Choose Barber', 'বারবার বেছে নিন')}
                  </h2>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedBarberId(null)}
                    className={cn(
                      'flex flex-col sm:flex-row items-center gap-2 sm:gap-3.5 rounded-2xl border p-3 sm:p-4 text-center sm:text-left transition-all active:scale-[0.98] cursor-pointer',
                      selectedBarberId === null
                        ? 'border-[#D4FF3F] bg-[#D4FF3F]/12 ring-1 ring-[#D4FF3F]/50'
                        : 'border-[#F4EFE6]/12 bg-[#141413] hover:border-[#F4EFE6]/35'
                    )}
                  >
                    <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full bg-[#262522] text-[#D4FF3F]">
                      <Users className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-clash text-xs sm:text-base font-semibold leading-tight text-[#FAF7F2]">
                        {tr('Any Free', 'যেকোনো ফ্রি')}
                      </p>
                      <p className="mt-0.5 hidden sm:block text-xs text-[#93A88E]">
                        {tr('Fastest free chair', 'সবচেয়ে দ্রুত সিরিয়াল')}
                      </p>
                    </div>
                  </button>

                  {activeBarbers.map((barber) => {
                    const selected = selectedBarberId === barber.id
                    return (
                      <button
                        key={barber.id}
                        type="button"
                        onClick={() => setSelectedBarberId(barber.id)}
                        className={cn(
                          'flex flex-col sm:flex-row items-center gap-2 sm:gap-3.5 rounded-2xl border p-3 sm:p-4 text-center sm:text-left transition-all active:scale-[0.98] cursor-pointer',
                          selected
                            ? 'border-[#C45D3E] bg-[#C45D3E]/18 ring-1 ring-[#C45D3E]/60'
                            : 'border-[#F4EFE6]/12 bg-[#141413] hover:border-[#F4EFE6]/35'
                        )}
                      >
                        <img
                          src={barber.photoUrl}
                          alt={barber.name}
                          className="h-11 w-11 sm:h-12 sm:w-12 shrink-0 rounded-full border border-[#F4EFE6]/20 object-cover object-top"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-clash text-xs sm:text-base font-semibold leading-tight text-[#FAF7F2]">
                            {localizeBarberName(barber.name, lang)}
                          </p>
                          <p className="mt-0.5 hidden sm:block truncate text-xs text-[#A8A29E]">
                            {barber.role}
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </section>

              {/* STEP 3: DATE & ALL-DAY TIMINGS */}
              <section className="rounded-[24px] border border-[#F4EFE6]/12 bg-[#1A1917] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C45D3E] font-grotesk text-xs font-bold text-[#FAF7F2]">
                      3
                    </span>
                    <h2 className="font-clash text-xl font-semibold text-[#FAF7F2]">
                      {tr('Pick Date & Time', 'তারিখ ও সময় বেছে নিন')}
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-grotesk text-xs text-[#A8A29E]">
                    <CalendarDays className="h-3.5 w-3.5 text-[#C45D3E]" />
                    {tr('Sunday Closed', 'রবিবার বন্ধ')}
                  </span>
                </div>

                <div className="mt-4 flex gap-2 overflow-x-auto pb-2 snap-x no-scrollbar">
                  {bookableDates.map((d) => {
                    const isSelected = selectedDate === d.dateStr
                    return (
                      <button
                        key={d.dateStr}
                        type="button"
                        disabled={d.isClosed}
                        onClick={() => {
                          setSelectedDate(d.dateStr)
                          setSelectedStartMinute(null)
                        }}
                        className={cn(
                          'flex min-w-[78px] shrink-0 flex-col items-center rounded-2xl border px-3 py-3 text-center transition-all',
                          d.isClosed
                            ? 'border-[#C45D3E]/25 bg-[#141413]/50 text-[#A8A29E]/45 cursor-not-allowed'
                            : isSelected
                              ? 'border-[#D4FF3F] bg-[#D4FF3F] text-[#141413] cursor-pointer'
                              : 'border-[#F4EFE6]/12 bg-[#141413] text-[#F4EFE6] hover:border-[#F4EFE6]/40 cursor-pointer'
                        )}
                      >
                        <span className="font-grotesk text-[10px] font-bold tracking-wider uppercase">
                          {localizeDayShort(d.dayShort, lang)}
                        </span>
                        <span className="mt-0.5 font-clash text-2xl font-bold leading-none">
                          {d.dayNum}
                        </span>
                        <span className="mt-1 font-grotesk text-[10px] uppercase">
                          {d.isClosed ? tr('Closed', 'বন্ধ') : d.monthShort}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <div className="mt-6">
                  {slotResult.isClosedDay ? (
                    <div className="rounded-2xl border border-[#C45D3E]/40 bg-[#C45D3E]/12 p-5 text-center">
                      <p className="font-clash text-lg font-semibold text-[#FAF7F2]">
                        {tr('Studio Closed on This Day', 'এই দিনে দোকান বন্ধ থাকে')}
                      </p>
                      <p className="mt-1 text-sm text-[#F4EFE6]/75">{slotResult.closedReason}</p>
                    </div>
                  ) : loadingSlots ? (
                    <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#141413] p-6 text-center text-sm text-[#A8A29E]">
                      {tr('Checking live chair availability…', 'খালি সময় যাচাই করা হচ্ছে…')}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Quick Morning / Afternoon / Evening Filter Chips */}
                      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                        {(
                          [
                            { id: 'all', label: tr('All Day', 'সারাদিন') },
                            { id: 'morning', label: tr('Morning 8–1', 'সকাল ৮–১') },
                            { id: 'afternoon', label: tr('Afternoon', 'দুপুর') },
                            { id: 'evening', label: tr('Evening', 'সন্ধ্যা') },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setPeriodFilter(tab.id)}
                            className={cn(
                              'shrink-0 rounded-full px-3.5 py-1.5 font-grotesk text-[11px] font-bold uppercase transition-colors cursor-pointer',
                              periodFilter === tab.id
                                ? 'bg-[#D4FF3F] text-[#141413]'
                                : 'border border-[#F4EFE6]/15 bg-[#141413] text-[#A8A29E]'
                            )}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      {(
                        [
                          {
                            key: 'morning',
                            title: tr('Morning (8:00 AM – 1:00 PM)', 'সকাল (৮:০০ – দুপুর ১:০০)'),
                            items: groupedSlots.morning,
                          },
                          {
                            key: 'afternoon',
                            title: tr('Afternoon (1:30 PM – 5:30 PM)', 'দুপুর ও বিকেল (১:৩০ – ৫:৩০)'),
                            items: groupedSlots.afternoon,
                          },
                          {
                            key: 'evening',
                            title: tr('Evening (6:00 PM – Closing)', 'সন্ধ্যা ও রাত (৬:০০ – বন্ধ পর্যন্ত)'),
                            items: groupedSlots.evening,
                          },
                        ] as const
                      )
                        .filter(
                          (group) =>
                            group.items.length > 0 &&
                            (periodFilter === 'all' || periodFilter === group.key)
                        )
                        .map((group) => (
                          <div key={group.key}>
                            <p className="font-grotesk text-[11px] font-semibold tracking-[0.14em] text-[#93A88E] uppercase">
                              {group.title}
                            </p>
                            <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                              {group.items.map((slot) => {
                                const selected = selectedStartMinute === slot.startMinute
                                return (
                                  <button
                                    key={slot.startMinute}
                                    type="button"
                                    disabled={!slot.available}
                                    onClick={() => setSelectedStartMinute(slot.startMinute)}
                                    title={slot.available ? 'Available' : slot.reason}
                                    className={cn(
                                      'flex flex-col items-center justify-center rounded-xl border px-2.5 py-2.5 font-grotesk text-xs font-semibold transition-all',
                                      !slot.available
                                        ? 'border-[#F4EFE6]/8 bg-[#141413]/45 text-[#A8A29E]/40 line-through cursor-not-allowed'
                                        : selected
                                          ? 'border-[#C45D3E] bg-[#C45D3E] text-[#FAF7F2] shadow-lg cursor-pointer'
                                          : 'border-[#F4EFE6]/14 bg-[#141413] text-[#F4EFE6] hover:border-[#D4FF3F] hover:text-[#D4FF3F] cursor-pointer'
                                    )}
                                  >
                                    <span className="inline-flex items-center gap-1">
                                      <Clock className="h-3 w-3 opacity-75" />
                                      {slot.label}
                                    </span>
                                    {!slot.available && (
                                      <span className="mt-0.5 text-[9px] uppercase no-underline">
                                        {slot.reason === 'Time passed'
                                          ? tr('Passed', 'সময় শেষ')
                                          : tr('Booked', 'বুকড')}
                                      </span>
                                    )}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </section>

              {/* STEP 4: SIMPLE CUSTOMER INFO */}
              <section
                id="booking-details-step"
                className="rounded-[24px] border border-[#F4EFE6]/12 bg-[#1A1917] p-5 sm:p-6"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C45D3E] font-grotesk text-xs font-bold text-[#FAF7F2]">
                    4
                  </span>
                  <h2 className="font-clash text-xl font-semibold text-[#FAF7F2]">
                    {tr('Your Details', 'আপনার তথ্য দিন')}
                  </h2>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="customerName"
                      className="block font-grotesk text-xs font-semibold tracking-[0.1em] text-[#F4EFE6]/85 uppercase"
                    >
                      {tr('Full Name *', 'আপনার পূর্ণ নাম *')}
                    </label>
                    <input
                      id="customerName"
                      type="text"
                      placeholder={tr('e.g. Arbin Zaman', 'যেমন: আরবিন জামান')}
                      {...register('customerName')}
                      className="mt-1.5 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-4 py-3 text-base sm:text-sm text-[#FAF7F2] placeholder-[#A8A29E]/50 focus:border-[#D4FF3F] focus:outline-none"
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-xs text-[#DA7859]">{errors.customerName.message}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="customerPhone"
                      className="block font-grotesk text-xs font-semibold tracking-[0.1em] text-[#F4EFE6]/85 uppercase"
                    >
                      {tr('Mobile Number *', 'মোবাইল নম্বর *')}
                    </label>
                    <input
                      id="customerPhone"
                      type="tel"
                      inputMode="tel"
                      placeholder="017XXXXXXXX"
                      {...register('customerPhone')}
                      className="mt-1.5 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-4 py-3 text-base sm:text-sm text-[#FAF7F2] placeholder-[#A8A29E]/50 focus:border-[#D4FF3F] focus:outline-none"
                    />
                    {errors.customerPhone && (
                      <p className="mt-1 text-xs text-[#DA7859]">{errors.customerPhone.message}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="customerEmail"
                      className="block font-grotesk text-xs font-semibold tracking-[0.1em] text-[#A8A29E] uppercase"
                    >
                      {tr('Email (Optional)', 'ইমেইল (ঐচ্ছিক)')}
                    </label>
                    <input
                      id="customerEmail"
                      type="email"
                      placeholder={tr('Optional', 'ঐচ্ছিক')}
                      {...register('customerEmail')}
                      className="mt-1.5 w-full rounded-xl border border-[#F4EFE6]/12 bg-[#141413] px-4 py-3 text-sm text-[#FAF7F2] placeholder-[#A8A29E]/45 focus:border-[#D4FF3F] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="notes"
                      className="block font-grotesk text-xs font-semibold tracking-[0.1em] text-[#A8A29E] uppercase"
                    >
                      {tr('Style Note (Optional)', 'স্টাইল নোট (ঐচ্ছিক)')}
                    </label>
                    <input
                      id="notes"
                      type="text"
                      placeholder={tr('e.g. Short fade, clean beard line', 'যেমন: হালকা ফেড, ক্লিন শেভ')}
                      {...register('notes')}
                      className="mt-1.5 w-full rounded-xl border border-[#F4EFE6]/12 bg-[#141413] px-4 py-3 text-sm text-[#FAF7F2] placeholder-[#A8A29E]/45 focus:border-[#D4FF3F] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Live Summary Bar */}
                <div className="mt-6 rounded-2xl border border-[#F4EFE6]/12 bg-[#141413] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5 text-xs">
                      <p className="font-grotesk text-[10px] font-semibold tracking-[0.16em] text-[#93A88E] uppercase">
                        {tr('Selected Serial Summary (No Online Charge)', 'নির্বাচিত সিরিয়ালের বিবরণ (কোনো অনলাইন ফি নেই)')}
                      </p>
                      <p className="font-clash text-lg font-semibold text-[#FAF7F2]">
                        {localizeServiceName(selectedService?.name ?? 'Haircut', lang)} ·{' '}
                        {selectedBarberId
                          ? localizeBarberName(
                              activeBarbers.find((b) => b.id === selectedBarberId)?.name ?? '',
                              lang
                            )
                          : tr('Any Available Barber', 'যেকোনো ফ্রি বারবার')}
                      </p>
                      <p className="text-[#A8A29E]">
                        {format(parseISO(selectedDate), 'EEE, dd MMM yyyy')} ·{' '}
                        <span className="font-semibold text-[#D4FF3F]">
                          {selectedStartMinute !== null
                            ? minutesToTime12(selectedStartMinute)
                            : tr('Select a time slot above', 'উপর থেকে একটি সময় বেছে নিন')}
                        </span>
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7A8E76]/15 px-3 py-1 font-grotesk text-[11px] font-semibold text-[#93A88E]">
                      <Sparkles className="h-3.5 w-3.5 text-[#D4FF3F]" />
                      {tr('Free Serial Booking', 'ফ্রি সিরিয়াল')}
                    </span>
                  </div>
                </div>

                {submitError && (
                  <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#C45D3E]/50 bg-[#C45D3E]/15 px-4 py-3 text-sm text-[#FAF7F2]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DA7859]" />
                    <span>{submitError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting || selectedStartMinute === null}
                  className={cn(
                    'mt-5 flex w-full items-center justify-center gap-2 rounded-full py-4 font-grotesk text-sm font-bold tracking-[0.12em] uppercase transition-all',
                    isSubmitting || selectedStartMinute === null
                      ? 'bg-[#32302C] text-[#A8A29E] cursor-not-allowed'
                      : 'bg-[#C45D3E] text-[#FAF7F2] hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer'
                  )}
                >
                  <UserCheck className="h-4 w-4" />
                  {isSubmitting
                    ? tr('Confirming Your Serial…', 'সিরিয়াল কনফার্ম হচ্ছে…')
                    : tr('Confirm Serial Slot', 'সিরিয়াল কনফার্ম করুন')}
                </button>
              </section>
            </form>

            {/* STICKY MOBILE LIVE SUMMARY & JUMP BAR */}
            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#F4EFE6]/14 bg-[#0E0E0D]/95 px-4 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] backdrop-blur-lg sm:hidden">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-clash text-sm font-semibold text-[#FAF7F2]">
                    {localizeServiceName(selectedService?.name ?? 'Haircut', lang)} ·{' '}
                    {selectedBarberId
                      ? localizeBarberName(
                          activeBarbers.find((b) => b.id === selectedBarberId)?.name ?? '',
                          lang
                        )
                      : tr('Any Free', 'যেকোনো ফ্রি')}
                  </p>
                  <p className="truncate font-grotesk text-[11px] text-[#D4FF3F]">
                    {selectedStartMinute !== null
                      ? `${format(parseISO(selectedDate), 'dd MMM')} · ${minutesToTime12(selectedStartMinute)}`
                      : tr('Tap an open time slot above', 'উপরে একটি খালি সময় বাছুন')}
                  </p>
                </div>
                <a
                  href="#booking-details-step"
                  className={cn(
                    'shrink-0 rounded-full px-4 py-2.5 font-grotesk text-xs font-bold uppercase',
                    selectedStartMinute !== null
                      ? 'bg-[#C45D3E] text-[#FAF7F2]'
                      : 'bg-[#262522] text-[#A8A29E]'
                  )}
                >
                  {selectedStartMinute !== null
                    ? tr('Next →', 'পরবর্তী →')
                    : tr('Pick Time', 'সময় বাছুন')}
                </a>
              </div>
            </div>
          </div>
        )}
        <footer className="mt-10 border-t border-[#F4EFE6]/10 pt-5 text-center text-[11px] text-[#A8A29E]">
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
