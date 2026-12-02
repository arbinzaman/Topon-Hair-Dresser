import { addDays, format, subDays } from 'date-fns'
import type {
  AppointmentRecord,
  CustomerReview,
  ExpenseEntry,
  IncomeEntry,
  SalaryPayment,
  StaffSalaryConfig,
} from '@/types'

export const DEMO_SAMPLE_LOOKUP = {
  bookingReference: 'TOPON-2026-0001',
  phone: '01711000001',
}

function openDateOffset(offsetDays: number): string {
  const d = offsetDays >= 0 ? addDays(new Date(), offsetDays) : subDays(new Date(), Math.abs(offsetDays))
  // Avoid Sunday (0) for sample appointments
  if (d.getDay() === 0) {
    return format(addDays(d, 1), 'yyyy-MM-dd')
  }
  return format(d, 'yyyy-MM-dd')
}

export function buildDemoAppointments(): AppointmentRecord[] {
  const today = format(new Date(), 'yyyy-MM-dd')
  const tomorrow = openDateOffset(1)
  const yesterday = openDateOffset(-1)

  return [
    {
      id: 'demo-apt-1',
      bookingReference: 'TOPON-2026-0001',
      serialNumber: 1,
      barberId: 'barber-topon',
      barberName: 'Topon Roy',
      serviceId: 'srv-haircut-shave',
      serviceName: 'Haircut & Shave',
      customerName: 'Tanvir Ahmed',
      customerPhone: '01711000001',
      customerEmail: 'tanvir@example.com',
      appointmentDate: today,
      startMinute: 540, // 9:00 AM
      endMinute: 585,
      bufferMinutes: 5,
      durationMinutes: 45,
      priceBdt: 250,
      status: 'confirmed',
      notes: 'Mid skin fade + clean razor beard line',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-apt-2',
      bookingReference: 'TOPON-2026-0002',
      serialNumber: 2,
      barberId: 'barber-topon',
      barberName: 'Topon Roy',
      serviceId: 'srv-haircut',
      serviceName: 'Haircut',
      customerName: 'Rakibul Islam',
      customerPhone: '01711000002',
      appointmentDate: today,
      startMinute: 630, // 10:30 AM
      endMinute: 660,
      bufferMinutes: 5,
      durationMinutes: 30,
      priceBdt: 150,
      status: 'in_progress',
      notes: 'Short classic scissor cut',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-apt-3',
      bookingReference: 'TOPON-2026-0003',
      serialNumber: 1,
      barberId: 'barber-diponkar',
      barberName: 'Diponkar Roy',
      serviceId: 'srv-shave',
      serviceName: 'Shave',
      customerName: 'Mehedi Hasan',
      customerPhone: '01711000003',
      appointmentDate: today,
      startMinute: 690, // 11:30 AM
      endMinute: 710,
      bufferMinutes: 5,
      durationMinutes: 20,
      priceBdt: 100,
      status: 'pending',
      notes: 'Hot towel clean shave',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-apt-4',
      bookingReference: 'TOPON-2026-0004',
      serialNumber: 2,
      barberId: 'barber-diponkar',
      barberName: 'Diponkar Roy',
      serviceId: 'srv-haircut-shave',
      serviceName: 'Haircut & Shave',
      customerName: 'Sajjad Hossain',
      customerPhone: '01711000004',
      appointmentDate: today,
      startMinute: 960, // 4:00 PM
      endMinute: 1005,
      bufferMinutes: 5,
      durationMinutes: 45,
      priceBdt: 250,
      status: 'pending',
      notes: 'Textured crop + beard trim',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-apt-5',
      bookingReference: 'TOPON-2026-0005',
      serialNumber: 1,
      barberId: 'barber-topon',
      barberName: 'Topon Roy',
      serviceId: 'srv-haircut',
      serviceName: 'Haircut',
      customerName: 'Nayeem Chowdhury',
      customerPhone: '01711000005',
      appointmentDate: tomorrow,
      startMinute: 600, // 10:00 AM
      endMinute: 630,
      bufferMinutes: 5,
      durationMinutes: 30,
      priceBdt: 150,
      status: 'confirmed',
      notes: 'Executive taper',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-apt-6',
      bookingReference: 'TOPON-2026-0006',
      serialNumber: 1,
      barberId: 'barber-topon',
      barberName: 'Topon Roy',
      serviceId: 'srv-haircut-shave',
      serviceName: 'Haircut & Shave',
      customerName: 'Faisal Mahmud',
      customerPhone: '01711000006',
      appointmentDate: yesterday,
      startMinute: 510, // 8:30 AM
      endMinute: 555,
      bufferMinutes: 5,
      durationMinutes: 45,
      priceBdt: 250,
      status: 'completed',
      notes: 'Completed via QR serial',
      createdAt: new Date().toISOString(),
    },
  ]
}

export function buildDemoIncomes(): IncomeEntry[] {
  const d = (ago: number) => format(subDays(new Date(), ago), 'yyyy-MM-dd')
  const now = new Date().toISOString()

  return [
    {
      id: 'demo-inc-1',
      entryDate: d(0),
      source: 'appointment',
      category: 'Haircut & Shave',
      barberId: 'barber-topon',
      barberName: 'Topon Roy',
      customerName: 'Tanvir Ahmed',
      amountBdt: 250,
      paymentMethod: 'bkash',
      notes: 'Serial TOPON-2026-0001',
      createdAt: now,
    },
    {
      id: 'demo-inc-2',
      entryDate: d(0),
      source: 'walk_in',
      category: 'Haircut',
      barberId: 'barber-diponkar',
      barberName: 'Diponkar Roy',
      customerName: 'Imran Mia',
      amountBdt: 150,
      paymentMethod: 'cash',
      notes: 'Morning walk-in',
      createdAt: now,
    },
    {
      id: 'demo-inc-3',
      entryDate: d(0),
      source: 'walk_in',
      category: 'Skin Fade',
      barberId: 'barber-topon',
      barberName: 'Topon Roy',
      customerName: 'Shakil Khan',
      amountBdt: 200,
      paymentMethod: 'cash',
      createdAt: now,
    },
    {
      id: 'demo-inc-4',
      entryDate: d(0),
      source: 'walk_in',
      category: 'Shave',
      barberId: 'barber-diponkar',
      barberName: 'Diponkar Roy',
      customerName: 'Kamrul Hasan',
      amountBdt: 100,
      paymentMethod: 'nagad',
      createdAt: now,
    },
    {
      id: 'demo-inc-5',
      entryDate: d(1),
      source: 'appointment',
      category: 'Haircut & Shave',
      barberId: 'barber-topon',
      barberName: 'Topon Roy',
      customerName: 'Faisal Mahmud',
      amountBdt: 250,
      paymentMethod: 'cash',
      createdAt: now,
    },
    {
      id: 'demo-inc-6',
      entryDate: d(1),
      source: 'walk_in',
      category: 'Haircut & Shave',
      barberId: 'barber-diponkar',
      barberName: 'Diponkar Roy',
      customerName: 'Walk-In Clients (6)',
      amountBdt: 1450,
      paymentMethod: 'cash',
      notes: 'Daily counter batch',
      createdAt: now,
    },
    {
      id: 'demo-inc-7',
      entryDate: d(1),
      source: 'walk_in',
      category: 'Haircut',
      barberId: 'barber-topon',
      barberName: 'Topon Roy',
      customerName: 'Walk-In Clients (8)',
      amountBdt: 1900,
      paymentMethod: 'bkash',
      notes: 'bKash & cash combined',
      createdAt: now,
    },
    {
      id: 'demo-inc-8',
      entryDate: d(2),
      source: 'walk_in',
      category: 'Haircut & Shave',
      barberId: 'barber-topon',
      barberName: 'Topon Roy',
      customerName: 'Day Collection',
      amountBdt: 2400,
      paymentMethod: 'cash',
      createdAt: now,
    },
    {
      id: 'demo-inc-9',
      entryDate: d(2),
      source: 'walk_in',
      category: 'Skin Fade',
      barberId: 'barber-diponkar',
      barberName: 'Diponkar Roy',
      customerName: 'Day Collection',
      amountBdt: 1650,
      paymentMethod: 'nagad',
      createdAt: now,
    },
    {
      id: 'demo-inc-10',
      entryDate: d(3),
      source: 'walk_in',
      category: 'Haircut',
      barberId: 'barber-topon',
      barberName: 'Topon Roy',
      customerName: 'Day Collection',
      amountBdt: 2150,
      paymentMethod: 'cash',
      createdAt: now,
    },
    {
      id: 'demo-inc-11',
      entryDate: d(3),
      source: 'walk_in',
      category: 'Beard Styling',
      barberId: 'barber-diponkar',
      barberName: 'Diponkar Roy',
      customerName: 'Day Collection',
      amountBdt: 1350,
      paymentMethod: 'cash',
      createdAt: now,
    },
    {
      id: 'demo-inc-12',
      entryDate: d(4),
      source: 'walk_in',
      category: 'Haircut & Shave',
      barberId: 'barber-topon',
      barberName: 'Topon Roy',
      customerName: 'Weekend Rush',
      amountBdt: 3100,
      paymentMethod: 'cash',
      createdAt: now,
    },
    {
      id: 'demo-inc-13',
      entryDate: d(4),
      source: 'walk_in',
      category: 'Haircut',
      barberId: 'barber-diponkar',
      barberName: 'Diponkar Roy',
      customerName: 'Weekend Rush',
      amountBdt: 2100,
      paymentMethod: 'bkash',
      createdAt: now,
    },
    {
      id: 'demo-inc-14',
      entryDate: d(5),
      source: 'walk_in',
      category: 'Haircut & Shave',
      barberId: 'barber-topon',
      barberName: 'Topon Roy',
      customerName: 'Day Collection',
      amountBdt: 2600,
      paymentMethod: 'cash',
      createdAt: now,
    },
  ]
}

export function buildDemoExpenses(): ExpenseEntry[] {
  const d = (ago: number) => format(subDays(new Date(), ago), 'yyyy-MM-dd')
  const now = new Date().toISOString()

  return [
    {
      id: 'demo-exp-1',
      entryDate: d(0),
      category: 'Blades & Disposable Supplies',
      title: 'Gillette 7 O’Clock Blades (2 Boxes) & Neck Strips',
      vendor: 'Murapara Wholesale',
      amountBdt: 680,
      paymentMethod: 'cash',
      createdAt: now,
    },
    {
      id: 'demo-exp-2',
      entryDate: d(1),
      category: 'Cream, Foam, Oil & Shampoo',
      title: 'Shaving Foam, Aftershave Lotion & Menthol Shampoo',
      vendor: 'Rupgonj Cosmetics',
      amountBdt: 1150,
      paymentMethod: 'bkash',
      createdAt: now,
    },
    {
      id: 'demo-exp-3',
      entryDate: d(2),
      category: 'Tea, Water & Hospitality',
      title: 'Drinking Water Jar & Shop Tea/Snacks',
      amountBdt: 340,
      paymentMethod: 'cash',
      createdAt: now,
    },
    {
      id: 'demo-exp-4',
      entryDate: d(3),
      category: 'Electricity & Utilities',
      title: 'Monthly Electricity Bill (DESCO/REB)',
      amountBdt: 1650,
      paymentMethod: 'bkash',
      createdAt: now,
    },
    {
      id: 'demo-exp-5',
      entryDate: d(4),
      category: 'Scissors & Machine Maintenance',
      title: 'Wahl Trimmer Blade Alignment & Oil',
      amountBdt: 450,
      paymentMethod: 'cash',
      createdAt: now,
    },
    {
      id: 'demo-exp-6',
      entryDate: d(5),
      category: 'Shop Rent',
      title: 'Monthly Shop Rent — Sim Fabrics Gate',
      vendor: 'Market Landlord',
      amountBdt: 6500,
      paymentMethod: 'cash',
      createdAt: now,
    },
  ]
}

export function buildDemoSalaryConfigs(): StaffSalaryConfig[] {
  return [
    {
      barberId: 'barber-diponkar',
      payType: 'hybrid',
      baseMonthlySalaryBdt: 10000,
      commissionPercent: 10,
    },
    {
      barberId: 'barber-topon',
      payType: 'fixed_monthly',
      baseMonthlySalaryBdt: 0,
      commissionPercent: 0,
    },
  ]
}

export function buildDemoSalaryPayments(): SalaryPayment[] {
  const month = format(new Date(), 'yyyy-MM')
  const d = (ago: number) => format(subDays(new Date(), ago), 'yyyy-MM-dd')
  const now = new Date().toISOString()

  return [
    {
      id: 'demo-sal-1',
      barberId: 'barber-diponkar',
      barberName: 'Diponkar Roy',
      salaryMonth: month,
      paymentDate: d(1),
      paymentType: 'advance',
      amountBdt: 2500,
      paymentMethod: 'cash',
      notes: 'Mid-week advance taken in cash',
      createdAt: now,
    },
    {
      id: 'demo-sal-2',
      barberId: 'barber-diponkar',
      barberName: 'Diponkar Roy',
      salaryMonth: month,
      paymentDate: d(4),
      paymentType: 'salary',
      amountBdt: 3000,
      paymentMethod: 'bkash',
      notes: 'Partial monthly salary paid via bKash',
      createdAt: now,
    },
  ]
}

export function buildDemoReviews(): CustomerReview[] {
  const now = new Date().toISOString()
  return [
    {
      id: 'demo-crev-1',
      clientName: 'Tanvir Ahmed (Demo)',
      serviceTaken: 'Haircut & Shave',
      barberName: 'Topon Roy',
      rating: 5,
      quote:
        'Scanned the QR code outside the shop, got my 9:00 AM serial free, and walked straight into the chair with zero waiting.',
      isApproved: true,
      createdAt: now,
    },
    {
      id: 'demo-crev-2',
      clientName: 'Rakibul Islam (Demo)',
      serviceTaken: 'Skin Fade',
      barberName: 'Diponkar Roy',
      rating: 5,
      quote:
        'Cleanest fade in Murapara. Being able to book in Bangla from my phone makes it super easy.',
      isApproved: true,
      createdAt: now,
    },
  ]
}
