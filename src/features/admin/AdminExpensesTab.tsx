import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import { Download, Plus, Receipt, Search, Trash2, TrendingDown } from 'lucide-react'
import type { ExpenseEntry, PaymentMethod } from '@/types'
import { studioRepository } from '@/services/studioRepository'
import { downloadCsv, EXPENSE_CATEGORIES, PAYMENT_METHODS } from '@/utils/erpEngine'
import { formatBdt } from '@/utils/format'

interface AdminExpensesTabProps {
  expenses: ExpenseEntry[]
  onRefresh: () => void
}

export function AdminExpensesTab({ expenses, onRefresh }: AdminExpensesTabProps) {
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const [selectedMonth, setSelectedMonth] = useState(todayStr.slice(0, 7))
  const [filterCategory, setFilterCategory] = useState('all')
  const [search, setSearch] = useState('')

  // Add Expense Form
  const [entryDate, setEntryDate] = useState(todayStr)
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[2]) // Blades & Disposable Supplies
  const [title, setTitle] = useState('')
  const [vendor, setVendor] = useState('')
  const [amount, setAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const monthExpenses = useMemo(
    () => expenses.filter((e) => e.entryDate.startsWith(selectedMonth)),
    [expenses, selectedMonth]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return monthExpenses.filter((e) => {
      if (filterCategory !== 'all' && e.category !== filterCategory) return false
      if (q) {
        const hay = `${e.title} ${e.category} ${e.vendor ?? ''} ${e.notes ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [monthExpenses, filterCategory, search])

  const stats = useMemo(() => {
    const todayTotal = expenses
      .filter((e) => e.entryDate === todayStr)
      .reduce((s, e) => s + e.amountBdt, 0)
    const monthTotal = monthExpenses.reduce((s, e) => s + e.amountBdt, 0)

    const catMap = new Map<string, number>()
    for (const e of monthExpenses) {
      catMap.set(e.category, (catMap.get(e.category) ?? 0) + e.amountBdt)
    }
    const categoryBreakdown = [...catMap.entries()]
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total)

    return { todayTotal, monthTotal, categoryBreakdown }
  }, [expenses, monthExpenses, todayStr])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const numAmount = Number(amount)
    if (!title.trim()) {
      setError('Enter a short description (e.g. "Gillette blades pack" or "Shop rent").')
      return
    }
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setError('Enter a valid expense amount in BDT.')
      return
    }

    setSubmitting(true)
    try {
      await studioRepository.addExpenseEntry({
        entryDate,
        category,
        title: title.trim(),
        vendor: vendor.trim() || null,
        amountBdt: numAmount,
        paymentMethod,
        notes: notes.trim() || null,
      })
      setTitle('')
      setVendor('')
      setAmount('')
      setNotes('')
      onRefresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save expense.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (entry: ExpenseEntry) => {
    if (!window.confirm(`Delete expense "${entry.title}" (${formatBdt(entry.amountBdt)})?`)) return
    await studioRepository.deleteExpenseEntry(entry.id)
    onRefresh()
  }

  const handleExportCsv = () => {
    downloadCsv(
      `topon-expenses-${selectedMonth}.csv`,
      ['Date', 'Category', 'Title', 'Vendor', 'Payment Method', 'Amount (BDT)', 'Notes'],
      filtered.map((e) => [
        e.entryDate,
        e.category,
        e.title,
        e.vendor ?? '',
        e.paymentMethod.toUpperCase(),
        e.amountBdt,
        e.notes ?? '',
      ])
    )
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <div className="flex items-center justify-between">
            <span className="font-grotesk text-[11px] font-semibold tracking-[0.14em] text-[#A8A29E] uppercase">
              Today&apos;s Expenses
            </span>
            <TrendingDown className="h-4 w-4 text-rose-300" />
          </div>
          <p className="mt-2.5 font-clash text-3xl font-semibold text-rose-300">
            {formatBdt(stats.todayTotal)}
          </p>
          <p className="mt-1 text-xs text-[#A8A29E]">{todayStr}</p>
        </div>

        <div className="rounded-2xl border border-[#C45D3E]/35 bg-[#1A1917] p-5">
          <div className="flex items-center justify-between">
            <span className="font-grotesk text-[11px] font-semibold tracking-[0.14em] text-[#A8A29E] uppercase">
              Monthly Shop Expenses
            </span>
            <Receipt className="h-4 w-4 text-[#DA7859]" />
          </div>
          <p className="mt-2.5 font-clash text-3xl font-semibold text-[#DA7859]">
            {formatBdt(stats.monthTotal)}
          </p>
          <p className="mt-1 text-xs text-[#A8A29E]">
            {monthExpenses.length} bills in {selectedMonth} (excludes salaries)
          </p>
        </div>

        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <span className="font-grotesk text-[11px] font-semibold tracking-[0.14em] text-[#A8A29E] uppercase">
            Highest Expense Category
          </span>
          <p className="mt-2.5 truncate font-clash text-2xl font-semibold text-[#FAF7F2]">
            {stats.categoryBreakdown[0]?.name ?? 'None Yet'}
          </p>
          <p className="mt-1 text-xs text-[#93A88E]">
            {stats.categoryBreakdown[0]
              ? formatBdt(stats.categoryBreakdown[0].total)
              : 'Track rent, bills & shop supplies'}
          </p>
        </div>
      </div>

      {/* Add Expense Form + Category Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAdd}
          className="space-y-4 rounded-2xl border border-[#F4EFE6]/12 bg-[#1A1917] p-5 lg:col-span-7"
        >
          <div className="border-b border-[#F4EFE6]/10 pb-3">
            <h2 className="font-clash text-xl font-semibold">Record Shop Expense</h2>
            <p className="text-xs text-[#A8A29E]">
              Log shop rent, electricity bills, blades, shaving foam, trimmers, or daily tea costs.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs text-[#A8A29E]">Expense Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-[#A8A29E]">Amount (BDT) *</label>
              <input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 850"
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 font-grotesk text-sm font-bold text-rose-300 focus:border-[#C45D3E] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs text-[#A8A29E]">Expense Title / Item *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Monthly shop rent, Gillette blades, shaving gel, electric bill"
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
              />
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
              <label className="text-xs text-[#A8A29E]">Date</label>
              <input
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
              />
            </div>

            <input
              type="text"
              value={vendor}
              onChange={(e) => setVendor(e.target.value)}
              placeholder="Supplier / Landlord (optional)"
              className="rounded-xl border border-[#F4EFE6]/12 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
            />
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes (optional)"
              className="rounded-xl border border-[#F4EFE6]/12 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
            />
          </div>

          {error && <p className="text-xs text-[#DA7859]">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C45D3E] py-3 font-grotesk text-xs font-bold tracking-[0.14em] text-[#FAF7F2] uppercase hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {submitting ? 'Saving Expense…' : 'Add Expense Entry'}
          </button>
        </form>

        {/* Category Breakdown */}
        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5 lg:col-span-5">
          <h3 className="font-clash text-lg font-semibold">Expense Breakdown ({selectedMonth})</h3>
          {stats.categoryBreakdown.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#A8A29E]">
              No expenses recorded for {selectedMonth} yet.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {stats.categoryBreakdown.map((cat) => {
                const pct =
                  stats.monthTotal > 0 ? Math.round((cat.total / stats.monthTotal) * 100) : 0
                return (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#FAF7F2]">{cat.name}</span>
                      <span className="font-grotesk font-bold text-[#DA7859]">
                        {formatBdt(cat.total)} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#141413]">
                      <div
                        className="h-full rounded-full bg-[#C45D3E]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Expense Ledger Table */}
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
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
            >
              <option value="all">All Categories</option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#A8A29E]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bills…"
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

        {/* MOBILE EXPENSE CARDS */}
        <div className="space-y-2.5 md:hidden">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-8 text-center text-xs text-[#A8A29E]">
              No expenses logged for {selectedMonth}.
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-4"
              >
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-[#C45D3E]/15 px-2 py-0.5 font-grotesk text-[9px] font-semibold text-[#DA7859]">
                    {item.category}
                  </span>
                  <p className="mt-1 truncate font-semibold text-[#FAF7F2]">{item.title}</p>
                  <p className="text-[11px] text-[#A8A29E]">
                    {item.entryDate} · {item.paymentMethod.toUpperCase()}
                    {item.vendor ? ` · ${item.vendor}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="font-grotesk text-base font-bold text-rose-300">
                    -{formatBdt(item.amountBdt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    aria-label="Delete expense"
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
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-[#F4EFE6]/10 bg-[#141413] font-grotesk text-[10px] tracking-[0.16em] text-[#93A88E] uppercase">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Title &amp; Vendor</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EFE6]/8">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[#A8A29E]">
                    No expenses logged for {selectedMonth}.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#141413]/45">
                    <td className="px-4 py-3 font-grotesk text-[#A8A29E]">{item.entryDate}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-[#C45D3E]/15 px-2.5 py-0.5 font-grotesk text-[10px] font-semibold text-[#DA7859]">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#FAF7F2]">{item.title}</p>
                      {(item.vendor || item.notes) && (
                        <p className="text-[11px] text-[#A8A29E]">
                          {[item.vendor, item.notes].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-grotesk uppercase text-[#F4EFE6]">
                      {item.paymentMethod}
                    </td>
                    <td className="px-4 py-3 text-right font-grotesk text-sm font-bold text-rose-300">
                      -{formatBdt(item.amountBdt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        aria-label="Delete expense"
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
