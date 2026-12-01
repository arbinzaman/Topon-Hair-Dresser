import { format, subDays } from 'date-fns'
import type {
  BarberProfile,
  ExpenseEntry,
  IncomeEntry,
  PaymentMethod,
  SalaryPayment,
  StaffSalaryConfig,
} from '@/types'

export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'cash', label: 'Cash' },
  { value: 'bkash', label: 'bKash' },
  { value: 'nagad', label: 'Nagad' },
  { value: 'rocket', label: 'Rocket' },
  { value: 'bank', label: 'Bank' },
]

export const INCOME_CATEGORIES = [
  'Haircut',
  'Shave',
  'Haircut & Shave',
  'Skin Fade',
  'Beard Styling',
  'Hair Wash & Care',
  'Product Sale',
  'Other Income',
] as const

export const EXPENSE_CATEGORIES = [
  'Shop Rent',
  'Electricity & Utilities',
  'Blades & Disposable Supplies',
  'Cream, Foam, Oil & Shampoo',
  'Scissors & Machine Maintenance',
  'Tea, Water & Hospitality',
  'Cleaning & Laundry',
  'Marketing & Printing',
  'Other Expense',
] as const

export interface MonthlyErpSummary {
  month: string
  totalIncome: number
  operatingExpenses: number
  salaryOutflow: number
  totalOutflow: number
  netProfit: number
  profitMarginPercent: number
  todayIncome: number
  todayExpenses: number
  todayNet: number
  paymentBreakdown: Record<PaymentMethod, number>
}

export function computeErpSummary(params: {
  month: string // YYYY-MM
  todayStr?: string
  incomes: IncomeEntry[]
  expenses: ExpenseEntry[]
  salaryPayments: SalaryPayment[]
}): MonthlyErpSummary {
  const { month, incomes, expenses, salaryPayments } = params
  const todayStr = params.todayStr ?? format(new Date(), 'yyyy-MM-dd')

  const monthIncomes = incomes.filter((i) => i.entryDate.startsWith(month))
  const monthExpenses = expenses.filter((e) => e.entryDate.startsWith(month))
  const monthSalaries = salaryPayments.filter(
    (s) => s.salaryMonth === month || s.paymentDate.startsWith(month)
  )

  const totalIncome = monthIncomes.reduce((sum, i) => sum + i.amountBdt, 0)
  const operatingExpenses = monthExpenses.reduce((sum, e) => sum + e.amountBdt, 0)
  const salaryOutflow = monthSalaries.reduce((sum, s) => sum + s.amountBdt, 0)
  const totalOutflow = operatingExpenses + salaryOutflow
  const netProfit = totalIncome - totalOutflow
  const profitMarginPercent =
    totalIncome > 0 ? Math.round((netProfit / totalIncome) * 1000) / 10 : 0

  const todayIncome = incomes
    .filter((i) => i.entryDate === todayStr)
    .reduce((sum, i) => sum + i.amountBdt, 0)
  const todayExpenses =
    expenses
      .filter((e) => e.entryDate === todayStr)
      .reduce((sum, e) => sum + e.amountBdt, 0) +
    salaryPayments
      .filter((s) => s.paymentDate === todayStr)
      .reduce((sum, s) => sum + s.amountBdt, 0)

  const paymentBreakdown: Record<PaymentMethod, number> = {
    cash: 0,
    bkash: 0,
    nagad: 0,
    rocket: 0,
    bank: 0,
  }
  for (const inc of monthIncomes) {
    paymentBreakdown[inc.paymentMethod] =
      (paymentBreakdown[inc.paymentMethod] ?? 0) + inc.amountBdt
  }

  return {
    month,
    totalIncome,
    operatingExpenses,
    salaryOutflow,
    totalOutflow,
    netProfit,
    profitMarginPercent,
    todayIncome,
    todayExpenses,
    todayNet: todayIncome - todayExpenses,
    paymentBreakdown,
  }
}

export interface StaffPayrollRow {
  barber: BarberProfile
  config: StaffSalaryConfig
  monthRevenueGenerated: number
  baseSalary: number
  commissionEarned: number
  bonusPaid: number
  totalEarned: number
  salaryAndAdvancePaid: number
  totalPaidOut: number
  remainingDue: number
  advanceOverpaid: number
}

export function computeMonthlyPayroll(params: {
  month: string // YYYY-MM
  barbers: BarberProfile[]
  salaryConfigs: StaffSalaryConfig[]
  incomes: IncomeEntry[]
  salaryPayments: SalaryPayment[]
}): StaffPayrollRow[] {
  const { month, barbers, salaryConfigs, incomes, salaryPayments } = params
  const configMap = new Map(salaryConfigs.map((c) => [c.barberId, c]))

  return barbers.map((barber) => {
    const config: StaffSalaryConfig = configMap.get(barber.id) ?? {
      barberId: barber.id,
      payType: barber.slug === 'diponkar-roy' ? 'hybrid' : 'fixed_monthly',
      baseMonthlySalaryBdt: barber.slug === 'diponkar-roy' ? 10000 : 0,
      commissionPercent: barber.slug === 'diponkar-roy' ? 10 : 0,
    }

    const monthRevenueGenerated = incomes
      .filter((i) => i.entryDate.startsWith(month) && i.barberId === barber.id)
      .reduce((sum, i) => sum + i.amountBdt, 0)

    const baseSalary =
      config.payType === 'fixed_monthly' || config.payType === 'hybrid'
        ? config.baseMonthlySalaryBdt
        : 0

    const commissionEarned =
      config.payType === 'commission' || config.payType === 'hybrid'
        ? Math.round((monthRevenueGenerated * config.commissionPercent) / 100)
        : 0

    const myPayments = salaryPayments.filter(
      (p) => p.barberId === barber.id && p.salaryMonth === month
    )
    const bonusPaid = myPayments
      .filter((p) => p.paymentType === 'bonus')
      .reduce((sum, p) => sum + p.amountBdt, 0)

    const salaryAndAdvancePaid = myPayments
      .filter((p) => p.paymentType !== 'bonus')
      .reduce((sum, p) => sum + p.amountBdt, 0)

    const totalEarned = baseSalary + commissionEarned + bonusPaid
    const totalPaidOut = salaryAndAdvancePaid + bonusPaid
    const diff = totalEarned - totalPaidOut

    return {
      barber,
      config,
      monthRevenueGenerated,
      baseSalary,
      commissionEarned,
      bonusPaid,
      totalEarned,
      salaryAndAdvancePaid,
      totalPaidOut,
      remainingDue: diff > 0 ? diff : 0,
      advanceOverpaid: diff < 0 ? Math.abs(diff) : 0,
    }
  })
}

export function computeDailyCashflowTrend(params: {
  days?: number
  today?: Date
  incomes: IncomeEntry[]
  expenses: ExpenseEntry[]
  salaryPayments: SalaryPayment[]
}) {
  const { days = 7, today = new Date(), incomes, expenses, salaryPayments } = params
  return Array.from({ length: days }, (_, idx) => {
    const d = subDays(today, days - 1 - idx)
    const ds = format(d, 'yyyy-MM-dd')
    const income = incomes
      .filter((i) => i.entryDate === ds)
      .reduce((sum, i) => sum + i.amountBdt, 0)
    const expense =
      expenses
        .filter((e) => e.entryDate === ds)
        .reduce((sum, e) => sum + e.amountBdt, 0) +
      salaryPayments
        .filter((s) => s.paymentDate === ds)
        .reduce((sum, s) => sum + s.amountBdt, 0)
    return {
      day: format(d, 'EEE dd'),
      dateStr: ds,
      income,
      expense,
      profit: income - expense,
    }
  })
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '')
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
  }
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
