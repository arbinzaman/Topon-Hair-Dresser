import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import {
  Banknote,
  Download,
  Plus,
  Search,
  Smartphone,
  Trash2,
  TrendingUp,
  UserCheck,
} from 'lucide-react'
import type { BarberProfile, IncomeEntry, IncomeSource, PaymentMethod } from '@/types'
import { studioRepository } from '@/services/studioRepository'
import { downloadCsv, INCOME_CATEGORIES, PAYMENT_METHODS } from '@/utils/erpEngine'
import { formatBdt } from '@/utils/format'
import { cn } from '@/utils/cn'

interface AdminIncomeTabProps {
  incomes: IncomeEntry[]
  barbers: BarberProfile[]
  onRefresh: () => void
}

const QUICK_AMOUNTS = [80, 100, 150, 200, 250, 300, 500]

export function AdminIncomeTab({ incomes, barbers, onRefresh }: AdminIncomeTabProps) {
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const [selectedMonth, setSelectedMonth] = useState(todayStr.slice(0, 7))
  const [filterBarber, setFilterBarber] = useState('all')
  const [filterMethod, setFilterMethod] = useState<'all' | PaymentMethod>('all')
  const [search, setSearch] = useState('')

  // Quick Entry State
  const [entryDate, setEntryDate] = useState(todayStr)
  const [source, setSource] = useState<IncomeSource>('walk_in')
  const [category, setCategory] = useState<string>('Haircut')
  const [barberId, setBarberId] = useState<string>(barbers[0]?.id ?? '')
  const [amount, setAmount] = useState<string>('150')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [customerName, setCustomerName] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const monthIncomes = useMemo(
    () => incomes.filter((i) => i.entryDate.startsWith(selectedMonth)),
    [incomes, selectedMonth]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return monthIncomes.filter((i) => {
      if (filterBarber !== 'all' && i.barberId !== filterBarber) return false
      if (filterMethod !== 'all' && i.paymentMethod !== filterMethod) return false
      if (q) {
        const hay = `${i.category} ${i.barberName} ${i.customerName ?? ''} ${i.notes ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [monthIncomes, filterBarber, filterMethod, search])

  const stats = useMemo(() => {
    const todayTotal = incomes
      .filter((i) => i.entryDate === todayStr)
      .reduce((s, i) => s + i.amountBdt, 0)
    const monthTotal = monthIncomes.reduce((s, i) => s + i.amountBdt, 0)
    const cashTotal = monthIncomes
      .filter((i) => i.paymentMethod === 'cash')
      .reduce((s, i) => s + i.amountBdt, 0)
    const digitalTotal = monthTotal - cashTotal

    const byBarber = barbers.map((b) => ({
      barber: b,
      total: monthIncomes
        .filter((i) => i.barberId === b.id)
        .reduce((s, i) => s + i.amountBdt, 0),
      count: monthIncomes.filter((i) => i.barberId === b.id).length,
    }))

    return { todayTotal, monthTotal, cashTotal, digitalTotal, byBarber }
  }, [incomes, monthIncomes, todayStr, barbers])

  const resolvedBarberId = barbers.some((b) => b.id === barberId)
    ? barberId
    : (barbers[0]?.id ?? '')

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const numAmount = Number(amount)
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setError('Enter a valid amount in BDT.')
      return
    }

    const chosenBarber = barbers.find((b) => b.id === resolvedBarberId) ?? barbers[0]
    setSubmitting(true)
    try {
      await studioRepository.addIncomeEntry({
        entryDate,
        source,
        category,
        barberId: chosenBarber?.id ?? null,
        barberName: chosenBarber?.name ?? 'Topon Roy',
        customerName: customerName.trim() || null,
        amountBdt: numAmount,
        paymentMethod,
        notes: notes.trim() || null,
      })
      setCustomerName('')
      setNotes('')
      onRefresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record income.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (entry: IncomeEntry) => {
    if (!window.confirm(`Delete income entry (${entry.category} · ${formatBdt(entry.amountBdt)})?`)) {
      return
    }
    await studioRepository.deleteIncomeEntry(entry.id)
    onRefresh()
  }

  const handleExportCsv = () => {
    downloadCsv(
      `topon-income-${selectedMonth}.csv`,
      ['Date', 'Service/Category', 'Source', 'Barber', 'Customer', 'Payment Method', 'Amount (BDT)', 'Notes'],
      filtered.map((i) => [
        i.entryDate,
        i.category,
        i.source,
        i.barberName,
        i.customerName ?? '',
        i.paymentMethod.toUpperCase(),
        i.amountBdt,
        i.notes ?? '',
      ])
    )
  }

  return (
    <div className="space-y-6">
      {/* KPI Strip — 2 columns on mobile for zero extra scrolling */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#D4FF3F]/25 bg-[#1A1917] p-5">
          <div className="flex items-center justify-between">
            <span className="font-grotesk text-[11px] font-semibold tracking-[0.14em] text-[#A8A29E] uppercase">
              Today&apos;s Collection
            </span>
            <TrendingUp className="h-4 w-4 text-[#D4FF3F]" />
          </div>
          <p className="mt-2.5 font-clash text-3xl font-semibold text-[#D4FF3F]">
            {formatBdt(stats.todayTotal)}
          </p>
          <p className="mt-1 text-xs text-[#A8A29E]">{todayStr}</p>
        </div>

        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <div className="flex items-center justify-between">
            <span className="font-grotesk text-[11px] font-semibold tracking-[0.14em] text-[#A8A29E] uppercase">
              Month Total ({selectedMonth})
            </span>
            <Banknote className="h-4 w-4 text-[#C45D3E]" />
          </div>
          <p className="mt-2.5 font-clash text-3xl font-semibold text-[#FAF7F2]">
            {formatBdt(stats.monthTotal)}
          </p>
          <p className="mt-1 text-xs text-[#A8A29E]">{monthIncomes.length} recorded sales</p>
        </div>

        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <div className="flex items-center justify-between">
            <span className="font-grotesk text-[11px] font-semibold tracking-[0.14em] text-[#A8A29E] uppercase">
              Cash Drawer
            </span>
            <Banknote className="h-4 w-4 text-[#93A88E]" />
          </div>
          <p className="mt-2.5 font-clash text-3xl font-semibold text-[#93A88E]">
            {formatBdt(stats.cashTotal)}
          </p>
          <p className="mt-1 text-xs text-[#A8A29E]">Cash payments this month</p>
        </div>

        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <div className="flex items-center justify-between">
            <span className="font-grotesk text-[11px] font-semibold tracking-[0.14em] text-[#A8A29E] uppercase">
              bKash / Nagad / Bank
            </span>
            <Smartphone className="h-4 w-4 text-[#DA7859]" />
          </div>
          <p className="mt-2.5 font-clash text-3xl font-semibold text-[#DA7859]">
            {formatBdt(stats.digitalTotal)}
          </p>
          <p className="mt-1 text-xs text-[#A8A29E]">Digital wallet &amp; bank total</p>
        </div>
      </div>

      {/* Quick Cash Counter Entry + Barber Revenue Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAdd}
          className="space-y-4 rounded-2xl border border-[#F4EFE6]/12 bg-[#1A1917] p-5 lg:col-span-8"
        >
          <div className="flex items-center justify-between border-b border-[#F4EFE6]/10 pb-3">
            <div>
              <h2 className="font-clash text-xl font-semibold text-[#FAF7F2]">
                Quick Income / Daily Sale Entry
              </h2>
              <p className="text-xs text-[#A8A29E]">
                Record cash or bKash received for every Haircut, Shave, or walk-in client.
              </p>
            </div>
          </div>

          {/* Quick Amount Tap Chips */}
          <div>
            <span className="font-grotesk text-[10px] font-semibold tracking-[0.16em] text-[#93A88E] uppercase">
              Quick Amount (BDT)
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(String(val))}
                  className={cn(
                    'rounded-full border px-3 py-1 font-grotesk text-xs font-bold transition-colors cursor-pointer',
                    Number(amount) === val
                      ? 'border-[#D4FF3F] bg-[#D4FF3F] text-[#141413]'
                      : 'border-[#F4EFE6]/15 bg-[#141413] text-[#F4EFE6] hover:border-[#D4FF3F]'
                  )}
                >
                  ৳{val}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="text-xs text-[#A8A29E]">Amount (BDT) *</label>
              <input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 font-grotesk text-sm font-bold text-[#D4FF3F] focus:border-[#D4FF3F] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-[#A8A29E]">Service / Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
              >
                {INCOME_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-[#A8A29E]">Performed By (Barber)</label>
              <select
                value={resolvedBarberId}
                onChange={(e) => setBarberId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
              >
                {barbers.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-[#A8A29E]">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm.value} value={pm.value}>
                    {pm.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-[#A8A29E]">Source</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as IncomeSource)}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
              >
                <option value="walk_in">Walk-In Client</option>
                <option value="appointment">Online Serial Booking</option>
                <option value="product_sale">Product Sale</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-[#A8A29E]">Date</label>
              <input
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Customer name (optional)"
              className="rounded-xl border border-[#F4EFE6]/12 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2] placeholder-[#A8A29E]/50"
            />
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes (optional)"
              className="rounded-xl border border-[#F4EFE6]/12 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2] placeholder-[#A8A29E]/50"
            />
          </div>

          {error && <p className="text-xs text-[#DA7859]">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C45D3E] py-3 font-grotesk text-xs font-bold tracking-[0.14em] text-[#FAF7F2] uppercase hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {submitting ? 'Recording…' : `Record Income (${formatBdt(Number(amount) || 0)})`}
          </button>
        </form>

        {/* Barber Revenue Contribution Card */}
        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-[#F4EFE6]/10 pb-3">
            <h3 className="font-clash text-lg font-semibold">Income by Barber</h3>
            <UserCheck className="h-4 w-4 text-[#93A88E]" />
          </div>
          <p className="mt-2 text-xs text-[#A8A29E]">
            Used automatically to calculate barber commissions in the Staff Salary tab.
          </p>
          <div className="mt-4 space-y-3">
            {stats.byBarber.map(({ barber, total, count }) => {
              const pct = stats.monthTotal > 0 ? Math.round((total / stats.monthTotal) * 100) : 0
              return (
                <div
                  key={barber.id}
                  className="rounded-xl border border-[#F4EFE6]/10 bg-[#141413] p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={barber.photoUrl}
                        alt={barber.name}
                        className="h-9 w-9 rounded-full object-cover object-top"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#FAF7F2]">{barber.name}</p>
                        <p className="text-[11px] text-[#A8A29E]">{count} sales this month</p>
                      </div>
                    </div>
                    <p className="font-grotesk text-sm font-bold text-[#D4FF3F]">
                      {formatBdt(total)}
                    </p>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#262522]">
                    <div
                      className="h-full rounded-full bg-[#C45D3E]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Filters & Income Ledger Table */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
            />
            <select
              value={filterBarber}
              onChange={(e) => setFilterBarber(e.target.value)}
              className="rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
            >
              <option value="all">All Barbers</option>
              {barbers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <select
              value={filterMethod}
              onChange={(e) => setFilterMethod(e.target.value as 'all' | PaymentMethod)}
              className="rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
            >
              <option value="all">All Payment Methods</option>
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm.value} value={pm.value}>
                  {pm.label}
                </option>
              ))}
            </select>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#A8A29E]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ledger…"
                className="rounded-xl border border-[#F4EFE6]/15 bg-[#141413] py-2 pr-3 pl-8 text-xs text-[#FAF7F2]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F4EFE6]/20 px-4 py-2 font-grotesk text-[11px] font-semibold uppercase hover:border-[#D4FF3F] hover:text-[#D4FF3F] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>

        {/* MOBILE SALE CARDS */}
        <div className="space-y-2.5 md:hidden">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-8 text-center text-xs text-[#A8A29E]">
              No income entries recorded for {selectedMonth} yet.
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#FAF7F2]">{item.category}</span>
                    <span className="rounded-full border border-[#F4EFE6]/15 px-2 py-0.5 font-grotesk text-[9px] uppercase text-[#93A88E]">
                      {item.paymentMethod}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#A8A29E]">
                    {item.barberName} · {item.entryDate}
                    {item.customerName ? ` · ${item.customerName}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="font-grotesk text-base font-bold text-[#D4FF3F]">
                    +{formatBdt(item.amountBdt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    aria-label="Delete income entry"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/30 text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden overflow-x-auto rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] md:block">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-[#F4EFE6]/10 bg-[#141413] font-grotesk text-[10px] tracking-[0.16em] text-[#93A88E] uppercase">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Service / Source</th>
                <th className="px-4 py-3">Barber</th>
                <th className="px-4 py-3">Customer &amp; Notes</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EFE6]/8">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#A8A29E]">
                    No income entries recorded for {selectedMonth} yet. Use the Quick Entry form
                    above to log daily Haircut &amp; Shave earnings.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#141413]/45">
                    <td className="px-4 py-3 font-grotesk text-[#A8A29E]">{item.entryDate}</td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-[#FAF7F2]">{item.category}</span>
                      <span className="ml-2 rounded-full bg-[#F4EFE6]/10 px-2 py-0.5 font-grotesk text-[9px] uppercase text-[#93A88E]">
                        {item.source.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#FAF7F2]">{item.barberName}</td>
                    <td className="px-4 py-3 text-[#A8A29E]">
                      {item.customerName || 'Walk-In'}
                      {item.notes ? ` · ${item.notes}` : ''}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full border border-[#F4EFE6]/15 px-2.5 py-0.5 font-grotesk text-[10px] uppercase text-[#F4EFE6]">
                        {item.paymentMethod}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-grotesk text-sm font-bold text-[#D4FF3F]">
                      +{formatBdt(item.amountBdt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        aria-label="Delete income entry"
                        className="rounded-lg border border-rose-500/30 p-1.5 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
