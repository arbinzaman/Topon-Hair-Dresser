import { useState } from 'react'
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import type { BusinessSettings, CustomerReview, GalleryItem } from '@/types'
import { studioRepository } from '@/services/studioRepository'
import { cn } from '@/utils/cn'

interface AdminMediaReviewsTabProps {
  settings: BusinessSettings
  galleryItems: GalleryItem[]
  reviews: CustomerReview[]
  onRefresh: () => void
  onJumpTab: (tab: 'barbers' | 'services') => void
}

const EMPTY_GALLERY: GalleryItem = {
  id: '',
  title: '',
  category: 'haircut',
  imageUrl: '/images/hero-main.jpg',
  barberName: 'Topon Roy',
  caption: '',
  isBeforeAfter: false,
  beforeNote: '',
  afterNote: '',
  aspect: 'tall',
}

export function AdminMediaReviewsTab({
  settings,
  galleryItems,
  reviews,
  onRefresh,
  onJumpTab,
}: AdminMediaReviewsTabProps) {
  const [heroMain, setHeroMain] = useState(settings.heroMainUrl)
  const [heroCraft, setHeroCraft] = useState(settings.heroCraftUrl)
  const [studioInterior, setStudioInterior] = useState(settings.studioInteriorUrl)
  const [savingHero, setSavingHero] = useState(false)
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null)
  const [heroSaved, setHeroSaved] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [editingGallery, setEditingGallery] = useState<GalleryItem | null>(null)
  const [savingGallery, setSavingGallery] = useState(false)

  const uploadToTarget = async (file: File, slot: 'heroMain' | 'heroCraft' | 'studioInterior' | 'gallery') => {
    setError(null)
    setUploadingSlot(slot)
    try {
      const url = await studioRepository.uploadStudioImage(file, 'services')
      if (slot === 'heroMain') setHeroMain(url)
      if (slot === 'heroCraft') setHeroCraft(url)
      if (slot === 'studioInterior') setStudioInterior(url)
      if (slot === 'gallery' && editingGallery) {
        setEditingGallery({ ...editingGallery, imageUrl: url })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.')
    } finally {
      setUploadingSlot(null)
    }
  }

  const handleSaveMainPhotos = async () => {
    setSavingHero(true)
    setHeroSaved(null)
    setError(null)
    try {
      await studioRepository.saveSettings({
        ...settings,
        heroMainUrl: heroMain.trim() || '/images/hero-main.jpg',
        heroCraftUrl: heroCraft.trim() || '/images/hero-craft.jpg',
        studioInteriorUrl: studioInterior.trim() || '/images/studio-interior.jpg',
      })
      setHeroSaved('Hero & Studio photos updated live on the website!')
      onRefresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update photos.')
    } finally {
      setSavingHero(false)
    }
  }

  const handleSaveGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingGallery || !editingGallery.title.trim() || !editingGallery.imageUrl.trim()) {
      setError('Title and Image URL/Upload are required.')
      return
    }
    setSavingGallery(true)
    setError(null)
    try {
      await studioRepository.upsertGalleryItem(editingGallery)
      setEditingGallery(null)
      onRefresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save gallery photo.')
    } finally {
      setSavingGallery(false)
    }
  }

  const handleDeleteGallery = async (item: GalleryItem) => {
    if (!window.confirm(`Delete gallery photo "${item.title}"?`)) return
    await studioRepository.deleteGalleryItem(item.id)
    onRefresh()
  }

  const handleToggleReview = async (rev: CustomerReview) => {
    await studioRepository.updateReviewApproval(rev.id, !rev.isApproved)
    onRefresh()
  }

  const handleDeleteReview = async (rev: CustomerReview) => {
    if (!window.confirm(`Delete review by "${rev.clientName}"?`)) return
    await studioRepository.deleteCustomerReview(rev.id)
    onRefresh()
  }

  return (
    <div className="space-y-8">
      {/* SECTION A: MAIN WEBSITE HERO & STUDIO PHOTOS */}
      <section className="rounded-2xl border border-[#F4EFE6]/12 bg-[#1A1917] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4EFE6]/10 pb-4">
          <div>
            <h2 className="font-clash text-xl font-semibold">
              Website Main Photos (Hero &amp; Studio)
            </h2>
            <p className="text-xs text-[#A8A29E]">
              Upload photos directly from your phone/PC or paste any image link to replace website
              photos immediately.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onJumpTab('barbers')}
              className="rounded-full border border-[#F4EFE6]/15 px-3.5 py-2 font-grotesk text-[11px] font-semibold uppercase hover:border-[#D4FF3F] cursor-pointer"
            >
              Change Barber Photos →
            </button>
            <button
              type="button"
              onClick={() => onJumpTab('services')}
              className="rounded-full border border-[#F4EFE6]/15 px-3.5 py-2 font-grotesk text-[11px] font-semibold uppercase hover:border-[#D4FF3F] cursor-pointer"
            >
              Change Service Photos →
            </button>
            <button
              type="button"
              disabled={savingHero}
              onClick={handleSaveMainPhotos}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C45D3E] px-4 py-2 font-grotesk text-xs font-bold uppercase text-[#FAF7F2] hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {savingHero ? 'Saving…' : 'Save Main Photos'}
            </button>
          </div>
        </div>

        {heroSaved && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#D4FF3F]/40 bg-[#D4FF3F]/10 px-4 py-2.5 text-xs text-[#D4FF3F]">
            <CheckCircle2 className="h-4 w-4" />
            {heroSaved}
          </div>
        )}
        {error && <p className="mt-3 text-xs text-[#DA7859]">{error}</p>}

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              key: 'heroMain' as const,
              label: '1. Hero Main Portrait',
              value: heroMain,
              onChange: setHeroMain,
            },
            {
              key: 'heroCraft' as const,
              label: '2. Hero Small Craft Card',
              value: heroCraft,
              onChange: setHeroCraft,
            },
            {
              key: 'studioInterior' as const,
              label: '3. About Shop Interior Photo',
              value: studioInterior,
              onChange: setStudioInterior,
            },
          ].map((slot) => (
            <div
              key={slot.key}
              className="space-y-3 rounded-2xl border border-[#F4EFE6]/10 bg-[#141413] p-4"
            >
              <p className="font-grotesk text-xs font-bold text-[#93A88E] uppercase">
                {slot.label}
              </p>
              <img
                src={slot.value}
                alt={slot.label}
                className="aspect-[4/3] w-full rounded-xl object-cover"
              />
              <label className="flex w-full items-center justify-center gap-2 rounded-full border border-[#F4EFE6]/20 bg-[#1A1917] py-2 font-grotesk text-[11px] font-semibold uppercase hover:border-[#D4FF3F] cursor-pointer">
                <Upload className="h-3.5 w-3.5 text-[#D4FF3F]" />
                {uploadingSlot === slot.key ? 'Uploading…' : 'Upload New Photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) uploadToTarget(f, slot.key)
                  }}
                />
              </label>
              <input
                type="text"
                value={slot.value}
                onChange={(e) => slot.onChange(e.target.value)}
                placeholder="Or paste image URL..."
                className="w-full rounded-xl border border-[#F4EFE6]/12 bg-[#1A1917] px-3 py-2 text-[11px] text-[#FAF7F2]"
              />
            </div>
          ))}
        </div>
      </section>

      {/* SECTION B: GALLERY / LOOKBOOK PHOTOS */}
      <section className="rounded-2xl border border-[#F4EFE6]/12 bg-[#1A1917] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4EFE6]/10 pb-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-[#C45D3E]" />
            <div>
              <h2 className="font-clash text-xl font-semibold">Lookbook &amp; Gallery Photos</h2>
              <p className="text-xs text-[#A8A29E]">
                Add real haircut/shave transformation photos or replace existing gallery images.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditingGallery({ ...EMPTY_GALLERY, id: `gal-${Date.now()}` })}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#D4FF3F] px-4 py-2 font-grotesk text-xs font-bold text-[#141413] uppercase cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Gallery Photo
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {galleryItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#F4EFE6]/10 bg-[#141413]"
            >
              <div>
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="p-4">
                  <span className="rounded-full bg-[#C45D3E]/20 px-2.5 py-0.5 font-grotesk text-[10px] font-semibold text-[#DA7859] uppercase">
                    {item.category}
                  </span>
                  <h3 className="mt-2 font-clash text-base font-semibold text-[#FAF7F2]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#A8A29E]">By {item.barberName}</p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-[#F4EFE6]/10 px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => setEditingGallery(item)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#F4EFE6]/15 px-3 py-1 font-grotesk text-[10px] font-semibold uppercase hover:border-[#D4FF3F] cursor-pointer"
                >
                  <Edit3 className="h-3 w-3" />
                  Change Photo / Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteGallery(item)}
                  className="rounded-full border border-rose-500/35 p-1.5 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION C: CUSTOMER REVIEWS MODERATION */}
      <section className="rounded-2xl border border-[#F4EFE6]/12 bg-[#1A1917] p-6">
        <div className="border-b border-[#F4EFE6]/10 pb-4">
          <h2 className="font-clash text-xl font-semibold">Customer Reviews Moderation</h2>
          <p className="text-xs text-[#A8A29E]">
            Approve, hide, or delete reviews submitted by customers on the website.
          </p>
        </div>

        {reviews.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#A8A29E]">
            No real customer reviews submitted yet. Customers can submit reviews directly from the
            homepage Reviews section.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#F4EFE6]/8">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#FAF7F2]">{rev.clientName}</span>
                    <span className="inline-flex items-center gap-0.5 text-xs text-[#D4FF3F]">
                      <Star className="h-3.5 w-3.5 fill-[#D4FF3F]" /> {rev.rating}/5
                    </span>
                    <span className="text-xs text-[#93A88E]">
                      {rev.serviceTaken} · {rev.barberName}
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 font-grotesk text-[9px] font-bold uppercase',
                        rev.isApproved
                          ? 'bg-[#D4FF3F]/15 text-[#D4FF3F]'
                          : 'bg-zinc-500/20 text-zinc-300'
                      )}
                    >
                      {rev.isApproved ? 'Published' : 'Hidden'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#A8A29E]">&ldquo;{rev.quote}&rdquo;</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleReview(rev)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#F4EFE6]/15 px-3 py-1 font-grotesk text-[10px] font-semibold uppercase hover:border-[#D4FF3F] cursor-pointer"
                  >
                    {rev.isApproved ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    {rev.isApproved ? 'Hide' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteReview(rev)}
                    className="rounded-full border border-rose-500/35 p-1.5 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ADD / EDIT GALLERY PHOTO MODAL */}
      {editingGallery && (
        <div
          onClick={() => setEditingGallery(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0D]/80 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSaveGalleryItem}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-[#F4EFE6]/15 bg-[#1A1917] p-6"
          >
            <div className="flex items-center justify-between border-b border-[#F4EFE6]/10 pb-3">
              <h3 className="font-clash text-xl font-semibold">Edit / Upload Gallery Photo</h3>
              <button
                type="button"
                onClick={() => setEditingGallery(null)}
                className="cursor-pointer"
              >
                <X className="h-4 w-4 text-[#A8A29E]" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <img
                src={editingGallery.imageUrl}
                alt="Preview"
                className="h-20 w-24 rounded-xl object-cover"
              />
              <label className="inline-flex items-center gap-2 rounded-full border border-[#F4EFE6]/20 bg-[#141413] px-4 py-2 font-grotesk text-xs font-semibold uppercase hover:border-[#D4FF3F] cursor-pointer">
                <Upload className="h-3.5 w-3.5 text-[#D4FF3F]" />
                {uploadingSlot === 'gallery' ? 'Uploading…' : 'Upload Photo File'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) uploadToTarget(f, 'gallery')
                  }}
                />
              </label>
            </div>

            <div>
              <label className="text-xs text-[#A8A29E]">Or Paste Image Link (URL)</label>
              <input
                type="text"
                value={editingGallery.imageUrl}
                onChange={(e) =>
                  setEditingGallery({ ...editingGallery, imageUrl: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#A8A29E]">Photo Title *</label>
                <input
                  type="text"
                  value={editingGallery.title}
                  onChange={(e) => setEditingGallery({ ...editingGallery, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                />
              </div>
              <div>
                <label className="text-xs text-[#A8A29E]">Category</label>
                <select
                  value={editingGallery.category}
                  onChange={(e) =>
                    setEditingGallery({
                      ...editingGallery,
                      category: e.target.value as GalleryItem['category'],
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                >
                  <option value="haircut">Haircut</option>
                  <option value="beard">Beard &amp; Shave</option>
                  <option value="transformation">Transformation</option>
                  <option value="studio">Studio</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#A8A29E]">Barber Credit</label>
                <input
                  type="text"
                  value={editingGallery.barberName}
                  onChange={(e) =>
                    setEditingGallery({ ...editingGallery, barberName: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                />
              </div>
              <div>
                <label className="text-xs text-[#A8A29E]">Card Size</label>
                <select
                  value={editingGallery.aspect}
                  onChange={(e) =>
                    setEditingGallery({
                      ...editingGallery,
                      aspect: e.target.value as GalleryItem['aspect'],
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
                >
                  <option value="tall">Portrait (Tall)</option>
                  <option value="square">Square</option>
                  <option value="wide">Wide Landscape</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-[#A8A29E]">Caption</label>
              <textarea
                rows={2}
                value={editingGallery.caption}
                onChange={(e) => setEditingGallery({ ...editingGallery, caption: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-3 py-2 text-xs text-[#FAF7F2]"
              />
            </div>

            <button
              type="submit"
              disabled={savingGallery}
              className="w-full rounded-full bg-[#C45D3E] py-3 font-grotesk text-xs font-bold uppercase text-[#FAF7F2] hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
            >
              {savingGallery ? 'Saving…' : 'Save Gallery Photo'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
