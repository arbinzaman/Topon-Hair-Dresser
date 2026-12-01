import { useState } from 'react'
import { Edit3, Plus, Power, Trash2, Upload, X } from 'lucide-react'
import type { ServiceCategory, ServiceItem } from '@/types'
import { studioRepository } from '@/services/studioRepository'
import { formatBdt, formatDuration } from '@/utils/format'
import { cn } from '@/utils/cn'

interface AdminServicesTabProps {
  services: ServiceItem[]
  onRefresh: () => void
}

const CATEGORIES: ServiceCategory[] = ['haircut', 'shave', 'combo', 'fade', 'beard', 'treatment']

const EMPTY_SERVICE: ServiceItem = {
  id: '',
  name: '',
  slug: '',
  category: 'haircut',
  description: '',
  durationMinutes: 30,
  priceBdt: 0,
  imageUrl: '/images/hero-main.jpg',
  isActive: true,
  isBookingOption: true,
  tag: "Men's Service",
}

export function AdminServicesTab({ services, onRefresh }: AdminServicesTabProps) {
  const [editing, setEditing] = useState<ServiceItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const openNew = () => {
    setEditing({ ...EMPTY_SERVICE, id: `srv-${Date.now()}` })
    setError(null)
  }

  const handleImageUpload = async (file: File) => {
    if (!editing) return
    setUploading(true)
    try {
      const url = await studioRepository.uploadStudioImage(file, 'services')
      setEditing({ ...editing, imageUrl: url })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing || !editing.name.trim()) {
      setError('Service name is required.')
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
      await studioRepository.upsertService({ ...editing, slug })
      setEditing(null)
      onRefresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save service.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (service: ServiceItem) => {
    await studioRepository.upsertService({ ...service, isActive: !service.isActive })
    onRefresh()
  }

  const handleDelete = async (service: ServiceItem) => {
    if (!window.confirm(`Delete service "${service.name}"?`)) return
    await studioRepository.deleteService(service.id)
    onRefresh()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-4">
        <div>
          <h2 className="font-clash text-xl font-semibold">Men&apos;s Service Management</h2>
          <p className="text-xs text-[#A8A29E]">
            Control which services appear in QR Slot Booking (Haircut, Shave, Combo), durations, and
            optional BDT prices.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#C45D3E] px-4 py-2 font-grotesk text-xs font-bold tracking-[0.12em] text-[#FAF7F2] uppercase hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Service
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {services.map((service) => (
          <div
            key={service.id}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917]"
          >
            <div className="flex gap-3.5 p-4">
              <img
                src={service.imageUrl}
                alt={service.name}
                className="h-20 w-20 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="truncate font-clash text-lg font-semibold">{service.name}</h3>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2 py-0.5 font-grotesk text-[9px] font-bold uppercase',
                      service.isActive
                        ? 'bg-[#D4FF3F]/15 text-[#D4FF3F]'
                        : 'bg-rose-500/15 text-rose-300'
                    )}
                  >
                    {service.isActive ? 'Enabled' : 'Disabled'}
                  </span>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-2 font-grotesk text-[11px] text-[#93A88E]">
                  <span>{formatDuration(service.durationMinutes)}</span>
                  <span>·</span>
                  <span>{service.priceBdt > 0 ? formatBdt(service.priceBdt) : 'In-Shop Price'}</span>
                </div>

                {service.isBookingOption && (
                  <span className="mt-1.5 inline-block rounded-full border border-[#C45D3E]/40 bg-[#C45D3E]/15 px-2 py-0.5 font-grotesk text-[9px] font-semibold text-[#DA7859] uppercase">
                    Shown in QR Slot Booking
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#F4EFE6]/10 bg-[#141413]/50 px-4 py-3">
              <button
                type="button"
                onClick={() => handleToggleActive(service)}
                className="inline-flex items-center gap-1 rounded-full border border-[#F4EFE6]/15 px-3 py-1 font-grotesk text-[10px] font-semibold uppercase hover:border-[#D4FF3F] cursor-pointer"
              >
                <Power className="h-3 w-3" />
                {service.isActive ? 'Disable' : 'Enable'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(service)}
                className="inline-flex items-center gap-1 rounded-full border border-[#F4EFE6]/15 px-3 py-1 font-grotesk text-[10px] font-semibold uppercase hover:border-[#C45D3E] cursor-pointer"
              >
                <Edit3 className="h-3 w-3" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(service)}
                className="inline-flex items-center gap-1 rounded-full border border-rose-500/35 px-2.5 py-1 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Service Modal */}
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
                {services.some((s) => s.id === editing.id) ? 'Edit Service' : 'Add Men’s Service'}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="h-4 w-4 text-[#A8A29E]" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-4">
                <img
                  src={editing.imageUrl}
                  alt="Preview"
                  className="h-16 w-16 rounded-xl object-cover"
                />
                <label className="inline-flex items-center gap-2 rounded-full border border-[#F4EFE6]/20 bg-[#141413] px-4 py-2 font-grotesk text-xs font-semibold uppercase hover:border-[#D4FF3F] cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-[#D4FF3F]" />
                  {uploading ? 'Uploading…' : 'Upload Service Image'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) handleImageUpload(f)
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                value={editing.imageUrl}
                onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                placeholder="Or paste service image URL..."
                className="w-full rounded-xl border border-[#F4EFE6]/12 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#A8A29E]">Service Name *</label>
                <input
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                />
              </div>
              <div>
                <label className="text-xs text-[#A8A29E]">Category</label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value as ServiceCategory })
                  }
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#A8A29E]">Duration (Minutes)</label>
                <input
                  type="number"
                  min={10}
                  max={180}
                  value={editing.durationMinutes}
                  onChange={(e) =>
                    setEditing({ ...editing, durationMinutes: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                />
              </div>
              <div>
                <label className="text-xs text-[#A8A29E]">
                  Price in BDT (0 = hidden / ask in shop)
                </label>
                <input
                  type="number"
                  min={0}
                  value={editing.priceBdt}
                  onChange={(e) => setEditing({ ...editing, priceBdt: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-[#A8A29E]">Description</label>
              <textarea
                rows={2}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs text-[#FAF7F2] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isBookingOption}
                onChange={(e) => setEditing({ ...editing, isBookingOption: e.target.checked })}
                className="h-4 w-4 accent-[#C45D3E]"
              />
              Show as selectable option on the QR Slot Booking page (`/book`)
            </label>

            {error && <p className="text-xs text-[#DA7859]">{error}</p>}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-[#C45D3E] py-3 font-grotesk text-xs font-bold uppercase text-[#FAF7F2] hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
            >
              {saving ? 'Saving…' : 'Save Service'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
