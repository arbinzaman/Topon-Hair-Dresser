import { addDays, format, isSameDay, parseISO } from 'date-fns'
import type {
  BarberProfile,
  BusinessSettings,
  HolidayItem,
  OccupiedSlot,
  ServiceItem,
  TimeSlotOption,
} from '@/types'

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const
export const DAY_FULL_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const

export function timeStringToMinutes(timeStr: string): number {
  const [hStr, mStr] = timeStr.split(':')
  const h = Number.parseInt(hStr || '0', 10)
  const m = Number.parseInt(mStr || '0', 10)
  return h * 60 + m
}

export function minutesToTime24(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function minutesToTime12(minutes: number): string {
  const h24 = Math.floor(minutes / 60)
  const m = minutes % 60
  const period = h24 >= 12 ? 'PM' : 'AM'
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${String(m).padStart(2, '0')} ${period}`
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  return digits.length > 10 ? digits.slice(-10) : digits
}

export function formatDayNamesFromIndices(indices: number[]): string[] {
  const order = [6, 0, 1, 2, 3, 4, 5] // Sat -> Fri display order
  return order.filter((idx) => indices.includes(idx)).map((idx) => DAY_NAMES[idx])
}

export function getDateDayOfWeek(dateStr: string): number {
  return parseISO(dateStr).getDay() // 0 = Sun ... 6 = Sat
}

export function getNextBookableDates(
  settings: BusinessSettings,
  holidays: HolidayItem[],
  today = new Date()
): {
  dateStr: string
  dayShort: string
  dayNum: string
  monthShort: string
  isClosed: boolean
  closedReason?: string
}[] {
  const holidayMap = new Map(holidays.map((h) => [h.holidayDate, h.title]))
  const count = Math.max(1, Math.min(settings.bookingAdvanceDays, 30))

  return Array.from({ length: count }, (_, idx) => {
    const d = addDays(today, idx)
    const dateStr = format(d, 'yyyy-MM-dd')
    const dow = d.getDay()
    const isWeeklyOff = settings.weeklyOffDays.includes(dow)
    const holidayTitle = holidayMap.get(dateStr)

    return {
      dateStr,
      dayShort: format(d, 'EEE'),
      dayNum: format(d, 'dd'),
      monthShort: format(d, 'MMM'),
      isClosed: isWeeklyOff || Boolean(holidayTitle),
      closedReason: isWeeklyOff
        ? `${DAY_FULL_NAMES[dow]} Off`
        : holidayTitle
          ? holidayTitle
          : undefined,
    }
  })
}

export function getFirstOpenDateStr(
  settings: BusinessSettings,
  holidays: HolidayItem[],
  today = new Date()
): string {
  const dates = getNextBookableDates(settings, holidays, today)
  const firstOpen = dates.find((d) => !d.isClosed)
  return firstOpen ? firstOpen.dateStr : format(today, 'yyyy-MM-dd')
}

export function intervalsOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number
): boolean {
  return aStart < bEnd && bStart < aEnd
}

export function isBarberAvailableForInterval(params: {
  barber: BarberProfile
  dateStr: string
  startMinute: number
  endMinute: number
  bufferMinutes: number
  occupiedSlots: OccupiedSlot[]
}): { available: boolean; reason?: string } {
  const { barber, dateStr, startMinute, endMinute, bufferMinutes, occupiedSlots } = params

  if (!barber.isActive) {
    return { available: false, reason: 'Barber inactive' }
  }

  const dow = getDateDayOfWeek(dateStr)
  if (!barber.workingDayIndices.includes(dow)) {
    return { available: false, reason: 'Barber off day' }
  }

  const bStart = timeStringToMinutes(barber.startTime)
  const bEnd = timeStringToMinutes(barber.endTime)
  if (startMinute < bStart || endMinute > bEnd) {
    return { available: false, reason: 'Outside working hours' }
  }

  if (barber.breakStart && barber.breakEnd) {
    const brStart = timeStringToMinutes(barber.breakStart)
    const brEnd = timeStringToMinutes(barber.breakEnd)
    if (intervalsOverlap(startMinute, endMinute, brStart, brEnd)) {
      return { available: false, reason: 'Break time' }
    }
  }

  const barberOccupied = occupiedSlots.filter((o) => o.barberId === barber.id)
  const paddedEnd = endMinute + bufferMinutes

  for (const slot of barberOccupied) {
    const existingEndWithBuffer = slot.endMinute + slot.bufferMinutes
    if (intervalsOverlap(startMinute, paddedEnd, slot.startMinute, existingEndWithBuffer)) {
      return { available: false, reason: 'Already booked' }
    }
  }

  return { available: true }
}

export function generateDayTimeSlots(params: {
  dateStr: string
  service: ServiceItem
  selectedBarberId: string | null // null = Any Available Barber
  barbers: BarberProfile[]
  settings: BusinessSettings
  holidays: HolidayItem[]
  occupiedSlots: OccupiedSlot[]
  now?: Date
}): {
  isClosedDay: boolean
  closedReason?: string
  slots: TimeSlotOption[]
} {
  const {
    dateStr,
    service,
    selectedBarberId,
    barbers,
    settings,
    holidays,
    occupiedSlots,
    now = new Date(),
  } = params

  const dow = getDateDayOfWeek(dateStr)
  if (settings.weeklyOffDays.includes(dow)) {
    return {
      isClosedDay: true,
      closedReason: `Topon Hair Dresser is closed every ${DAY_FULL_NAMES[dow]} (Weekly Off Day).`,
      slots: [],
    }
  }

  const holiday = holidays.find((h) => h.holidayDate === dateStr)
  if (holiday) {
    return {
      isClosedDay: true,
      closedReason: `Studio closed on ${dateStr}: ${holiday.title}`,
      slots: [],
    }
  }

  const activeBarbers = barbers.filter((b) => b.isActive)
  const targetBarbers = selectedBarberId
    ? activeBarbers.filter((b) => b.id === selectedBarberId)
    : activeBarbers

  if (targetBarbers.length === 0) {
    return {
      isClosedDay: true,
      closedReason: 'Selected barber is currently unavailable.',
      slots: [],
    }
  }

  const openMin = timeStringToMinutes(settings.openingTime)
  const closeMin = timeStringToMinutes(settings.closingTime)
  const interval = settings.slotIntervalMinutes || 30
  const duration = service.durationMinutes
  const buffer = settings.bufferMinutes ?? 5

  const shopBreakStart = settings.breakStart ? timeStringToMinutes(settings.breakStart) : null
  const shopBreakEnd = settings.breakEnd ? timeStringToMinutes(settings.breakEnd) : null

  const isToday = isSameDay(parseISO(dateStr), now)
  const currentMinute = now.getHours() * 60 + now.getMinutes()

  const slots: TimeSlotOption[] = []

  for (let start = openMin; start + duration <= closeMin; start += interval) {
    const end = start + duration

    // Skip shop-wide break time if configured
    if (
      shopBreakStart !== null &&
      shopBreakEnd !== null &&
      intervalsOverlap(start, end, shopBreakStart, shopBreakEnd)
    ) {
      continue
    }

    const period: TimeSlotOption['period'] =
      start < 13 * 60 + 30 ? 'morning' : start < 18 * 60 ? 'afternoon' : 'evening'

    // If today and slot start has passed (with 10 min grace), mark unavailable
    if (isToday && start <= currentMinute + 10) {
      slots.push({
        startMinute: start,
        endMinute: end,
        label: minutesToTime12(start),
        period,
        available: false,
        reason: 'Time passed',
        availableBarberIds: [],
      })
      continue
    }

    const freeBarbers: string[] = []
    let lastReason = 'Booked'

    for (const barber of targetBarbers) {
      const check = isBarberAvailableForInterval({
        barber,
        dateStr,
        startMinute: start,
        endMinute: end,
        bufferMinutes: buffer,
        occupiedSlots,
      })
      if (check.available) {
        freeBarbers.push(barber.id)
      } else if (check.reason) {
        lastReason = check.reason
      }
    }

    slots.push({
      startMinute: start,
      endMinute: end,
      label: minutesToTime12(start),
      period,
      available: freeBarbers.length > 0,
      reason: freeBarbers.length > 0 ? undefined : lastReason,
      availableBarberIds: freeBarbers,
    })
  }

  return { isClosedDay: false, slots }
}
