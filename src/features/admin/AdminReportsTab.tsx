import { useMemo, useState } from 'react'
import { format, subDays } from 'date-fns'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Download } from 'lucide-react'
import type {
  AppointmentRecord,
  BarberProfile,
  ExpenseEntry,
  IncomeEntry,
  SalaryPayment,
} from '@/types'
import {
  computeDailyCashflowTrend,
  computeErpSummary,
  downloadCsv,
  PAYMENT_METHODS,
} from '@/utils/erpEngine'
import { formatBdt } from '@/utils/format'
import { cn } from '@/utils/cn'

interface AdminReportsTabProps {
  appointments: AppointmentRecord[]
  barbers: BarberProfile[]
  incomes: IncomeEntry[]
  expenses: ExpenseEntry[]
  salaryPayments: SalaryPayment[]
}

export function AdminReportsTab({
  appointments,
  barbers,
  incomes,
  expenses,
  salaryPayments,
}: AdminReportsTabProps) {
  const today = new Date()
  const todayStr = format(today, 'yyyy-MM-dd')
  const [selectedMonth, setSelectedMonth] = useState(todayStr.slice(0, 7))

  const erp = useMemo(
    () =>
      computeErpSummary({
        month: selectedMonth,
        todayStr,
        incomes,
        expenses,
        salaryPayments,
      }),
    [selectedMonth, todayStr, incomes, expenses, salaryPayments]
  )

  const cashflowTrend = useMemo(
    () => computeDailyCashflowTrend({ days: 7, today, incomes, expenses, salaryPayments }),
    [today, incomes, expenses, salaryPayments]
  )

  const weekCutoff = format(subDays(today, 6), 'yyyy-MM-dd')
  const weeklyIncome = useMemo(
    () =>
      incomes
        .filter((i) => i.entryDate >= weekCutoff)
        .reduce((s, i) => s + i.amountBdt, 0),
    [incomes, weekCutoff]
  )

  // Barber bookings + income performance
  const barberStats = useMemo(() => {
    return barbers.map((b) => {
      const bookings = appointments.filter((a) => a.barberId === b.id && a.status !== 'cancelled')
      const completed = appointments.filter((a) => a.barberId === b.id && a.status === 'completed')
      const monthIncome = incomes
        .filter((i) => i.barberId === b.id && i.entryDate.startsWith(selectedMonth))
        .reduce((s, i) => s + i.amountBdt, 0)
      return {
        name: b.name,
        bookings: bookings.length,
        completed: completed.length,
        monthIncome,
      }
    })
  }, [appointments, barbers, incomes, selectedMonth])

  // Popular services (appointments + income ledger combined)
  const serviceStats = useMemo(() => {
    const map = new Map<string, { name: string; bookings: number; income: number }>()
    for (const a of appointments) {
      if (a.status === 'cancelled') continue
      const prev = map.get(a.serviceName) ?? { name: a.serviceName, bookings: 0, income: 0 }
      prev.bookings += 1
      map.set(a.serviceName, prev)
    }
    for (const inc of incomes.filter((i) => i.entryDate.startsWith(selectedMonth))) {
      const prev = map.get(inc.category) ?? { name: inc.category, bookings: 0, income: 0 }
      prev.income += inc.amountBdt
      map.set(inc.category, prev)
    }
    return [...map.values()].sort((a, b) => b.income - a.income || b.bookings - a.bookings)
  }, [appointments, incomes, selectedMonth])

  const exportPnlCsv = () => {
    downloadCsv(
      `topon-pnl-report-${selectedMonth}.csv`,
      ['Metric', 'Month', 'Amount (BDT)'],
      [
        ['Total Income', selectedMonth, erp.totalIncome],
        ['Operating Shop Expenses', selectedMonth, erp.operatingExpenses],
        ['Staff Salaries & Advances Paid', selectedMonth, erp.salaryOutflow],
        ['Total Outflow', selectedMonth, erp.totalOutflow],
        ['Net Profit', selectedMonth, erp.netProfit],
        ['Profit Margin (%)', selectedMonth, `${erp.profitMarginPercent}%`],
      ]
    )
  }

  return (
    <div className="space-y-6">
      {/* Header & Month Picker */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-4">
        <div>
          <h2 className="font-clash text-xl font-semibold">
            Profit &amp; Loss (P&amp;L) + Shop Analytics
          </h2>
          <p className="text-xs text-[#A8A29E]">
            Live barbershop financial health combining Income Ledger, Shop Expenses, Staff Payroll,
            and Serial Bookings.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
          />
          <button
            type="button"
            onClick={exportPnlCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F4EFE6]/20 px-4 py-2 font-grotesk text-[11px] font-semibold uppercase hover:border-[#D4FF3F] hover:text-[#D4FF3F] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export P&amp;L CSV
          </button>
        </div>
      </div>

      {/* P&L KPI Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <p className="font-grotesk text-[10px] font-semibold tracking-[0.16em] text-[#A8A29E] uppercase">
            Today Income
          </p>
          <p className="mt-2 font-clash text-2xl font-semibold text-[#D4FF3F]">
            {formatBdt(erp.todayIncome)}
          </p>
          <p className="mt-1 text-[11px] text-[#A8A29E]">7-Day: {formatBdt(weeklyIncome)}</p>
        </div>

        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <p className="font-grotesk text-[10px] font-semibold tracking-[0.16em] text-[#A8A29E] uppercase">
            Monthly Income
          </p>
          <p className="mt-2 font-clash text-2xl font-semibold text-[#FAF7F2]">
            {formatBdt(erp.totalIncome)}
          </p>
          <p className="mt-1 text-[11px] text-[#A8A29E]">{selectedMonth}</p>
        </div>

        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <p className="font-grotesk text-[10px] font-semibold tracking-[0.16em] text-[#A8A29E] uppercase">
            Shop Expenses
          </p>
          <p className="mt-2 font-clash text-2xl font-semibold text-[#DA7859]">
            {formatBdt(erp.operatingExpenses)}
          </p>
          <p className="mt-1 text-[11px] text-[#A8A29E]">Rent, bills &amp; supplies</p>
        </div>

        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <p className="font-grotesk text-[10px] font-semibold tracking-[0.16em] text-[#A8A29E] uppercase">
            Salaries Paid
          </p>
          <p className="mt-2 font-clash text-2xl font-semibold text-rose-300">
            {formatBdt(erp.salaryOutflow)}
          </p>
          <p className="mt-1 text-[11px] text-[#A8A29E]">Staff payroll &amp; advances</p>
        </div>

        <div
          className={cn(
            'rounded-2xl border p-5',
            erp.netProfit >= 0
              ? 'border-[#D4FF3F]/35 bg-[#D4FF3F]/8'
              : 'border-rose-500/40 bg-rose-500/10'
          )}
        >
          <p className="font-grotesk text-[10px] font-semibold tracking-[0.16em] text-[#A8A29E] uppercase">
            Net Profit
          </p>
          <p
            className={cn(
              'mt-2 font-clash text-2xl font-semibold',
              erp.netProfit >= 0 ? 'text-[#D4FF3F]' : 'text-rose-300'
            )}
          >
            {formatBdt(erp.netProfit)}
          </p>
          <p className="mt-1 text-[11px] text-[#FAF7F2]/80">Margin: {erp.profitMarginPercent}%</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <h3 className="font-clash text-lg font-semibold">7-Day Income vs Expenses (BDT)</h3>
          <p className="text-xs text-[#A8A29E]">Daily cash inflow compared with total outflow</p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cashflowTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2B2926" />
                <XAxis dataKey="day" stroke="#A8A29E" fontSize={11} />
                <YAxis stroke="#A8A29E" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#141413',
                    borderColor: '#32302C',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  name="Income (৳)"
                  stroke="#D4FF3F"
                  fill="#D4FF3F"
                  fillOpacity={0.2}
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  name="Expenses + Salary (৳)"
                  stroke="#C45D3E"
                  fill="#C45D3E"
                  fillOpacity={0.25}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <h3 className="font-clash text-lg font-semibold">Barber Performance ({selectedMonth})</h3>
          <p className="text-xs text-[#A8A29E]">Monthly sales income generated per barber (BDT)</p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barberStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2B2926" />
                <XAxis dataKey="name" stroke="#A8A29E" fontSize={11} />
                <YAxis stroke="#A8A29E" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#141413',
                    borderColor: '#32302C',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="monthIncome"
                  name="Sales Income (৳)"
                  fill="#C45D3E"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Payment Method Breakdown + Popular Services */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5 lg:col-span-5">
          <h3 className="font-clash text-lg font-semibold">Collection by Payment Method</h3>
          <div className="mt-4 space-y-2.5">
            {PAYMENT_METHODS.map((pm) => {
              const val = erp.paymentBreakdown[pm.value] ?? 0
              const pct = erp.totalIncome > 0 ? Math.round((val / erp.totalIncome) * 100) : 0
              return (
                <div key={pm.value} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#FAF7F2]">{pm.label}</span>
                    <span className="font-grotesk font-bold text-[#93A88E]">
                      {formatBdt(val)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#141413]">
                    <div
                      className="h-full rounded-full bg-[#7A8E76]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5 lg:col-span-7">
          <h3 className="font-clash text-lg font-semibold">
            Popular Services &amp; Revenue ({selectedMonth})
          </h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#F4EFE6]/10 font-grotesk text-[10px] tracking-[0.16em] text-[#93A88E] uppercase">
                <tr>
                  <th className="py-2.5 pr-4">Service</th>
                  <th className="py-2.5 pr-4">Serial Bookings</th>
                  <th className="py-2.5 text-right">Recorded Income</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EFE6]/8">
                {serviceStats.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-[#A8A29E]">
                      Log daily sales in the Income Ledger to see service revenue rankings here.
                    </td>
                  </tr>
                ) : (
                  serviceStats.map((row) => (
                    <tr key={row.name}>
                      <td className="py-2.5 pr-4 font-semibold text-[#FAF7F2]">{row.name}</td>
                      <td className="py-2.5 pr-4 text-[#DA7859] font-grotesk font-bold">
                        {row.bookings}
                      </td>
                      <td className="py-2.5 text-right font-grotesk font-bold text-[#D4FF3F]">
                        {formatBdt(row.income)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
