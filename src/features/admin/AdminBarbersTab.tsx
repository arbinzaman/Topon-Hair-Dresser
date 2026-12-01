import { useState } from 'react'
import { Edit3, Plus, Power, Trash2, Upload, X } from 'lucide-react'
import type { BarberProfile } from '@/types'
import { studioRepository } from '@/services/studioRepository'
import { DAY_NAMES, formatDayNamesFromIndices } from '@/utils/slotEngine'
import { cn } from '@/utils/cn'

interface AdminBarbersTabProps {
  barbers: BarberProfile[]
  onRefresh: () => void
}

const EMPTY_BARBER: BarberProfile = {
  id: '',
  name: '',
  slug: '',
  role: 'Barber',
  speciality: "Men's Haircut & Shave",
  experienceYears: 2,
  bio: '',
  photoUrl: '/images/barber-diponkar.jpg',
  workingDays: ['Sat', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  workingDayIndices: [1, 2, 3, 4, 5, 6],
  startTime: '08:00',
  endTime: '22:00',
  breakStart: null,
  breakEnd: null,
  isActive: true,
  signatureStyle: "Men's Haircut & Shave",
}

export function AdminBarbersTab({ barbers, onRefresh }: AdminBarbersTabProps) {
  const [editing, setEditing] = useState<BarberProfile | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const openNew = () => {
    setEditing({ ...EMPTY_BARBER, id: `barber-${Date.now()}` })
    setError(null)
  }

  const handlePhotoUpload = async (file: File) => {
    if (!editing) return
    setUploading(true)
    try {
      const url = await studioRepository.uploadStudioImage(file, 'barbers')
      setEditing({ ...editing, photoUrl: url })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const toggleDay = (dayIdx: number) => {
    if (!editing) return
    const exists = editing.workingDayIndices.includes(dayIdx)
    const nextIndices = exists
      ? editing.workingDayIndices.filter((d) => d !== dayIdx)
      : [...editing.workingDayIndices, dayIdx].sort((a, b) => a - b)
    setEditing({
      ...editing,
      workingDayIndices: nextIndices,
      workingDays: formatDayNamesFromIndices(nextIndices),
    })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing || !editing.name.trim()) {
      setError('Barber name is required.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const slug =
        editing.slug ||
        editing.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
      await studioRepository.upsertBarber({ ...editing, slug })
      setEditing(null)
      onRefresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save barber.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (barber: BarberProfile) => {
    await studioRepository.upsertBarber({ ...barber, isActive: !barber.isActive })
    onRefresh()
  }

  const handleDelete = async (barber: BarberProfile) => {
    if (!window.confirm(`Delete barber "${barber.name}"?`)) return
    await studioRepository.deleteBarber(barber.id)
    onRefresh()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-4">
        <div>
          <h2 className="font-clash text-xl font-semibold">Barber Team Management</h2>
          <p className="text-xs text-[#A8A29E]">
            Configure barber working hours, Sunday off day, photos, and availability.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#C45D3E] px-4 py-2 font-grotesk text-xs font-bold tracking-[0.12em] text-[#FAF7F2] uppercase hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Barber
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {barbers.map((barber) => (
          <div
            key={barber.id}
            className="flex flex-col justify-between rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-5"
          >
            <div className="flex gap-4">
              <img
                src={barber.photoUrl}
                alt={barber.name}
                className="h-24 w-20 shrink-0 rounded-xl object-cover object-top"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate font-clash text-xl font-semibold">{barber.name}</h3>
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 font-grotesk text-[10px] font-bold uppercase',
                      barber.isActive
                        ? 'bg-[#D4FF3F]/15 text-[#D4FF3F]'
                        : 'bg-rose-500/15 text-rose-300'
                    )}
                  >
                    {barber.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="font-grotesk text-xs text-[#C45D3E]">{barber.role}</p>
                <p className="mt-1 text-xs text-[#A8A29E]">{barber.speciality}</p>
                <p className="mt-2 font-grotesk text-[11px] text-[#93A88E]">
                  Hours: {barber.startTime} – {barber.endTime} · {barber.experienceYears} yrs exp
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {[6, 1, 2, 3, 4, 5, 0].map((idx) => (
                    <span
                      key={idx}
                      className={cn(
                        'rounded px-1.5 py-0.5 font-grotesk text-[10px] uppercase',
                        barber.workingDayIndices.includes(idx)
                          ? 'bg-[#262522] text-[#FAF7F2]'
                          : 'bg-rose-500/10 text-rose-300/70 line-through'
                      )}
                    >
                      {DAY_NAMES[idx]}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2 border-t border-[#F4EFE6]/10 pt-4">
              <button
                type="button"
                onClick={() => handleToggleActive(barber)}
                className="inline-flex items-center gap-1 rounded-full border border-[#F4EFE6]/15 px-3 py-1.5 font-grotesk text-[11px] font-semibold uppercase hover:border-[#D4FF3F] cursor-pointer"
              >
                <Power className="h-3.5 w-3.5" />
                {barber.isActive ? 'Deactivate' : 'Activate'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(barber)}
                className="inline-flex items-center gap-1 rounded-full border border-[#F4EFE6]/15 px-3 py-1.5 font-grotesk text-[11px] font-semibold uppercase hover:border-[#C45D3E] cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(barber)}
                className="inline-flex items-center gap-1 rounded-full border border-rose-500/35 px-3 py-1.5 font-grotesk text-[11px] font-semibold text-rose-300 uppercase hover:bg-rose-500/20 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Barber Modal */}
      {editing && (
        <div
          onClick={() => setEditing(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0D]/80 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-[#F4EFE6]/15 bg-[#1A1917] p-6"
          >
            <div className="flex items-center justify-between border-b border-[#F4EFE6]/10 pb-3">
              <h3 className="font-clash text-xl font-semibold">
                {barbers.some((b) => b.id === editing.id) ? 'Edit Barber' : 'Add Barber'}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="h-4 w-4 text-[#A8A29E]" />
              </button>
            </div>

            {/* Photo Upload OR URL */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-4">
                <img
                  src={editing.photoUrl}
                  alt="Preview"
                  className="h-16 w-16 rounded-xl object-cover object-top"
                />
                <label className="inline-flex items-center gap-2 rounded-full border border-[#F4EFE6]/20 bg-[#141413] px-4 py-2 font-grotesk text-xs font-semibold uppercase hover:border-[#D4FF3F] cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-[#D4FF3F]" />
                  {uploading ? 'Uploading…' : 'Upload Barber Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) handlePhotoUpload(f)
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                value={editing.photoUrl}
                onChange={(e) => setEditing({ ...editing, photoUrl: e.target.value })}
                placeholder="Or paste barber photo URL..."
                className="w-full rounded-xl border border-[#F4EFE6]/12 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#A8A29E]">Full Name *</label>
                <input
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                />
              </div>
              <div>
                <label className="text-xs text-[#A8A29E]">Role</label>
                <input
                  type="text"
                  value={editing.role}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="text-xs text-[#A8A29E]">Speciality</label>
                <input
                  type="text"
                  value={editing.speciality}
                  onChange={(e) => setEditing({ ...editing, speciality: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                />
              </div>
              <div>
                <label className="text-xs text-[#A8A29E]">Experience (Yrs)</label>
                <input
                  type="number"
                  min={0}
                  value={editing.experienceYears}
                  onChange={(e) =>
                    setEditing({ ...editing, experienceYears: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-[#A8A29E]">Short Bio</label>
              <textarea
                rows={2}
                value={editing.bio}
                onChange={(e) => setEditing({ ...editing, bio: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#A8A29E]">Start Time</label>
                <input
                  type="time"
                  value={editing.startTime}
                  onChange={(e) => setEditing({ ...editing, startTime: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                />
              </div>
              <div>
                <label className="text-xs text-[#A8A29E]">End Time</label>
                <input
                  type="time"
                  value={editing.endTime}
                  onChange={(e) => setEditing({ ...editing, endTime: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-[#A8A29E]">Working Days (click to toggle off day)</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {[6, 0, 1, 2, 3, 4, 5].map((dayIdx) => {
                  const active = editing.workingDayIndices.includes(dayIdx)
                  return (
                    <button
                      key={dayIdx}
                      type="button"
                      onClick={() => toggleDay(dayIdx)}
                      className={cn(
                        'rounded-lg border px-3 py-1.5 font-grotesk text-xs font-semibold uppercase cursor-pointer',
                        active
                          ? 'border-[#D4FF3F] bg-[#D4FF3F] text-[#141413]'
                          : 'border-[#F4EFE6]/15 bg-[#141413] text-[#A8A29E]'
                      )}
                    >
                      {DAY_NAMES[dayIdx]}
                    </button>
                  )
                })}
              </div>
            </div>

            {error && <p className="text-xs text-[#DA7859]">{error}</p>}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-[#C45D3E] py-3 font-grotesk text-xs font-bold uppercase text-[#FAF7F2] hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
            >
              {saving ? 'Saving…' : 'Save Barber Profile'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
