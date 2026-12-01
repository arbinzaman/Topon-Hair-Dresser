export type ServiceCategory = 'haircut' | 'shave' | 'fade' | 'beard' | 'treatment' | 'combo'

export interface ServiceItem {
  id: string
  name: string
  slug: string
  category: ServiceCategory
  description: string
  durationMinutes: number
  priceBdt: number
  imageUrl: string
  isActive: boolean
  isBookingOption: boolean
  isFeatured?: boolean
  tag?: string
  sortOrder?: number
}

export interface BarberProfile {
  id: string
  name: string
  slug: string
  role: string
  speciality: string
  experienceYears: number
  bio: string
  photoUrl: string
  workingDays: string[]
  /** 0 = Sun, 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat */
  workingDayIndices: number[]
  startTime: string // "08:00"
  endTime: string // "22:00"
  breakStart: string | null // e.g. "13:30" or null
  breakEnd: string | null // e.g. "14:30" or null
  isActive: boolean
  signatureStyle: string
}

export interface HolidayItem {
  id: string
  holidayDate: string // YYYY-MM-DD
  title: string
  notes?: string
}

export interface GalleryItem {
  id: string
  title: string
  category: 'haircut' | 'beard' | 'transformation' | 'studio'
  imageUrl: string
  barberName: string
  caption: string
  isBeforeAfter?: boolean
  beforeNote?: string
  afterNote?: string
  aspect: 'tall' | 'square' | 'wide'
}

export interface DemoTestimonial {
  id: string
  clientName: string
  clientNameBn: string
  serviceTaken: string
  serviceTakenBn: string
  barberName: string
  quote: string
  quoteBn: string
  visitTag: string
  visitTagBn: string
  isDemo: true
}

export interface CustomerReview {
  id: string
  clientName: string
  serviceTaken: string
  barberName: string
  rating: number
  quote: string
  isApproved: boolean
  createdAt: string
}

export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'no_show'

export interface AppointmentRecord {
  id: string
  bookingReference: string // e.g. TOPON-2026-0001
  serialNumber: number
  barberId: string
  barberName: string
  serviceId: string
  serviceName: string
  customerName: string
  customerPhone: string
  customerEmail?: string | null
  appointmentDate: string // YYYY-MM-DD
  startMinute: number // minutes from midnight (e.g., 480 = 08:00)
  endMinute: number
  bufferMinutes: number
  durationMinutes: number
  priceBdt: number
  status: AppointmentStatus
  notes?: string | null
  createdAt: string
}

export interface OccupiedSlot {
  barberId: string
  startMinute: number
  endMinute: number
  bufferMinutes: number
}

export interface TimeSlotOption {
  startMinute: number
  endMinute: number
  label: string // e.g. "8:00 AM"
  period: 'morning' | 'afternoon' | 'evening'
  available: boolean
  reason?: string
  availableBarberIds: string[]
}

export interface BusinessSettings {
  shopName: string
  tagline: string
  addressLine: string
  areaCity: string
  latitude: number
  longitude: number
  googleMapsUrl: string
  shopPhotoMapsUrl: string
  googleMapsEmbedUrl: string
  phone: string
  phoneDisplay: string
  whatsapp: string
  whatsappDisplay: string
  facebookUrl: string
  facebookLabel: string
  openingTime: string // "08:00"
  closingTime: string // "22:00"
  breakStart: string | null
  breakEnd: string | null
  /** 0 = Sunday */
  weeklyOffDays: number[]
  openingHoursSummary: string
  weeklyOffSummary: string
  parkingInstructions: string
  cancellationPolicy: string
  cancellationNoticeHours: number
  yearsOfExperience: number
  bookingAdvanceDays: number
  bufferMinutes: number
  slotIntervalMinutes: number
  showPublicPrices: boolean
  heroMainUrl: string
  heroCraftUrl: string
  studioInteriorUrl: string
  verifiedGoogleRating: number | null
  verifiedGoogleReviewCount: number | null
}

export interface CreateBookingInput {
  serviceId: string
  barberId: string | null // null = Any Available Barber
  appointmentDate: string // YYYY-MM-DD
  startMinute: number
  customerName: string
  customerPhone: string
  customerEmail?: string
  notes?: string
}

export interface AdminUserSession {
  email: string
  role: 'owner' | 'admin' | 'manager'
  mode: 'supabase' | 'local'
}

// ============================================================================
// MINI-ERP: INCOME, EXPENSE & STAFF SALARY TYPES
// ============================================================================

export type PaymentMethod = 'cash' | 'bkash' | 'nagad' | 'rocket' | 'bank'

export type IncomeSource = 'walk_in' | 'appointment' | 'product_sale' | 'other'

export interface IncomeEntry {
  id: string
  entryDate: string // YYYY-MM-DD
  source: IncomeSource
  category: string // Haircut, Shave, Haircut & Shave, etc.
  barberId: string | null
  barberName: string
  appointmentId?: string | null
  customerName?: string | null
  amountBdt: number
  paymentMethod: PaymentMethod
  notes?: string | null
  createdAt: string
}

export interface ExpenseEntry {
  id: string
  entryDate: string // YYYY-MM-DD
  category: string // Shop Rent, Electricity, Blades & Supplies, etc.
  title: string
  vendor?: string | null
  amountBdt: number
  paymentMethod: PaymentMethod
  notes?: string | null
  createdAt: string
}

export type StaffPayType = 'fixed_monthly' | 'commission' | 'hybrid'

export interface StaffSalaryConfig {
  barberId: string
  payType: StaffPayType
  baseMonthlySalaryBdt: number
  commissionPercent: number
}

export type SalaryPaymentType = 'salary' | 'advance' | 'bonus' | 'commission_payout'

export interface SalaryPayment {
  id: string
  barberId: string
  barberName: string
  salaryMonth: string // YYYY-MM
  paymentDate: string // YYYY-MM-DD
  paymentType: SalaryPaymentType
  amountBdt: number
  paymentMethod: PaymentMethod
  notes?: string | null
  createdAt: string
}

