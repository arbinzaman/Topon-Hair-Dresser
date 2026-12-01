import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import {
  CheckCircle2,
  Coins,
  Download,
  Edit3,
  Plus,
  Trash2,
  Wallet,
  X,
} from 'lucide-react'
import type {
  BarberProfile,
  IncomeEntry,
  PaymentMethod,
  SalaryPayment,
  SalaryPaymentType,
  StaffPayType,
  StaffSalaryConfig,
} from '@/types'
import { studioRepository } from '@/services/studioRepository'
import {
  computeMonthlyPayroll,
  downloadCsv,
  PAYMENT_METHODS,
  type StaffPayrollRow,
} from '@/utils/erpEngine'
import { formatBdt } from '@/utils/format'
import { cn } from '@/utils/cn'

interface AdminSalaryTabProps {
  barbers: BarberProfile[]
  incomes: IncomeEntry[]
  salaryConfigs: StaffSalaryConfig[]
  salaryPayments: SalaryPayment[]
  onRefresh: () => void
}

const PAY_TYPE_LABELS: Record<StaffPayType, string> = {
  fixed_monthly: 'Fixed Monthly Salary',
  commission: 'Commission Only (%)',
  hybrid: 'Hybrid (Base + Commission %)',
}

const PAYMENT_TYPE_LABELS: Record<SalaryPaymentType, string> = {
  salary: 'Monthly Salary',
  advance: 'Salary Advance',
  commission_payout: 'Commission Payout',
  bonus: 'Festival / Bonus',
}

export function AdminSalaryTab({
  barbers,
  incomes,
  salaryConfigs,
  salaryPayments,
  onRefresh,
}: AdminSalaryTabProps) {
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const [selectedMonth, setSelectedMonth] = useState(todayStr.slice(0, 7))

  // Edit pay structure modal
  const [editingConfig, setEditingConfig] = useState<{
    barber: BarberProfile
    config: StaffSalaryConfig
  } | null>(null)

  // Pay salary / advance modal
  const [payTarget, setPayTarget] = useState<StaffPayrollRow | null>(null)
  const [payType, setPayType] = useState<SalaryPaymentType>('salary')
  const [payAmount, setPayAmount] = useState('')
  const [payDate, setPayDate] = useState(todayStr)
  const [payMethod, setPayMethod] = useState<PaymentMethod>('cash')
  const [payNotes, setPayNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const payrollRows = useMemo(
    () =>
      computeMonthlyPayroll({
        month: selectedMonth,
        barbers,
        salaryConfigs,
        incomes,
        salaryPayments,
      }),
    [selectedMonth, barbers, salaryConfigs, incomes, salaryPayments]
  )

  const totals = useMemo(() => {
    return {
      totalEarned: payrollRows.reduce((s, r) => s + r.totalEarned, 0),
      totalPaid: payrollRows.reduce((s, r) => s + r.totalPaidOut, 0),
      totalDue: payrollRows.reduce((s, r) => s + r.remainingDue, 0),
    }
  }, [payrollRows])

  const monthPayments = useMemo(
    () =>
      salaryPayments.filter(
        (p) => p.salaryMonth === selectedMonth || p.paymentDate.startsWith(selectedMonth)
      ),
    [salaryPayments, selectedMonth]
  )

  const openPayModal = (row: StaffPayrollRow) => {
    setPayTarget(row)
    setPayType(row.remainingDue > 0 ? 'salary' : 'advance')
    setPayAmount(row.remainingDue > 0 ? String(row.remainingDue) : '')
    setPayDate(todayStr)
    setPayMethod('cash')
    setPayNotes('')
    setError(null)
  }

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingConfig) return
    setBusy(true)
    try {
      await studioRepository.upsertSalaryConfig(editingConfig.config)
      setEditingConfig(null)
      onRefresh()
    } finally {
      setBusy(false)
    }
  }

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!payTarget) return
    setError(null)
    const numAmount = Number(payAmount)
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setError('Enter a valid amount in BDT.')
      return
    }
    setBusy(true)
    try {
      await studioRepository.addSalaryPayment({
        barberId: payTarget.barber.id,
        barberName: payTarget.barber.name,
        salaryMonth: selectedMonth,
        paymentDate: payDate,
        paymentType: payType,
        amountBdt: numAmount,
        paymentMethod: payMethod,
        notes: payNotes.trim() || null,
      })
      setPayTarget(null)
      onRefresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not record payment.')
    } finally {
      setBusy(false)
    }
  }

  const handleDeletePayment = async (p: SalaryPayment) => {
    if (!window.confirm(`Delete ${p.barberName}'s payment of ${formatBdt(p.amountBdt)}?`)) return
    await studioRepository.deleteSalaryPayment(p.id)
    onRefresh()
  }

  const handleExportCsv = () => {
    downloadCsv(
      `topon-salary-${selectedMonth}.csv`,
      ['Month', 'Payment Date', 'Staff', 'Type', 'Method', 'Amount (BDT)', 'Notes'],
      monthPayments.map((p) => [
        p.salaryMonth,
        p.paymentDate,
        p.barberName,
        PAYMENT_TYPE_LABELS[p.paymentType],
        p.paymentMethod.toUpperCase(),
        p.amountBdt,
        p.notes ?? '',
      ])
    )
  }

  return (
    <div className="space-y-6">
      {/* Header & Month Picker */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-4">
        <div>
          <h2 className="font-clash text-xl font-semibold">Staff Salary, Commission &amp; Advances</h2>
          <p className="text-xs text-[#A8A29E]">
            Manage Diponkar Roy&apos;s salary (Fixed, Commission %, or Hybrid), advances, and
            owner draws.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <label className="font-grotesk text-[11px] font-semibold uppercase text-[#93A88E]">
            Payroll Month:
          </label>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
          />
        </div>
      </div>

      {/* Payroll Totals */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <div className="flex items-center justify-between">
            <span className="font-grotesk text-[11px] font-semibold tracking-[0.14em] text-[#A8A29E] uppercase">
              Total Earned ({selectedMonth})
            </span>
            <Coins className="h-4 w-4 text-[#D4FF3F]" />
          </div>
          <p className="mt-2 font-clash text-3xl font-semibold text-[#FAF7F2]">
            {formatBdt(totals.totalEarned)}
          </p>
          <p className="mt-1 text-xs text-[#A8A29E]">Base salary + calculated commissions + bonus</p>
        </div>

        <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5">
          <div className="flex items-center justify-between">
            <span className="font-grotesk text-[11px] font-semibold tracking-[0.14em] text-[#A8A29E] uppercase">
              Total Paid Out
            </span>
            <CheckCircle2 className="h-4 w-4 text-[#93A88E]" />
          </div>
          <p className="mt-2 font-clash text-3xl font-semibold text-[#93A88E]">
            {formatBdt(totals.totalPaid)}
          </p>
          <p className="mt-1 text-xs text-[#A8A29E]">{monthPayments.length} payouts recorded</p>
        </div>

        <div className="rounded-2xl border border-[#C45D3E]/40 bg-[#1A1917] p-5">
          <div className="flex items-center justify-between">
            <span className="font-grotesk text-[11px] font-semibold tracking-[0.14em] text-[#A8A29E] uppercase">
              Pending Salary Due
            </span>
            <Wallet className="h-4 w-4 text-[#DA7859]" />
          </div>
          <p className="mt-2 font-clash text-3xl font-semibold text-[#DA7859]">
            {formatBdt(totals.totalDue)}
          </p>
          <p className="mt-1 text-xs text-[#A8A29E]">Remaining balance for {selectedMonth}</p>
        </div>
      </div>

      {/* Staff Payroll Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {payrollRows.map((row) => (
          <div
            key={row.barber.id}
            className="flex flex-col justify-between rounded-2xl border border-[#F4EFE6]/12 bg-[#1A1917] p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-3 border-b border-[#F4EFE6]/10 pb-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={row.barber.photoUrl}
                    alt={row.barber.name}
                    className="h-14 w-14 rounded-2xl object-cover object-top"
                  />
                  <div>
                    <h3 className="font-clash text-xl font-semibold text-[#FAF7F2]">
                      {row.barber.name}
                    </h3>
                    <p className="font-grotesk text-xs text-[#C45D3E]">{row.barber.role}</p>
                    <p className="mt-0.5 font-grotesk text-[11px] text-[#93A88E]">
                      {PAY_TYPE_LABELS[row.config.payType]}
                      {row.config.commissionPercent > 0
                        ? ` · ${row.config.commissionPercent}% Comm`
                        : ''}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setEditingConfig({ barber: row.barber, config: { ...row.config } })
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[#F4EFE6]/15 px-3 py-1.5 font-grotesk text-[10px] font-semibold uppercase hover:border-[#D4FF3F] hover:text-[#D4FF3F] cursor-pointer"
                >
                  <Edit3 className="h-3 w-3" />
                  Pay Setup
                </button>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                <div className="rounded-xl bg-[#141413] p-3">
                  <dt className="text-[#A8A29E]">Sales Brought In</dt>
                  <dd className="mt-1 font-grotesk text-sm font-bold text-[#FAF7F2]">
                    {formatBdt(row.monthRevenueGenerated)}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#141413] p-3">
                  <dt className="text-[#A8A29E]">Base Salary</dt>
                  <dd className="mt-1 font-grotesk text-sm font-bold text-[#FAF7F2]">
                    {formatBdt(row.baseSalary)}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#141413] p-3">
                  <dt className="text-[#A8A29E]">Commission</dt>
                  <dd className="mt-1 font-grotesk text-sm font-bold text-[#D4FF3F]">
                    {formatBdt(row.commissionEarned)}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#141413] p-3">
                  <dt className="text-[#A8A29E]">Total Earned</dt>
                  <dd className="mt-1 font-grotesk text-sm font-bold text-[#FAF7F2]">
                    {formatBdt(row.totalEarned)}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#141413] p-3">
                  <dt className="text-[#A8A29E]">Paid / Advances</dt>
                  <dd className="mt-1 font-grotesk text-sm font-bold text-[#93A88E]">
                    {formatBdt(row.totalPaidOut)}
                  </dd>
                </div>
                <div
                  className={cn(
                    'rounded-xl p-3 border',
                    row.remainingDue > 0
                      ? 'border-[#C45D3E]/40 bg-[#C45D3E]/12'
                      : 'border-[#7A8E76]/30 bg-[#7A8E76]/10'
                  )}
                >
                  <dt className="text-[#A8A29E]">
                    {row.advanceOverpaid > 0 ? 'Advance Ahead' : 'Remaining Due'}
                  </dt>
                  <dd
                    className={cn(
                      'mt-1 font-grotesk text-sm font-bold',
                      row.remainingDue > 0 ? 'text-[#DA7859]' : 'text-[#D4FF3F]'
                    )}
                  >
                    {row.advanceOverpaid > 0
                      ? formatBdt(row.advanceOverpaid)
                      : formatBdt(row.remainingDue)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-5 border-t border-[#F4EFE6]/10 pt-4">
              <button
                type="button"
                onClick={() => openPayModal(row)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C45D3E] py-2.5 font-grotesk text-xs font-bold tracking-[0.14em] text-[#FAF7F2] uppercase hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Pay Salary / Record Advance
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Payment History Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-clash text-xl font-semibold">
            Salary &amp; Advance History ({selectedMonth})
          </h3>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F4EFE6]/20 px-4 py-1.5 font-grotesk text-[11px] font-semibold uppercase hover:border-[#D4FF3F] hover:text-[#D4FF3F] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>

        {/* MOBILE SALARY PAYOUT CARDS */}
        <div className="space-y-2.5 md:hidden">
          {monthPayments.length === 0 ? (
            <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-8 text-center text-xs text-[#A8A29E]">
              No salary or advance payments recorded for {selectedMonth} yet.
            </div>
          ) : (
            monthPayments.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#FAF7F2]">{p.barberName}</p>
                  <p className="mt-0.5 text-[11px] text-[#93A88E]">
                    {PAYMENT_TYPE_LABELS[p.paymentType]} · {p.paymentDate} ·{' '}
                    {p.paymentMethod.toUpperCase()}
                  </p>
                  {p.notes && <p className="mt-0.5 truncate text-[11px] text-[#A8A29E]">{p.notes}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="font-grotesk text-base font-bold text-[#DA7859]">
                    {formatBdt(p.amountBdt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeletePayment(p)}
                    aria-label="Delete salary payment"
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
          <table className="w-full min-w-[660px] text-left text-xs">
            <thead className="border-b border-[#F4EFE6]/10 bg-[#141413] font-grotesk text-[10px] tracking-[0.16em] text-[#93A88E] uppercase">
              <tr>
                <th className="px-4 py-3">Pay Date</th>
                <th className="px-4 py-3">Staff Member</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Notes</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EFE6]/8">
              {monthPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#A8A29E]">
                    No salary or advance payments recorded for {selectedMonth} yet.
                  </td>
                </tr>
              ) : (
                monthPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#141413]/45">
                    <td className="px-4 py-3 font-grotesk text-[#A8A29E]">{p.paymentDate}</td>
                    <td className="px-4 py-3 font-semibold text-[#FAF7F2]">{p.barberName}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-[#7A8E76]/15 px-2.5 py-0.5 font-grotesk text-[10px] font-semibold text-[#93A88E]">
                        {PAYMENT_TYPE_LABELS[p.paymentType]}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-grotesk uppercase">{p.paymentMethod}</td>
                    <td className="px-4 py-3 text-[#A8A29E]">{p.notes || '—'}</td>
                    <td className="px-4 py-3 text-right font-grotesk text-sm font-bold text-[#DA7859]">
                      {formatBdt(p.amountBdt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeletePayment(p)}
                        aria-label="Delete salary payment"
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

      {/* EDIT PAY STRUCTURE MODAL */}
      {editingConfig && (
        <div
          onClick={() => setEditingConfig(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0D]/80 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSaveConfig}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[#F4EFE6]/15 bg-[#1A1917] p-6"
          >
            <div className="flex items-center justify-between border-b border-[#F4EFE6]/10 pb-3">
              <h3 className="font-clash text-xl font-semibold">
                Pay Structure — {editingConfig.barber.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingConfig(null)}
                className="cursor-pointer"
              >
                <X className="h-4 w-4 text-[#A8A29E]" />
              </button>
            </div>

            <div>
              <label className="text-xs text-[#A8A29E]">Pay Model</label>
              <select
                value={editingConfig.config.payType}
                onChange={(e) =>
                  setEditingConfig({
                    ...editingConfig,
                    config: { ...editingConfig.config, payType: e.target.value as StaffPayType },
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
              >
                <option value="fixed_monthly">Fixed Monthly Salary</option>
                <option value="commission">Commission Only (% of barber&apos;s sales)</option>
                <option value="hybrid">Hybrid (Monthly Base + Commission %)</option>
              </select>
            </div>

            {(editingConfig.config.payType === 'fixed_monthly' ||
              editingConfig.config.payType === 'hybrid') && (
              <div>
                <label className="text-xs text-[#A8A29E]">Base Monthly Salary (BDT)</label>
                <input
                  type="number"
                  min={0}
                  value={editingConfig.config.baseMonthlySalaryBdt}
                  onChange={(e) =>
                    setEditingConfig({
                      ...editingConfig,
                      config: {
                        ...editingConfig.config,
                        baseMonthlySalaryBdt: Number(e.target.value),
                      },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-sm font-bold text-[#FAF7F2]"
                />
              </div>
            )}

            {(editingConfig.config.payType === 'commission' ||
              editingConfig.config.payType === 'hybrid') && (
              <div>
                <label className="text-xs text-[#A8A29E]">Commission Rate (% of Sales)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.5"
                  value={editingConfig.config.commissionPercent}
                  onChange={(e) =>
                    setEditingConfig({
                      ...editingConfig,
                      config: {
                        ...editingConfig.config,
                        commissionPercent: Number(e.target.value),
                      },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-sm font-bold text-[#D4FF3F]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[#C45D3E] py-3 font-grotesk text-xs font-bold uppercase text-[#FAF7F2] hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
            >
              {busy ? 'Saving…' : 'Save Pay Structure'}
            </button>
          </form>
        </div>
      )}

      {/* RECORD SALARY / ADVANCE MODAL */}
      {payTarget && (
        <div
          onClick={() => setPayTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0D]/80 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleRecordPayment}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[#F4EFE6]/15 bg-[#1A1917] p-6"
          >
            <div className="flex items-center justify-between border-b border-[#F4EFE6]/10 pb-3">
              <div>
                <h3 className="font-clash text-xl font-semibold">Pay {payTarget.barber.name}</h3>
                <p className="text-xs text-[#93A88E]">
                  For {selectedMonth} · Remaining Due: {formatBdt(payTarget.remainingDue)}
                </p>
              </div>
              <button type="button" onClick={() => setPayTarget(null)} className="cursor-pointer">
                <X className="h-4 w-4 text-[#A8A29E]" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#A8A29E]">Payment Type</label>
                <select
                  value={payType}
                  onChange={(e) => setPayType(e.target.value as SalaryPaymentType)}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                >
                  <option value="salary">Monthly Salary</option>
                  <option value="advance">Salary Advance</option>
                  <option value="commission_payout">Commission Payout</option>
                  <option value="bonus">Festival / Bonus</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-[#A8A29E]">Amount (BDT) *</label>
                <input
                  type="number"
                  min={1}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="e.g. 5000"
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 font-grotesk text-sm font-bold text-[#D4FF3F]"
                />
              </div>

              <div>
                <label className="text-xs text-[#A8A29E]">Payment Method</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm.value} value={pm.value}>
                      {pm.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-[#A8A29E]">Payment Date</label>
                <input
                  type="date"
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-[#A8A29E]">Notes (Optional)</label>
              <input
                type="text"
                value={payNotes}
                onChange={(e) => setPayNotes(e.target.value)}
                placeholder="e.g. Mid-month advance / Full salary paid in cash"
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>

            {error && <p className="text-xs text-[#DA7859]">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[#C45D3E] py-3 font-grotesk text-xs font-bold uppercase text-[#FAF7F2] hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
            >
              {busy ? 'Recording…' : 'Confirm Salary Payment'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
