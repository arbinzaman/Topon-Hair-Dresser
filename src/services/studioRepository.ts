import { format } from 'date-fns'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import {
  DEFAULT_BUSINESS_SETTINGS,
  GALLERY_ITEMS,
  INITIAL_BARBERS,
  INITIAL_HOLIDAYS,
  INITIAL_SERVICES,
} from '@/data/studioPreviewData'
import {
  buildDemoAppointments,
  buildDemoExpenses,
  buildDemoIncomes,
  buildDemoReviews,
  buildDemoSalaryConfigs,
  buildDemoSalaryPayments,
} from '@/data/demoSeedData'
import type {
  AdminUserSession,
  AppointmentRecord,
  AppointmentStatus,
  BarberProfile,
  BusinessSettings,
  CreateBookingInput,
  CustomerReview,
  ExpenseEntry,
  GalleryItem,
  HolidayItem,
  IncomeEntry,
  IncomeSource,
  OccupiedSlot,
  PaymentMethod,
  SalaryPayment,
  SalaryPaymentType,
  ServiceItem,
  StaffPayType,
  StaffSalaryConfig,
} from '@/types'
import {
  formatDayNamesFromIndices,
  getDateDayOfWeek,
  isBarberAvailableForInterval,
  normalizePhone,
} from '@/utils/slotEngine'

const STORAGE_KEYS = {
  settings: 'dokaan_salon_demo_settings_v1',
  services: 'dokaan_salon_demo_services_v1',
  barbers: 'dokaan_salon_demo_barbers_v1',
  holidays: 'dokaan_salon_demo_holidays_v1',
  appointments: 'dokaan_salon_demo_appointments_v1',
  seq: 'dokaan_salon_demo_booking_seq_v1',
  adminSession: 'dokaan_salon_demo_admin_session_v1',
  incomes: 'dokaan_salon_demo_erp_incomes_v1',
  expenses: 'dokaan_salon_demo_erp_expenses_v1',
  salaryConfigs: 'dokaan_salon_demo_erp_salary_configs_v1',
  salaryPayments: 'dokaan_salon_demo_erp_salary_payments_v1',
  gallery: 'dokaan_salon_demo_gallery_v1',
  reviews: 'dokaan_salon_demo_customer_reviews_v1',
}

// Interactive Demo Sandbox credentials (100% browser-local, isolated from live production)
export const LOCAL_DEMO_ADMIN_EMAIL = 'demo@dokaan.app'
export const LOCAL_DEMO_ADMIN_PASS = 'Demo@2026'

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function readSeededLocal<T>(key: string, seedFactory: () => T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw !== null) return JSON.parse(raw) as T
    const initial = seedFactory()
    localStorage.setItem(key, JSON.stringify(initial))
    return initial
  } catch {
    return seedFactory()
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore storage quota errors
  }
}

function nextLocalBookingReference(appointmentDate: string): string {
  const year = appointmentDate.slice(0, 4) || String(new Date().getFullYear())
  const current = readLocal<number>(STORAGE_KEYS.seq, 6) + 1
  writeLocal(STORAGE_KEYS.seq, current)
  return `TOPON-${year}-${String(current).padStart(4, '0')}`
}

function mapSupabaseSettings(row: Record<string, unknown>): BusinessSettings {
  const phone = String(row.phone ?? DEFAULT_BUSINESS_SETTINGS.phone)
  const whatsapp = String(row.whatsapp ?? DEFAULT_BUSINESS_SETTINGS.whatsapp)
  const offDays = Array.isArray(row.weekly_off_days)
    ? (row.weekly_off_days as number[])
    : DEFAULT_BUSINESS_SETTINGS.weeklyOffDays

  return {
    shopName: String(row.shop_name ?? DEFAULT_BUSINESS_SETTINGS.shopName),
    tagline: String(row.tagline ?? DEFAULT_BUSINESS_SETTINGS.tagline),
    addressLine: String(row.address_line ?? DEFAULT_BUSINESS_SETTINGS.addressLine),
    areaCity: String(row.area_city ?? DEFAULT_BUSINESS_SETTINGS.areaCity),
    latitude: Number(row.latitude ?? DEFAULT_BUSINESS_SETTINGS.latitude),
    longitude: Number(row.longitude ?? DEFAULT_BUSINESS_SETTINGS.longitude),
    googleMapsUrl: String(row.google_maps_url ?? DEFAULT_BUSINESS_SETTINGS.googleMapsUrl),
    shopPhotoMapsUrl: String(
      row.shop_photo_maps_url ?? DEFAULT_BUSINESS_SETTINGS.shopPhotoMapsUrl
    ),
    googleMapsEmbedUrl: String(
      row.google_maps_embed_url ?? DEFAULT_BUSINESS_SETTINGS.googleMapsEmbedUrl
    ),
    phone,
    phoneDisplay: phone.replace(/^(\+880)(\d{4})(\d+)$/, '$1 $2-$3'),
    whatsapp,
    whatsappDisplay: whatsapp.replace(/^(\+880)(\d{4})(\d+)$/, '$1 $2-$3'),
    facebookUrl: String(row.facebook_url ?? DEFAULT_BUSINESS_SETTINGS.facebookUrl),
    facebookLabel: 'facebook.com/apon.roy.5',
    openingTime: String(row.opening_time ?? '08:00').slice(0, 5),
    closingTime: String(row.closing_time ?? '22:00').slice(0, 5),
    breakStart: row.break_start ? String(row.break_start).slice(0, 5) : null,
    breakEnd: row.break_end ? String(row.break_end).slice(0, 5) : null,
    weeklyOffDays: offDays,
    openingHoursSummary: DEFAULT_BUSINESS_SETTINGS.openingHoursSummary,
    weeklyOffSummary: offDays.includes(0)
      ? 'Sunday: Closed (Weekly Off Day)'
      : 'Weekly Off Configured in Admin',
    parkingInstructions: String(
      row.parking_instructions ?? DEFAULT_BUSINESS_SETTINGS.parkingInstructions
    ),
    cancellationPolicy: String(
      row.cancellation_policy ?? DEFAULT_BUSINESS_SETTINGS.cancellationPolicy
    ),
    cancellationNoticeHours: Number(row.cancellation_notice_hours ?? 2),
    yearsOfExperience: Number(row.years_of_experience ?? 8),
    bookingAdvanceDays: Number(row.booking_advance_days ?? 14),
    bufferMinutes: Number(row.buffer_minutes ?? 5),
    slotIntervalMinutes: Number(row.slot_interval_minutes ?? 30),
    showPublicPrices: Boolean(row.show_public_prices ?? false),
    heroMainUrl: String(row.hero_main_url ?? DEFAULT_BUSINESS_SETTINGS.heroMainUrl),
    heroCraftUrl: String(row.hero_craft_url ?? DEFAULT_BUSINESS_SETTINGS.heroCraftUrl),
    studioInteriorUrl: String(
      row.studio_interior_url ?? DEFAULT_BUSINESS_SETTINGS.studioInteriorUrl
    ),
    verifiedGoogleRating:
      row.verified_google_rating !== null && row.verified_google_rating !== undefined
        ? Number(row.verified_google_rating)
        : null,
    verifiedGoogleReviewCount:
      row.verified_google_review_count !== null && row.verified_google_review_count !== undefined
        ? Number(row.verified_google_review_count)
        : null,
  }
}

function mapSupabaseBarber(row: Record<string, unknown>): BarberProfile {
  const indices = Array.isArray(row.working_days)
    ? (row.working_days as number[])
    : [1, 2, 3, 4, 5, 6]
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    role: String(row.role ?? 'Barber'),
    speciality: String(row.speciality ?? "Men's Haircut & Shave"),
    experienceYears: Number(row.experience_years ?? 1),
    bio: String(row.bio ?? ''),
    photoUrl: String(row.photo_url ?? '/images/barber-topon.jpg'),
    workingDayIndices: indices,
    workingDays: formatDayNamesFromIndices(indices),
    startTime: String(row.start_time ?? '08:00').slice(0, 5),
    endTime: String(row.end_time ?? '22:00').slice(0, 5),
    breakStart: row.break_start ? String(row.break_start).slice(0, 5) : null,
    breakEnd: row.break_end ? String(row.break_end).slice(0, 5) : null,
    isActive: Boolean(row.is_active ?? true),
    signatureStyle: String(row.speciality ?? "Men's Grooming"),
  }
}

function mapSupabaseService(row: Record<string, unknown>): ServiceItem {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    category: (row.category as ServiceItem['category']) ?? 'haircut',
    description: String(row.description ?? ''),
    durationMinutes: Number(row.duration_minutes ?? 30),
    priceBdt: Number(row.price_bdt ?? 0),
    imageUrl: String(row.image_url ?? '/images/hero-main.jpg'),
    isActive: Boolean(row.is_active ?? true),
    isBookingOption: Boolean(row.is_booking_option ?? true),
    tag: row.tag ? String(row.tag) : undefined,
    sortOrder: Number(row.sort_order ?? 0),
  }
}

export const studioRepository = {
  isCloudMode(): boolean {
    return isSupabaseConfigured && supabase !== null
  },

  // -------------------- SETTINGS --------------------
  async getSettings(): Promise<BusinessSettings> {
    if (supabase) {
      const { data, error } = await supabase
        .from('business_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle()
      if (!error && data) return mapSupabaseSettings(data)
    }
    return readLocal<BusinessSettings>(STORAGE_KEYS.settings, DEFAULT_BUSINESS_SETTINGS)
  },

  async saveSettings(next: BusinessSettings): Promise<BusinessSettings> {
    if (supabase) {
      const { error } = await supabase.from('business_settings').upsert({
        id: 1,
        shop_name: next.shopName,
        tagline: next.tagline,
        address_line: next.addressLine,
        area_city: next.areaCity,
        latitude: next.latitude,
        longitude: next.longitude,
        google_maps_url: next.googleMapsUrl,
        shop_photo_maps_url: next.shopPhotoMapsUrl,
        google_maps_embed_url: next.googleMapsEmbedUrl,
        phone: next.phone,
        whatsapp: next.whatsapp,
        facebook_url: next.facebookUrl,
        opening_time: next.openingTime,
        closing_time: next.closingTime,
        break_start: next.breakStart,
        break_end: next.breakEnd,
        weekly_off_days: next.weeklyOffDays,
        booking_advance_days: next.bookingAdvanceDays,
        buffer_minutes: next.bufferMinutes,
        slot_interval_minutes: next.slotIntervalMinutes,
        cancellation_notice_hours: next.cancellationNoticeHours,
        show_public_prices: next.showPublicPrices,
        hero_main_url: next.heroMainUrl,
        hero_craft_url: next.heroCraftUrl,
        studio_interior_url: next.studioInteriorUrl,
        cancellation_policy: next.cancellationPolicy,
        parking_instructions: next.parkingInstructions,
        years_of_experience: next.yearsOfExperience,
        verified_google_rating: next.verifiedGoogleRating,
        verified_google_review_count: next.verifiedGoogleReviewCount,
        updated_at: new Date().toISOString(),
      })
      if (error) throw new Error(error.message)
      return next
    }

    writeLocal(STORAGE_KEYS.settings, next)
    return next
  },

  // -------------------- SERVICES --------------------
  async getServices(): Promise<ServiceItem[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('sort_order', { ascending: true })
      if (!error && data && data.length > 0) {
        return data.map((row) => mapSupabaseService(row))
      }
    }
    return readLocal<ServiceItem[]>(STORAGE_KEYS.services, INITIAL_SERVICES)
  },

  async upsertService(service: ServiceItem): Promise<ServiceItem> {
    if (supabase) {
      const payload = {
        id: service.id.startsWith('srv-') ? undefined : service.id,
        name: service.name,
        slug: service.slug,
        category: service.category,
        description: service.description,
        duration_minutes: service.durationMinutes,
        price_bdt: service.priceBdt,
        image_url: service.imageUrl,
        tag: service.tag ?? null,
        is_booking_option: service.isBookingOption,
        is_active: service.isActive,
        sort_order: service.sortOrder ?? 10,
      }
      const { data, error } = await supabase
        .from('services')
        .upsert(payload, { onConflict: 'slug' })
        .select()
        .single()
      if (error) throw new Error(error.message)
      return mapSupabaseService(data)
    }

    const list = readLocal<ServiceItem[]>(STORAGE_KEYS.services, INITIAL_SERVICES)
    const idx = list.findIndex((s) => s.id === service.id)
    const next = idx >= 0 ? list.map((s) => (s.id === service.id ? service : s)) : [...list, service]
    writeLocal(STORAGE_KEYS.services, next)
    return service
  },

  async deleteService(id: string): Promise<void> {
    if (supabase) {
      const { error } = await supabase.from('services').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return
    }
    const list = readLocal<ServiceItem[]>(STORAGE_KEYS.services, INITIAL_SERVICES)
    writeLocal(
      STORAGE_KEYS.services,
      list.filter((s) => s.id !== id)
    )
  },

  // -------------------- BARBERS --------------------
  async getBarbers(): Promise<BarberProfile[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('barbers')
        .select('*')
        .order('created_at', { ascending: true })
      if (!error && data && data.length > 0) {
        return data.map((row) => mapSupabaseBarber(row))
      }
    }
    return readLocal<BarberProfile[]>(STORAGE_KEYS.barbers, INITIAL_BARBERS)
  },

  async upsertBarber(barber: BarberProfile): Promise<BarberProfile> {
    const normalized: BarberProfile = {
      ...barber,
      workingDays: formatDayNamesFromIndices(barber.workingDayIndices),
    }

    if (supabase) {
      const payload = {
        id: normalized.id.startsWith('barber-') ? undefined : normalized.id,
        name: normalized.name,
        slug: normalized.slug,
        role: normalized.role,
        speciality: normalized.speciality,
        experience_years: normalized.experienceYears,
        bio: normalized.bio,
        photo_url: normalized.photoUrl,
        working_days: normalized.workingDayIndices,
        start_time: normalized.startTime,
        end_time: normalized.endTime,
        break_start: normalized.breakStart,
        break_end: normalized.breakEnd,
        is_active: normalized.isActive,
      }
      const { data, error } = await supabase
        .from('barbers')
        .upsert(payload, { onConflict: 'slug' })
        .select()
        .single()
      if (error) throw new Error(error.message)
      return mapSupabaseBarber(data)
    }

    const list = readLocal<BarberProfile[]>(STORAGE_KEYS.barbers, INITIAL_BARBERS)
    const idx = list.findIndex((b) => b.id === normalized.id)
    const next =
      idx >= 0 ? list.map((b) => (b.id === normalized.id ? normalized : b)) : [...list, normalized]
    writeLocal(STORAGE_KEYS.barbers, next)
    return normalized
  },

  async deleteBarber(id: string): Promise<void> {
    if (supabase) {
      const { error } = await supabase.from('barbers').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return
    }
    const list = readLocal<BarberProfile[]>(STORAGE_KEYS.barbers, INITIAL_BARBERS)
    writeLocal(
      STORAGE_KEYS.barbers,
      list.filter((b) => b.id !== id)
    )
  },

  // -------------------- HOLIDAYS --------------------
  async getHolidays(): Promise<HolidayItem[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('holidays')
        .select('*')
        .order('holiday_date', { ascending: true })
      if (!error && data) {
        return data.map((row) => ({
          id: String(row.id),
          holidayDate: String(row.holiday_date),
          title: String(row.title),
          notes: row.notes ? String(row.notes) : undefined,
        }))
      }
    }
    return readLocal<HolidayItem[]>(STORAGE_KEYS.holidays, INITIAL_HOLIDAYS)
  },

  async addHoliday(holiday: Omit<HolidayItem, 'id'>): Promise<HolidayItem> {
    if (supabase) {
      const { data, error } = await supabase
        .from('holidays')
        .insert({
          holiday_date: holiday.holidayDate,
          title: holiday.title,
          notes: holiday.notes ?? null,
        })
        .select()
        .single()
      if (error) throw new Error(error.message)
      return {
        id: String(data.id),
        holidayDate: String(data.holiday_date),
        title: String(data.title),
        notes: data.notes ? String(data.notes) : undefined,
      }
    }

    const list = readLocal<HolidayItem[]>(STORAGE_KEYS.holidays, INITIAL_HOLIDAYS)
    if (list.some((h) => h.holidayDate === holiday.holidayDate)) {
      throw new Error('This date is already marked as a studio holiday.')
    }
    const created: HolidayItem = { id: `hol-${Date.now()}`, ...holiday }
    writeLocal(STORAGE_KEYS.holidays, [...list, created].sort((a, b) => a.holidayDate.localeCompare(b.holidayDate)))
    return created
  },

  async deleteHoliday(id: string): Promise<void> {
    if (supabase) {
      const { error } = await supabase.from('holidays').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return
    }
    const list = readLocal<HolidayItem[]>(STORAGE_KEYS.holidays, INITIAL_HOLIDAYS)
    writeLocal(
      STORAGE_KEYS.holidays,
      list.filter((h) => h.id !== id)
    )
  },

  // -------------------- OCCUPIED SLOTS (NO PII) --------------------
  async getOccupiedSlots(dateStr: string, barberId: string | null): Promise<OccupiedSlot[]> {
    if (supabase) {
      const { data, error } = await supabase.rpc('get_occupied_slots', {
        p_date: dateStr,
        p_barber_id: barberId,
      })
      if (!error && Array.isArray(data)) {
        return data.map((r: Record<string, unknown>) => ({
          barberId: String(r.barber_id),
          startMinute: Number(r.start_minute),
          endMinute: Number(r.end_minute),
          bufferMinutes: Number(r.buffer_minutes ?? 5),
        }))
      }
    }

    const all = readSeededLocal<AppointmentRecord[]>(STORAGE_KEYS.appointments, buildDemoAppointments)
    return all
      .filter(
        (a) =>
          a.appointmentDate === dateStr &&
          a.status !== 'cancelled' &&
          a.status !== 'no_show' &&
          (!barberId || a.barberId === barberId)
      )
      .map((a) => ({
        barberId: a.barberId,
        startMinute: a.startMinute,
        endMinute: a.endMinute,
        bufferMinutes: a.bufferMinutes,
      }))
  },

  // -------------------- ATOMIC CONFLICT-FREE BOOKING --------------------
  async createBooking(input: CreateBookingInput): Promise<AppointmentRecord> {
    if (supabase) {
      const { data, error } = await supabase.rpc('create_booking_atomic', {
        p_service_id: input.serviceId,
        p_barber_id: input.barberId,
        p_appointment_date: input.appointmentDate,
        p_start_minute: input.startMinute,
        p_customer_name: input.customerName.trim(),
        p_customer_phone: input.customerPhone.trim(),
        p_customer_email: input.customerEmail?.trim() || null,
        p_notes: input.notes?.trim() || null,
      })
      if (error) throw new Error(error.message)
      const r = data as Record<string, unknown>
      return {
        id: String(r.id),
        bookingReference: String(r.booking_reference),
        serialNumber: Number(r.serial_number),
        barberId: String(r.barber_id),
        barberName: String(r.barber_name),
        serviceId: String(r.service_id),
        serviceName: String(r.service_name),
        customerName: input.customerName.trim(),
        customerPhone: input.customerPhone.trim(),
        customerEmail: input.customerEmail?.trim() || null,
        appointmentDate: String(r.appointment_date),
        startMinute: Number(r.start_minute),
        endMinute: Number(r.end_minute),
        bufferMinutes: 5,
        durationMinutes: Number(r.duration_minutes),
        priceBdt: 0,
        status: (r.status as AppointmentStatus) ?? 'pending',
        notes: input.notes?.trim() || null,
        createdAt: new Date().toISOString(),
      }
    }

    // Local transactional conflict-free booking engine
    const [settings, services, barbers, holidays] = await Promise.all([
      this.getSettings(),
      this.getServices(),
      this.getBarbers(),
      this.getHolidays(),
    ])

    const dow = getDateDayOfWeek(input.appointmentDate)
    if (settings.weeklyOffDays.includes(dow)) {
      throw new Error('Topon Hair Dresser is closed on Sundays. Please pick another day.')
    }
    if (holidays.some((h) => h.holidayDate === input.appointmentDate)) {
      throw new Error('Topon Hair Dresser is closed on the selected holiday.')
    }

    const service = services.find((s) => s.id === input.serviceId && s.isActive)
    if (!service) throw new Error('Selected service is currently unavailable.')

    const appointments = readSeededLocal<AppointmentRecord[]>(
      STORAGE_KEYS.appointments,
      buildDemoAppointments
    )
    const occupied: OccupiedSlot[] = appointments
      .filter(
        (a) =>
          a.appointmentDate === input.appointmentDate &&
          a.status !== 'cancelled' &&
          a.status !== 'no_show'
      )
      .map((a) => ({
        barberId: a.barberId,
        startMinute: a.startMinute,
        endMinute: a.endMinute,
        bufferMinutes: a.bufferMinutes,
      }))

    const endMinute = input.startMinute + service.durationMinutes
    const activeBarbers = barbers.filter((b) => b.isActive)

    let chosenBarber: BarberProfile | undefined

    if (input.barberId) {
      const candidate = activeBarbers.find((b) => b.id === input.barberId)
      if (!candidate) throw new Error('Selected barber is unavailable.')
      const check = isBarberAvailableForInterval({
        barber: candidate,
        dateStr: input.appointmentDate,
        startMinute: input.startMinute,
        endMinute,
        bufferMinutes: settings.bufferMinutes,
        occupiedSlots: occupied,
      })
      if (!check.available) {
        throw new Error(
          'This barber is already booked for that time slot. Please choose another available time.'
        )
      }
      chosenBarber = candidate
    } else {
      // Pick the available active barber with the fewest bookings today
      const availableCandidates = activeBarbers.filter(
        (b) =>
          isBarberAvailableForInterval({
            barber: b,
            dateStr: input.appointmentDate,
            startMinute: input.startMinute,
            endMinute,
            bufferMinutes: settings.bufferMinutes,
            occupiedSlots: occupied,
          }).available
      )
      if (availableCandidates.length === 0) {
        throw new Error('No barbers are available for that time slot. Please pick another time.')
      }
      availableCandidates.sort((a, b) => {
        const countA = appointments.filter(
          (ap) =>
            ap.appointmentDate === input.appointmentDate &&
            ap.barberId === a.id &&
            ap.status !== 'cancelled' &&
            ap.status !== 'no_show'
        ).length
        const countB = appointments.filter(
          (ap) =>
            ap.appointmentDate === input.appointmentDate &&
            ap.barberId === b.id &&
            ap.status !== 'cancelled' &&
            ap.status !== 'no_show'
        ).length
        return countA - countB
      })
      chosenBarber = availableCandidates[0]
    }

    const dailySerial =
      appointments
        .filter((a) => a.appointmentDate === input.appointmentDate && a.barberId === chosenBarber!.id)
        .reduce((max, a) => Math.max(max, a.serialNumber), 0) + 1

    const record: AppointmentRecord = {
      id: `apt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      bookingReference: nextLocalBookingReference(input.appointmentDate),
      serialNumber: dailySerial,
      barberId: chosenBarber.id,
      barberName: chosenBarber.name,
      serviceId: service.id,
      serviceName: service.name,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      customerEmail: input.customerEmail?.trim() || null,
      appointmentDate: input.appointmentDate,
      startMinute: input.startMinute,
      endMinute,
      bufferMinutes: settings.bufferMinutes,
      durationMinutes: service.durationMinutes,
      priceBdt: service.priceBdt,
      status: 'pending',
      notes: input.notes?.trim() || null,
      createdAt: new Date().toISOString(),
    }

    writeLocal(STORAGE_KEYS.appointments, [record, ...appointments])
    return record
  },

  // -------------------- CUSTOMER LOOKUP / CANCEL / RESCHEDULE --------------------
  async lookupCustomerBooking(
    bookingReference: string,
    phone: string
  ): Promise<AppointmentRecord | null> {
    if (supabase) {
      const { data, error } = await supabase.rpc('lookup_customer_booking', {
        p_booking_reference: bookingReference.trim(),
        p_customer_phone: phone.trim(),
      })
      if (error) throw new Error(error.message)
      if (!data) return null
      const r = data as Record<string, unknown>
      return {
        id: String(r.id),
        bookingReference: String(r.booking_reference),
        serialNumber: Number(r.serial_number),
        barberId: String(r.barber_id),
        barberName: String(r.barber_name),
        serviceId: String(r.service_id),
        serviceName: String(r.service_name),
        customerName: String(r.customer_name),
        customerPhone: String(r.customer_phone),
        customerEmail: r.customer_email ? String(r.customer_email) : null,
        appointmentDate: String(r.appointment_date),
        startMinute: Number(r.start_minute),
        endMinute: Number(r.end_minute),
        bufferMinutes: 5,
        durationMinutes: Number(r.duration_minutes),
        priceBdt: 0,
        status: r.status as AppointmentStatus,
        notes: r.notes ? String(r.notes) : null,
        createdAt: String(r.created_at),
      }
    }

    const normTarget = normalizePhone(phone)
    const refTarget = bookingReference.trim().toUpperCase()
    const all = readSeededLocal<AppointmentRecord[]>(STORAGE_KEYS.appointments, buildDemoAppointments)
    const match = all.find(
      (a) =>
        a.bookingReference.toUpperCase() === refTarget &&
        normalizePhone(a.customerPhone) === normTarget
    )
    return match ?? null
  },

  async cancelCustomerBooking(bookingReference: string, phone: string): Promise<void> {
    if (supabase) {
      const { error } = await supabase.rpc('cancel_customer_booking', {
        p_booking_reference: bookingReference.trim(),
        p_customer_phone: phone.trim(),
      })
      if (error) throw new Error(error.message)
      return
    }

    const normTarget = normalizePhone(phone)
    const refTarget = bookingReference.trim().toUpperCase()
    const all = readSeededLocal<AppointmentRecord[]>(STORAGE_KEYS.appointments, buildDemoAppointments)
    const found = all.find(
      (a) =>
        a.bookingReference.toUpperCase() === refTarget &&
        normalizePhone(a.customerPhone) === normTarget
    )
    if (!found) throw new Error('Booking not found with that ID and Phone Number.')
    if (['completed', 'cancelled', 'no_show'].includes(found.status)) {
      throw new Error(`Cannot cancel a booking that is already ${found.status}.`)
    }
    const next = all.map((a) => (a.id === found.id ? { ...a, status: 'cancelled' as const } : a))
    writeLocal(STORAGE_KEYS.appointments, next)
  },

  async rescheduleCustomerBooking(params: {
    bookingReference: string
    phone: string
    newDate: string
    newStartMinute: number
  }): Promise<AppointmentRecord> {
    if (supabase) {
      const { error } = await supabase.rpc('reschedule_customer_booking', {
        p_booking_reference: params.bookingReference.trim(),
        p_customer_phone: params.phone.trim(),
        p_new_date: params.newDate,
        p_new_start_minute: params.newStartMinute,
      })
      if (error) throw new Error(error.message)
      const updated = await this.lookupCustomerBooking(params.bookingReference, params.phone)
      if (!updated) throw new Error('Could not reload rescheduled booking.')
      return updated
    }

    const all = readSeededLocal<AppointmentRecord[]>(STORAGE_KEYS.appointments, buildDemoAppointments)
    const normTarget = normalizePhone(params.phone)
    const refTarget = params.bookingReference.trim().toUpperCase()
    const found = all.find(
      (a) =>
        a.bookingReference.toUpperCase() === refTarget &&
        normalizePhone(a.customerPhone) === normTarget
    )
    if (!found) throw new Error('Booking not found.')

    const [settings, barbers, holidays] = await Promise.all([
      this.getSettings(),
      this.getBarbers(),
      this.getHolidays(),
    ])
    const dow = getDateDayOfWeek(params.newDate)
    if (settings.weeklyOffDays.includes(dow) || holidays.some((h) => h.holidayDate === params.newDate)) {
      throw new Error('Studio is closed on the chosen date.')
    }
    const barber = barbers.find((b) => b.id === found.barberId)
    if (!barber) throw new Error('Assigned barber no longer exists.')

    const occupied = all
      .filter(
        (a) =>
          a.id !== found.id &&
          a.appointmentDate === params.newDate &&
          a.status !== 'cancelled' &&
          a.status !== 'no_show'
      )
      .map((a) => ({
        barberId: a.barberId,
        startMinute: a.startMinute,
        endMinute: a.endMinute,
        bufferMinutes: a.bufferMinutes,
      }))

    const check = isBarberAvailableForInterval({
      barber,
      dateStr: params.newDate,
      startMinute: params.newStartMinute,
      endMinute: params.newStartMinute + found.durationMinutes,
      bufferMinutes: settings.bufferMinutes,
      occupiedSlots: occupied,
    })
    if (!check.available) {
      throw new Error('The chosen time slot is already booked. Please choose another time.')
    }

    const newSerial =
      all
        .filter((a) => a.id !== found.id && a.appointmentDate === params.newDate && a.barberId === found.barberId)
        .reduce((m, a) => Math.max(m, a.serialNumber), 0) + 1

    const updatedRecord: AppointmentRecord = {
      ...found,
      appointmentDate: params.newDate,
      startMinute: params.newStartMinute,
      endMinute: params.newStartMinute + found.durationMinutes,
      serialNumber: newSerial,
      status: 'pending',
    }

    writeLocal(
      STORAGE_KEYS.appointments,
      all.map((a) => (a.id === found.id ? updatedRecord : a))
    )
    return updatedRecord
  },

  // -------------------- ADMIN APPOINTMENT OPERATIONS --------------------
  async getAllAppointments(): Promise<AppointmentRecord[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('appointments')
        .select('*, barbers(name), services(name)')
        .order('appointment_date', { ascending: false })
        .order('start_minute', { ascending: true })
      if (!error && data) {
        return data.map((row: Record<string, unknown>) => {
          const b = row.barbers as { name?: string } | null
          const s = row.services as { name?: string } | null
          return {
            id: String(row.id),
            bookingReference: String(row.booking_reference),
            serialNumber: Number(row.serial_number),
            barberId: String(row.barber_id),
            barberName: b?.name ?? 'Barber',
            serviceId: String(row.service_id),
            serviceName: s?.name ?? 'Service',
            customerName: String(row.customer_name),
            customerPhone: String(row.customer_phone),
            customerEmail: row.customer_email ? String(row.customer_email) : null,
            appointmentDate: String(row.appointment_date),
            startMinute: Number(row.start_minute),
            endMinute: Number(row.end_minute),
            bufferMinutes: Number(row.buffer_minutes ?? 5),
            durationMinutes: Number(row.duration_minutes),
            priceBdt: Number(row.price_bdt ?? 0),
            status: row.status as AppointmentStatus,
            notes: row.notes ? String(row.notes) : null,
            createdAt: String(row.created_at),
          }
        })
      }
    }
    return readSeededLocal<AppointmentRecord[]>(STORAGE_KEYS.appointments, buildDemoAppointments)
  },

  async updateAppointmentStatus(id: string, status: AppointmentStatus): Promise<void> {
    if (supabase) {
      const { error } = await supabase
        .from('appointments')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id)
      if (error) throw new Error(error.message)
      return
    }
    const all = readSeededLocal<AppointmentRecord[]>(STORAGE_KEYS.appointments, buildDemoAppointments)
    writeLocal(
      STORAGE_KEYS.appointments,
      all.map((a) => (a.id === id ? { ...a, status } : a))
    )
  },

  async rescheduleAppointmentAdmin(
    id: string,
    newDate: string,
    newStartMinute: number,
    newBarberId?: string
  ): Promise<void> {
    if (supabase) {
      const { data: existing, error: fetchErr } = await supabase
        .from('appointments')
        .select('*')
        .eq('id', id)
        .single()
      if (fetchErr || !existing) throw new Error('Appointment not found')
      const { error } = await supabase
        .from('appointments')
        .update({
          appointment_date: newDate,
          start_minute: newStartMinute,
          end_minute: newStartMinute + Number(existing.duration_minutes),
          barber_id: newBarberId ?? existing.barber_id,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
      if (error) throw new Error(error.message)
      return
    }

    const all = readSeededLocal<AppointmentRecord[]>(STORAGE_KEYS.appointments, buildDemoAppointments)
    const target = all.find((a) => a.id === id)
    if (!target) throw new Error('Appointment not found.')
    const barbers = await this.getBarbers()
    const settings = await this.getSettings()
    const barber = barbers.find((b) => b.id === (newBarberId ?? target.barberId))
    if (!barber) throw new Error('Selected barber not found.')

    const occupied = all
      .filter(
        (a) =>
          a.id !== id &&
          a.appointmentDate === newDate &&
          a.status !== 'cancelled' &&
          a.status !== 'no_show'
      )
      .map((a) => ({
        barberId: a.barberId,
        startMinute: a.startMinute,
        endMinute: a.endMinute,
        bufferMinutes: a.bufferMinutes,
      }))

    const check = isBarberAvailableForInterval({
      barber,
      dateStr: newDate,
      startMinute: newStartMinute,
      endMinute: newStartMinute + target.durationMinutes,
      bufferMinutes: settings.bufferMinutes,
      occupiedSlots: occupied,
    })
    if (!check.available) {
      throw new Error('Selected slot conflicts with another active booking for this barber.')
    }

    writeLocal(
      STORAGE_KEYS.appointments,
      all.map((a) =>
        a.id === id
          ? {
              ...a,
              appointmentDate: newDate,
              startMinute: newStartMinute,
              endMinute: newStartMinute + a.durationMinutes,
              barberId: barber.id,
              barberName: barber.name,
            }
          : a
      )
    )
  },

  // -------------------- MEDIA UPLOAD --------------------
  async uploadStudioImage(file: File, folder: 'barbers' | 'services'): Promise<string> {
    if (supabase) {
      const ext = file.name.split('.').pop() || 'jpg'
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
      const { error } = await supabase.storage.from('studio-media').upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      })
      if (error) throw new Error(error.message)
      const { data } = supabase.storage.from('studio-media').getPublicUrl(path)
      return data.publicUrl
    }

    // Local preview Data URL fallback
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new Error('Failed to read uploaded image file'))
      reader.readAsDataURL(file)
    })
  },

  // -------------------- ADMIN AUTHENTICATION --------------------
  async getAdminSession(): Promise<AdminUserSession | null> {
    if (supabase) {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (!session?.user) return null
      const { data: adminRow } = await supabase
        .from('admin_users')
        .select('email, role')
        .eq('user_id', session.user.id)
        .maybeSingle()
      if (!adminRow) return null
      return {
        email: String(adminRow.email),
        role: (adminRow.role as AdminUserSession['role']) ?? 'admin',
        mode: 'supabase',
      }
    }
    return readLocal<AdminUserSession | null>(STORAGE_KEYS.adminSession, null)
  },

  async loginAdmin(email: string, password: string): Promise<AdminUserSession> {
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (error || !data.user) {
        throw new Error(error?.message || 'Invalid admin credentials.')
      }
      const { data: adminRow, error: roleErr } = await supabase
        .from('admin_users')
        .select('email, role')
        .eq('user_id', data.user.id)
        .maybeSingle()
      if (roleErr || !adminRow) {
        await supabase.auth.signOut()
        throw new Error('This account does not have Topon Hair Dresser admin permissions.')
      }
      return {
        email: String(adminRow.email),
        role: (adminRow.role as AdminUserSession['role']) ?? 'admin',
        mode: 'supabase',
      }
    }

    // Interactive demo sandbox auth
    if (
      email.trim().toLowerCase() === LOCAL_DEMO_ADMIN_EMAIL &&
      password === LOCAL_DEMO_ADMIN_PASS
    ) {
      const session: AdminUserSession = {
        email: LOCAL_DEMO_ADMIN_EMAIL,
        role: 'owner',
        mode: 'local',
      }
      writeLocal(STORAGE_KEYS.adminSession, session)
      return session
    }

    throw new Error('Invalid email or password.')
  },

  async loginDemoInstant(): Promise<AdminUserSession> {
    const existing = readLocal<AdminUserSession | null>(STORAGE_KEYS.adminSession, null)
    if (existing) return existing
    const session: AdminUserSession = {
      email: LOCAL_DEMO_ADMIN_EMAIL,
      role: 'owner',
      mode: 'local',
    }
    writeLocal(STORAGE_KEYS.adminSession, session)
    return session
  },

  resetDemoSandbox(): void {
    const keysToReset: (keyof typeof STORAGE_KEYS)[] = [
      'settings',
      'services',
      'barbers',
      'holidays',
      'appointments',
      'seq',
      'incomes',
      'expenses',
      'salaryConfigs',
      'salaryPayments',
      'gallery',
      'reviews',
    ]
    for (const k of keysToReset) {
      try {
        localStorage.removeItem(STORAGE_KEYS[k])
      } catch {
        // ignore
      }
    }
  },

  async logoutAdmin(): Promise<void> {
    if (supabase) {
      await supabase.auth.signOut()
      return
    }
    localStorage.removeItem(STORAGE_KEYS.adminSession)
  },

  getTodayDateStr(): string {
    return format(new Date(), 'yyyy-MM-dd')
  },

  // ==================== MINI-ERP: INCOME LEDGER ====================
  async getIncomeEntries(): Promise<IncomeEntry[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('income_entries')
        .select('*')
        .order('entry_date', { ascending: false })
        .order('created_at', { ascending: false })
      if (!error && data) {
        return data.map((r: Record<string, unknown>) => ({
          id: String(r.id),
          entryDate: String(r.entry_date),
          source: (r.source as IncomeSource) ?? 'walk_in',
          category: String(r.category ?? 'Haircut'),
          barberId: r.barber_id ? String(r.barber_id) : null,
          barberName: String(r.barber_name ?? 'Topon Roy'),
          appointmentId: r.appointment_id ? String(r.appointment_id) : null,
          customerName: r.customer_name ? String(r.customer_name) : null,
          amountBdt: Number(r.amount_bdt ?? 0),
          paymentMethod: (r.payment_method as PaymentMethod) ?? 'cash',
          notes: r.notes ? String(r.notes) : null,
          createdAt: String(r.created_at),
        }))
      }
    }
    return readSeededLocal<IncomeEntry[]>(STORAGE_KEYS.incomes, buildDemoIncomes)
  },

  async addIncomeEntry(
    entry: Omit<IncomeEntry, 'id' | 'createdAt'>
  ): Promise<IncomeEntry> {
    if (entry.amountBdt <= 0) throw new Error('Amount must be greater than 0 BDT.')
    if (supabase) {
      const { data, error } = await supabase
        .from('income_entries')
        .insert({
          entry_date: entry.entryDate,
          source: entry.source,
          category: entry.category,
          barber_id: entry.barberId,
          barber_name: entry.barberName,
          appointment_id: entry.appointmentId ?? null,
          customer_name: entry.customerName ?? null,
          amount_bdt: Math.round(entry.amountBdt),
          payment_method: entry.paymentMethod,
          notes: entry.notes ?? null,
        })
        .select()
        .single()
      if (error) throw new Error(error.message)
      return {
        id: String(data.id),
        entryDate: String(data.entry_date),
        source: data.source as IncomeSource,
        category: String(data.category),
        barberId: data.barber_id ? String(data.barber_id) : null,
        barberName: String(data.barber_name),
        appointmentId: data.appointment_id ? String(data.appointment_id) : null,
        customerName: data.customer_name ? String(data.customer_name) : null,
        amountBdt: Number(data.amount_bdt),
        paymentMethod: data.payment_method as PaymentMethod,
        notes: data.notes ? String(data.notes) : null,
        createdAt: String(data.created_at),
      }
    }

    const created: IncomeEntry = {
      ...entry,
      amountBdt: Math.round(entry.amountBdt),
      id: `inc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    }
    const existing = readSeededLocal<IncomeEntry[]>(STORAGE_KEYS.incomes, buildDemoIncomes)
    writeLocal(STORAGE_KEYS.incomes, [created, ...existing])
    return created
  },

  async deleteIncomeEntry(id: string): Promise<void> {
    if (supabase) {
      const { error } = await supabase.from('income_entries').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return
    }
    const existing = readSeededLocal<IncomeEntry[]>(STORAGE_KEYS.incomes, buildDemoIncomes)
    writeLocal(
      STORAGE_KEYS.incomes,
      existing.filter((e) => e.id !== id)
    )
  },

  // ==================== MINI-ERP: EXPENSE LEDGER ====================
  async getExpenseEntries(): Promise<ExpenseEntry[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('expense_entries')
        .select('*')
        .order('entry_date', { ascending: false })
        .order('created_at', { ascending: false })
      if (!error && data) {
        return data.map((r: Record<string, unknown>) => ({
          id: String(r.id),
          entryDate: String(r.entry_date),
          category: String(r.category ?? 'Other Expense'),
          title: String(r.title ?? ''),
          vendor: r.vendor ? String(r.vendor) : null,
          amountBdt: Number(r.amount_bdt ?? 0),
          paymentMethod: (r.payment_method as PaymentMethod) ?? 'cash',
          notes: r.notes ? String(r.notes) : null,
          createdAt: String(r.created_at),
        }))
      }
    }
    return readSeededLocal<ExpenseEntry[]>(STORAGE_KEYS.expenses, buildDemoExpenses)
  },

  async addExpenseEntry(
    entry: Omit<ExpenseEntry, 'id' | 'createdAt'>
  ): Promise<ExpenseEntry> {
    if (entry.amountBdt <= 0) throw new Error('Expense amount must be greater than 0 BDT.')
    if (!entry.title.trim()) throw new Error('Expense title is required.')
    if (supabase) {
      const { data, error } = await supabase
        .from('expense_entries')
        .insert({
          entry_date: entry.entryDate,
          category: entry.category,
          title: entry.title.trim(),
          vendor: entry.vendor?.trim() || null,
          amount_bdt: Math.round(entry.amountBdt),
          payment_method: entry.paymentMethod,
          notes: entry.notes?.trim() || null,
        })
        .select()
        .single()
      if (error) throw new Error(error.message)
      return {
        id: String(data.id),
        entryDate: String(data.entry_date),
        category: String(data.category),
        title: String(data.title),
        vendor: data.vendor ? String(data.vendor) : null,
        amountBdt: Number(data.amount_bdt),
        paymentMethod: data.payment_method as PaymentMethod,
        notes: data.notes ? String(data.notes) : null,
        createdAt: String(data.created_at),
      }
    }

    const created: ExpenseEntry = {
      ...entry,
      title: entry.title.trim(),
      amountBdt: Math.round(entry.amountBdt),
      id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    }
    const existing = readSeededLocal<ExpenseEntry[]>(STORAGE_KEYS.expenses, buildDemoExpenses)
    writeLocal(STORAGE_KEYS.expenses, [created, ...existing])
    return created
  },

  async deleteExpenseEntry(id: string): Promise<void> {
    if (supabase) {
      const { error } = await supabase.from('expense_entries').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return
    }
    const existing = readSeededLocal<ExpenseEntry[]>(STORAGE_KEYS.expenses, buildDemoExpenses)
    writeLocal(
      STORAGE_KEYS.expenses,
      existing.filter((e) => e.id !== id)
    )
  },

  // ==================== MINI-ERP: STAFF SALARY & PAYROLL ====================
  async getSalaryConfigs(): Promise<StaffSalaryConfig[]> {
    if (supabase) {
      const { data, error } = await supabase.from('staff_salary_configs').select('*')
      if (!error && data) {
        return data.map((r: Record<string, unknown>) => ({
          barberId: String(r.barber_id),
          payType: (r.pay_type as StaffPayType) ?? 'fixed_monthly',
          baseMonthlySalaryBdt: Number(r.base_monthly_salary_bdt ?? 0),
          commissionPercent: Number(r.commission_percent ?? 0),
        }))
      }
    }
    return readSeededLocal<StaffSalaryConfig[]>(STORAGE_KEYS.salaryConfigs, buildDemoSalaryConfigs)
  },

  async upsertSalaryConfig(config: StaffSalaryConfig): Promise<StaffSalaryConfig> {
    if (supabase) {
      const { error } = await supabase.from('staff_salary_configs').upsert({
        barber_id: config.barberId,
        pay_type: config.payType,
        base_monthly_salary_bdt: Math.max(0, Math.round(config.baseMonthlySalaryBdt)),
        commission_percent: Math.min(100, Math.max(0, config.commissionPercent)),
        updated_at: new Date().toISOString(),
      })
      if (error) throw new Error(error.message)
      return config
    }

    const existing = readSeededLocal<StaffSalaryConfig[]>(
      STORAGE_KEYS.salaryConfigs,
      buildDemoSalaryConfigs
    )
    const idx = existing.findIndex((c) => c.barberId === config.barberId)
    const next =
      idx >= 0
        ? existing.map((c) => (c.barberId === config.barberId ? config : c))
        : [...existing, config]
    writeLocal(STORAGE_KEYS.salaryConfigs, next)
    return config
  },

  async getSalaryPayments(): Promise<SalaryPayment[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('salary_payments')
        .select('*')
        .order('payment_date', { ascending: false })
        .order('created_at', { ascending: false })
      if (!error && data) {
        return data.map((r: Record<string, unknown>) => ({
          id: String(r.id),
          barberId: String(r.barber_id),
          barberName: String(r.barber_name),
          salaryMonth: String(r.salary_month),
          paymentDate: String(r.payment_date),
          paymentType: (r.payment_type as SalaryPaymentType) ?? 'salary',
          amountBdt: Number(r.amount_bdt ?? 0),
          paymentMethod: (r.payment_method as PaymentMethod) ?? 'cash',
          notes: r.notes ? String(r.notes) : null,
          createdAt: String(r.created_at),
        }))
      }
    }
    return readSeededLocal<SalaryPayment[]>(STORAGE_KEYS.salaryPayments, buildDemoSalaryPayments)
  },

  async addSalaryPayment(
    payment: Omit<SalaryPayment, 'id' | 'createdAt'>
  ): Promise<SalaryPayment> {
    if (payment.amountBdt <= 0) throw new Error('Payment amount must be greater than 0 BDT.')
    if (supabase) {
      const { data, error } = await supabase
        .from('salary_payments')
        .insert({
          barber_id: payment.barberId,
          barber_name: payment.barberName,
          salary_month: payment.salaryMonth,
          payment_date: payment.paymentDate,
          payment_type: payment.paymentType,
          amount_bdt: Math.round(payment.amountBdt),
          payment_method: payment.paymentMethod,
          notes: payment.notes?.trim() || null,
        })
        .select()
        .single()
      if (error) throw new Error(error.message)
      return {
        id: String(data.id),
        barberId: String(data.barber_id),
        barberName: String(data.barber_name),
        salaryMonth: String(data.salary_month),
        paymentDate: String(data.payment_date),
        paymentType: data.payment_type as SalaryPaymentType,
        amountBdt: Number(data.amount_bdt),
        paymentMethod: data.payment_method as PaymentMethod,
        notes: data.notes ? String(data.notes) : null,
        createdAt: String(data.created_at),
      }
    }

    const created: SalaryPayment = {
      ...payment,
      amountBdt: Math.round(payment.amountBdt),
      id: `sal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    }
    const existing = readSeededLocal<SalaryPayment[]>(STORAGE_KEYS.salaryPayments, buildDemoSalaryPayments)
    writeLocal(STORAGE_KEYS.salaryPayments, [created, ...existing])
    return created
  },

  async deleteSalaryPayment(id: string): Promise<void> {
    if (supabase) {
      const { error } = await supabase.from('salary_payments').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return
    }
    const existing = readSeededLocal<SalaryPayment[]>(STORAGE_KEYS.salaryPayments, buildDemoSalaryPayments)
    writeLocal(
      STORAGE_KEYS.salaryPayments,
      existing.filter((p) => p.id !== id)
    )
  },

  // ==================== GALLERY / STUDIO PHOTOS ====================
  async getGalleryItems(): Promise<GalleryItem[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('gallery_items')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })
      if (!error && data && data.length > 0) {
        return data.map((r: Record<string, unknown>) => ({
          id: String(r.id),
          title: String(r.title),
          category: (r.category as GalleryItem['category']) ?? 'haircut',
          imageUrl: String(r.image_url),
          barberName: String(r.barber_name ?? 'Topon Roy'),
          caption: String(r.caption ?? ''),
          isBeforeAfter: Boolean(r.is_before_after ?? false),
          beforeNote: r.before_note ? String(r.before_note) : undefined,
          afterNote: r.after_note ? String(r.after_note) : undefined,
          aspect: (r.aspect as GalleryItem['aspect']) ?? 'tall',
        }))
      }
    }
    return readLocal<GalleryItem[]>(STORAGE_KEYS.gallery, GALLERY_ITEMS)
  },

  async upsertGalleryItem(item: GalleryItem): Promise<GalleryItem> {
    if (supabase) {
      const isExistingUuid =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(item.id)
      const payload = {
        ...(isExistingUuid ? { id: item.id } : {}),
        title: item.title.trim(),
        category: item.category,
        image_url: item.imageUrl.trim(),
        barber_name: item.barberName.trim() || 'Topon Roy',
        caption: item.caption.trim(),
        is_before_after: Boolean(item.isBeforeAfter),
        before_note: item.beforeNote?.trim() || null,
        after_note: item.afterNote?.trim() || null,
        aspect: item.aspect,
      }
      const { data, error } = await supabase
        .from('gallery_items')
        .upsert(payload)
        .select()
        .single()
      if (error) throw new Error(error.message)
      return {
        id: String(data.id),
        title: String(data.title),
        category: data.category as GalleryItem['category'],
        imageUrl: String(data.image_url),
        barberName: String(data.barber_name),
        caption: String(data.caption ?? ''),
        isBeforeAfter: Boolean(data.is_before_after),
        beforeNote: data.before_note ? String(data.before_note) : undefined,
        afterNote: data.after_note ? String(data.after_note) : undefined,
        aspect: data.aspect as GalleryItem['aspect'],
      }
    }

    const list = readLocal<GalleryItem[]>(STORAGE_KEYS.gallery, GALLERY_ITEMS)
    const idx = list.findIndex((g) => g.id === item.id)
    const next = idx >= 0 ? list.map((g) => (g.id === item.id ? item : g)) : [item, ...list]
    writeLocal(STORAGE_KEYS.gallery, next)
    return item
  },

  async deleteGalleryItem(id: string): Promise<void> {
    if (supabase) {
      const { error } = await supabase.from('gallery_items').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return
    }
    const list = readLocal<GalleryItem[]>(STORAGE_KEYS.gallery, GALLERY_ITEMS)
    writeLocal(
      STORAGE_KEYS.gallery,
      list.filter((g) => g.id !== id)
    )
  },

  // ==================== REAL CUSTOMER REVIEWS ====================
  async getCustomerReviews(): Promise<CustomerReview[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('customer_reviews')
        .select('*')
        .order('created_at', { ascending: false })
      if (!error && data) {
        return data.map((r: Record<string, unknown>) => ({
          id: String(r.id),
          clientName: String(r.client_name),
          serviceTaken: String(r.service_taken ?? 'Haircut'),
          barberName: String(r.barber_name ?? 'Topon Roy'),
          rating: Number(r.rating ?? 5),
          quote: String(r.quote),
          isApproved: Boolean(r.is_approved ?? true),
          createdAt: String(r.created_at),
        }))
      }
    }
    return readSeededLocal<CustomerReview[]>(STORAGE_KEYS.reviews, buildDemoReviews)
  },

  async submitCustomerReview(input: {
    clientName: string
    serviceTaken: string
    barberName: string
    rating: number
    quote: string
  }): Promise<CustomerReview> {
    if (input.clientName.trim().length < 2) throw new Error('Please enter your name.')
    if (input.quote.trim().length < 6) throw new Error('Please write a short review (at least 6 characters).')
    if (supabase) {
      const { data, error } = await supabase
        .from('customer_reviews')
        .insert({
          client_name: input.clientName.trim(),
          service_taken: input.serviceTaken,
          barber_name: input.barberName,
          rating: Math.min(5, Math.max(1, Math.round(input.rating))),
          quote: input.quote.trim(),
          is_approved: true,
        })
        .select()
        .single()
      if (error) throw new Error(error.message)
      return {
        id: String(data.id),
        clientName: String(data.client_name),
        serviceTaken: String(data.service_taken),
        barberName: String(data.barber_name),
        rating: Number(data.rating),
        quote: String(data.quote),
        isApproved: Boolean(data.is_approved),
        createdAt: String(data.created_at),
      }
    }

    const created: CustomerReview = {
      id: `rev-${Date.now()}`,
      clientName: input.clientName.trim(),
      serviceTaken: input.serviceTaken,
      barberName: input.barberName,
      rating: Math.min(5, Math.max(1, Math.round(input.rating))),
      quote: input.quote.trim(),
      isApproved: true,
      createdAt: new Date().toISOString(),
    }
    const existing = readSeededLocal<CustomerReview[]>(STORAGE_KEYS.reviews, buildDemoReviews)
    writeLocal(STORAGE_KEYS.reviews, [created, ...existing])
    return created
  },

  async updateReviewApproval(id: string, isApproved: boolean): Promise<void> {
    if (supabase) {
      const { error } = await supabase
        .from('customer_reviews')
        .update({ is_approved: isApproved })
        .eq('id', id)
      if (error) throw new Error(error.message)
      return
    }
    const existing = readSeededLocal<CustomerReview[]>(STORAGE_KEYS.reviews, buildDemoReviews)
    writeLocal(
      STORAGE_KEYS.reviews,
      existing.map((r) => (r.id === id ? { ...r, isApproved } : r))
    )
  },

  async deleteCustomerReview(id: string): Promise<void> {
    if (supabase) {
      const { error } = await supabase.from('customer_reviews').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return
    }
    const existing = readSeededLocal<CustomerReview[]>(STORAGE_KEYS.reviews, buildDemoReviews)
    writeLocal(
      STORAGE_KEYS.reviews,
      existing.filter((r) => r.id !== id)
    )
  },

  async changeAdminEmail(newEmail: string): Promise<string> {
    const clean = newEmail.trim().toLowerCase()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) {
      throw new Error('Please enter a valid email address.')
    }
    if (supabase) {
      const { error } = await supabase.rpc('update_admin_email', {
        p_new_email: clean,
      })
      if (error) throw new Error(error.message)
      await supabase.auth.refreshSession()
      return clean
    }

    const session = readLocal<AdminUserSession | null>(STORAGE_KEYS.adminSession, null)
    if (session) {
      writeLocal(STORAGE_KEYS.adminSession, { ...session, email: clean })
    }
    return clean
  },

  async changeAdminPassword(newPassword: string): Promise<void> {
    if (newPassword.length < 6) throw new Error('Password must be at least 6 characters.')
    if (!supabase) {
      // Demo sandbox: simulate instant password update cleanly
      return
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) throw new Error(error.message)
  },
}
