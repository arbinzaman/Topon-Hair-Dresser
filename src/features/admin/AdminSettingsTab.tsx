import { useState } from 'react'
import { CalendarOff, CheckCircle2, Plus, Save, Trash2 } from 'lucide-react'
import type { BusinessSettings, HolidayItem } from '@/types'
import { studioRepository } from '@/services/studioRepository'
import { DAY_NAMES, minutesToTime12, timeStringToMinutes } from '@/utils/slotEngine'
import { cn } from '@/utils/cn'

interface AdminSettingsTabProps {
  settings: BusinessSettings
  holidays: HolidayItem[]
  adminEmail: string
  onRefresh: () => void
}

export function AdminSettingsTab({
  settings,
  holidays,
  adminEmail,
  onRefresh,
}: AdminSettingsTabProps) {
  const [form, setForm] = useState<BusinessSettings>(settings)
  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState<string | null>(null)

  const [holDate, setHolDate] = useState('')
  const [holTitle, setHolTitle] = useState('')
  const [holError, setHolError] = useState<string | null>(null)

  const [newEmail, setNewEmail] = useState(adminEmail)
  const [emailMsg, setEmailMsg] = useState<string | null>(null)
  const [emailErr, setEmailErr] = useState<string | null>(null)
  const [updatingEmail, setUpdatingEmail] = useState(false)

  const [newPass, setNewPass] = useState('')
  const [passMsg, setPassMsg] = useState<string | null>(null)
  const [passErr, setPassErr] = useState<string | null>(null)
  const [updatingPass, setUpdatingPass] = useState(false)

  const handleEmailChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setEmailMsg(null)
    setEmailErr(null)
    const clean = newEmail.trim().toLowerCase()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) {
      setEmailErr('Please enter a valid email address (e.g. toponroy@gmail.com).')
      return
    }
    if (clean === adminEmail.toLowerCase()) {
      setEmailErr('Enter a different email address to update.')
      return
    }
    setUpdatingEmail(true)
    try {
      const updated = await studioRepository.changeAdminEmail(clean)
      setNewEmail(updated)
      setEmailMsg(
        `Admin login email changed instantly to ${updated}! Use this new email on your next sign-in.`
      )
      onRefresh()
    } catch (err) {
      setEmailErr(err instanceof Error ? err.message : 'Could not update admin email.')
    } finally {
      setUpdatingEmail(false)
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setPassMsg(null)
    setPassErr(null)
    if (newPass.length < 6) {
      setPassErr('New password must be at least 6 characters.')
      return
    }
    setUpdatingPass(true)
    try {
      await studioRepository.changeAdminPassword(newPass)
      setNewPass('')
      setPassMsg('Admin password updated successfully!')
    } catch (err) {
      setPassErr(err instanceof Error ? err.message : 'Could not update password.')
    } finally {
      setUpdatingPass(false)
    }
  }

  const toggleOffDay = (dayIdx: number) => {
    const exists = form.weeklyOffDays.includes(dayIdx)
    const nextOff = exists
      ? form.weeklyOffDays.filter((d) => d !== dayIdx)
      : [...form.weeklyOffDays, dayIdx]
    const offLabel =
      nextOff.length === 0
        ? 'Open 7 Days a Week'
        : `${nextOff.map((d) => DAY_NAMES[d]).join(', ')}: Closed (Weekly Off)`
    setForm({ ...form, weeklyOffDays: nextOff, weeklyOffSummary: offLabel })
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSavedMsg(null)
    try {
      const open12 = minutesToTime12(timeStringToMinutes(form.openingTime))
      const close12 = minutesToTime12(timeStringToMinutes(form.closingTime))
      const updated: BusinessSettings = {
        ...form,
        phoneDisplay: form.phone.replace(/^(\+880)(\d{4})(\d+)$/, '$1 $2-$3'),
        whatsappDisplay: form.whatsapp.replace(/^(\+880)(\d{4})(\d+)$/, '$1 $2-$3'),
        openingHoursSummary: `Open: ${open12} – ${close12}`,
      }
      await studioRepository.saveSettings(updated)
      setForm(updated)
      setSavedMsg('Business settings saved and applied across website & booking slots.')
      onRefresh()
    } finally {
      setSaving(false)
    }
  }

  const handleAddHoliday = async (e: React.FormEvent) => {
    e.preventDefault()
    setHolError(null)
    if (!holDate || !holTitle.trim()) {
      setHolError('Pick a date and enter a holiday reason (e.g. Eid Holiday).')
      return
    }
    try {
      await studioRepository.addHoliday({ holidayDate: holDate, title: holTitle.trim() })
      setHolDate('')
      setHolTitle('')
      onRefresh()
    } catch (err) {
      setHolError(err instanceof Error ? err.message : 'Could not add holiday.')
    }
  }

  const handleDeleteHoliday = async (id: string) => {
    await studioRepository.deleteHoliday(id)
    onRefresh()
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSaveSettings}
        className="space-y-6 rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4EFE6]/10 pb-4">
          <div>
            <h2 className="font-clash text-xl font-semibold">Shop Profile &amp; Schedule Settings</h2>
            <p className="text-xs text-[#A8A29E]">
              Changes update the website, contact details, and booking slot engine immediately.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#C45D3E] px-5 py-2.5 font-grotesk text-xs font-bold tracking-[0.12em] text-[#FAF7F2] uppercase hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving…' : 'Save Settings'}
          </button>
        </div>

        {savedMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-[#D4FF3F]/40 bg-[#D4FF3F]/10 px-4 py-3 text-xs text-[#D4FF3F]">
            <CheckCircle2 className="h-4 w-4" />
            {savedMsg}
          </div>
        )}

        {/* Shop Identity & Contacts */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs text-[#A8A29E]">Shop Name</label>
            <input
              type="text"
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
            />
          </div>
          <div>
            <label className="text-xs text-[#A8A29E]">Years of Experience</label>
            <input
              type="number"
              min={0}
              value={form.yearsOfExperience}
              onChange={(e) => setForm({ ...form, yearsOfExperience: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
            />
          </div>
          <div>
            <label className="text-xs text-[#A8A29E]">Shop Address Line</label>
            <input
              type="text"
              value={form.addressLine}
              onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
            />
          </div>
          <div>
            <label className="text-xs text-[#A8A29E]">City / Division</label>
            <input
              type="text"
              value={form.areaCity}
              onChange={(e) => setForm({ ...form, areaCity: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
            />
          </div>
          <div>
            <label className="text-xs text-[#A8A29E]">Phone Number</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
            />
          </div>
          <div>
            <label className="text-xs text-[#A8A29E]">WhatsApp Number</label>
            <input
              type="text"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
            />
          </div>
          <div>
            <label className="text-xs text-[#A8A29E]">Facebook Profile URL</label>
            <input
              type="url"
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
            />
          </div>
          <div>
            <label className="text-xs text-[#A8A29E]">Google Maps Address Link</label>
            <input
              type="url"
              value={form.googleMapsUrl}
              onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
            />
          </div>
        </div>

        {/* Timings & Serial Rules */}
        <div className="border-t border-[#F4EFE6]/10 pt-5">
          <h3 className="font-grotesk text-xs font-bold tracking-[0.16em] text-[#93A88E] uppercase">
            Shop Hours, Break &amp; Serial Rules
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="text-xs text-[#A8A29E]">Opening Time</label>
              <input
                type="time"
                value={form.openingTime}
                onChange={(e) => setForm({ ...form, openingTime: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>
            <div>
              <label className="text-xs text-[#A8A29E]">Closing Time</label>
              <input
                type="time"
                value={form.closingTime}
                onChange={(e) => setForm({ ...form, closingTime: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>
            <div>
              <label className="text-xs text-[#A8A29E]">Break Start (Optional)</label>
              <input
                type="time"
                value={form.breakStart ?? ''}
                onChange={(e) => setForm({ ...form, breakStart: e.target.value || null })}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>
            <div>
              <label className="text-xs text-[#A8A29E]">Break End (Optional)</label>
              <input
                type="time"
                value={form.breakEnd ?? ''}
                onChange={(e) => setForm({ ...form, breakEnd: e.target.value || null })}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>
            <div>
              <label className="text-xs text-[#A8A29E]">Buffer Time (min)</label>
              <input
                type="number"
                min={0}
                max={30}
                value={form.bufferMinutes}
                onChange={(e) => setForm({ ...form, bufferMinutes: Number(e.target.value) })}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>
            <div>
              <label className="text-xs text-[#A8A29E]">Advance Booking Days</label>
              <input
                type="number"
                min={1}
                max={60}
                value={form.bookingAdvanceDays}
                onChange={(e) => setForm({ ...form, bookingAdvanceDays: Number(e.target.value) })}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>
            <div>
              <label className="text-xs text-[#A8A29E]">Verified Google Rating</label>
              <input
                type="number"
                step="0.1"
                min={1}
                max={5}
                placeholder="Only verified score"
                value={form.verifiedGoogleRating ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    verifiedGoogleRating: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>
            <div>
              <label className="text-xs text-[#A8A29E]">Verified Review Count</label>
              <input
                type="number"
                min={0}
                placeholder="Only real count"
                value={form.verifiedGoogleReviewCount ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    verifiedGoogleReviewCount: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>
          </div>

          {/* Weekly Off Days */}
          <div className="mt-5">
            <label className="text-xs text-[#A8A29E]">
              Weekly Off Days (Highlighted = Shop Closed)
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
                const isOff = form.weeklyOffDays.includes(idx)
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleOffDay(idx)}
                    className={cn(
                      'rounded-lg border px-3 py-1.5 font-grotesk text-xs font-semibold uppercase cursor-pointer',
                      isOff
                        ? 'border-[#C45D3E] bg-[#C45D3E] text-[#FAF7F2]'
                        : 'border-[#F4EFE6]/15 bg-[#141413] text-[#A8A29E]'
                    )}
                  >
                    {DAY_NAMES[idx]} {isOff ? '(OFF)' : ''}
                  </button>
                )
              })}
            </div>
          </div>

          <label className="mt-5 flex items-center gap-2.5 text-xs text-[#FAF7F2] cursor-pointer">
            <input
              type="checkbox"
              checked={form.showPublicPrices}
              onChange={(e) => setForm({ ...form, showPublicPrices: e.target.checked })}
              className="h-4 w-4 accent-[#C45D3E]"
            />
            Display BDT prices on Homepage Service Showcase cards (Slot Booking stays charge-free)
          </label>
        </div>

        {/* Policies */}
        <div className="grid grid-cols-1 gap-4 border-t border-[#F4EFE6]/10 pt-5 sm:grid-cols-2">
          <div>
            <label className="text-xs text-[#A8A29E]">Parking Instructions</label>
            <textarea
              rows={2}
              value={form.parkingInstructions}
              onChange={(e) => setForm({ ...form, parkingInstructions: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
            />
          </div>
          <div>
            <label className="text-xs text-[#A8A29E]">Cancellation Policy</label>
            <textarea
              rows={2}
              value={form.cancellationPolicy}
              onChange={(e) => setForm({ ...form, cancellationPolicy: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
            />
          </div>
        </div>
      </form>

      {/* Studio Holiday Manager */}
      <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-6">
        <div className="flex items-center gap-2">
          <CalendarOff className="h-5 w-5 text-[#C45D3E]" />
          <div>
            <h3 className="font-clash text-xl font-semibold">Holiday &amp; Special Off-Days</h3>
            <p className="text-xs text-[#A8A29E]">
              Block specific dates (Eid, Puja, personal leave) so customers cannot book on closed
              dates.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddHoliday} className="mt-4 flex flex-wrap gap-3">
          <input
            type="date"
            value={holDate}
            onChange={(e) => setHolDate(e.target.value)}
            className="rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
          />
          <input
            type="text"
            value={holTitle}
            onChange={(e) => setHolTitle(e.target.value)}
            placeholder="Holiday title (e.g. Eid-ul-Fitr)"
            className="min-w-[200px] flex-1 rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#D4FF3F] px-4 py-2 font-grotesk text-xs font-bold text-[#141413] uppercase cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Closed Date
          </button>
        </form>

        {holError && <p className="mt-2 text-xs text-[#DA7859]">{holError}</p>}

        {holidays.length === 0 ? (
          <p className="mt-4 text-xs text-[#A8A29E]">
            No extra holidays configured (Sunday is already closed automatically every week).
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#F4EFE6]/8 rounded-xl border border-[#F4EFE6]/10 bg-[#141413]">
            {holidays.map((h) => (
              <div key={h.id} className="flex items-center justify-between px-4 py-3 text-xs">
                <div>
                  <span className="font-grotesk font-bold text-[#D4FF3F]">{h.holidayDate}</span>
                  <span className="ml-3 text-[#FAF7F2]">{h.title}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteHoliday(h.id)}
                  className="text-rose-300 hover:text-rose-200 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Admin Account Security: Change Email & Password */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <form
          onSubmit={handleEmailChange}
          className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-6"
        >
          <h3 className="font-clash text-xl font-semibold">
            Change Admin Email / অ্যাডমিন ইমেইল পরিবর্তন
          </h3>
          <p className="mt-1 text-xs text-[#A8A29E]">
            Current login email:{' '}
            <strong className="text-[#D4FF3F]">{adminEmail}</strong>. Transfer the admin login to
            Topon Roy&apos;s own email anytime — updates immediately.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="e.g. toponroy@gmail.com"
              className="min-w-[220px] flex-1 rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
            />
            <button
              type="submit"
              disabled={updatingEmail}
              className="rounded-full bg-[#D4FF3F] px-5 py-2.5 font-grotesk text-xs font-bold uppercase text-[#141413] hover:bg-[#C45D3E] hover:text-[#FAF7F2] cursor-pointer"
            >
              {updatingEmail ? 'Updating…' : 'Update Email'}
            </button>
          </div>
          {emailMsg && <p className="mt-2.5 text-xs text-[#D4FF3F]">{emailMsg}</p>}
          {emailErr && <p className="mt-2.5 text-xs text-[#DA7859]">{emailErr}</p>}
        </form>

        <form
          onSubmit={handlePasswordChange}
          className="rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-6"
        >
          <h3 className="font-clash text-xl font-semibold">
            Change Admin Password / পাসওয়ার্ড পরিবর্তন
          </h3>
          <p className="mt-1 text-xs text-[#A8A29E]">
            Update your Supabase Admin login password securely anytime.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="Enter new password (min 6 chars)"
              className="min-w-[220px] flex-1 rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2.5 text-xs text-[#FAF7F2]"
            />
            <button
              type="submit"
              disabled={updatingPass}
              className="rounded-full bg-[#C45D3E] px-5 py-2.5 font-grotesk text-xs font-bold uppercase text-[#FAF7F2] hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
            >
              {updatingPass ? 'Updating…' : 'Update Password'}
            </button>
          </div>
          {passMsg && <p className="mt-2.5 text-xs text-[#D4FF3F]">{passMsg}</p>}
          {passErr && <p className="mt-2.5 text-xs text-[#DA7859]">{passErr}</p>}
        </form>
      </div>
    </div>
  )
}
