import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, Camera, Maximize2, X } from 'lucide-react'
import type { BusinessSettings, GalleryItem } from '@/types'
import { cn } from '@/utils/cn'

interface GallerySectionProps {
  items: GalleryItem[]
  settings: BusinessSettings
}

const CATEGORIES: { label: string; value: 'all' | GalleryItem['category'] }[] = [
  { label: 'All Work', value: 'all' },
  { label: 'Transformations', value: 'transformation' },
  { label: 'Haircuts', value: 'haircut' },
  { label: 'Beard & Shave', value: 'beard' },
  { label: 'Studio', value: 'studio' },
]

export function GallerySection({ items, settings }: GallerySectionProps) {
  const [filter, setFilter] = useState<'all' | GalleryItem['category']>('all')
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const filteredItems =
    filter === 'all' ? items : items.filter((item) => item.category === filter)

  const activeItem = activeIndex !== null ? filteredItems[activeIndex] ?? null : null

  useEffect(() => {
    if (activeIndex === null) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null)
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % filteredItems.length))
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        )
      }
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeIndex, filteredItems.length])

  return (
    <section id="gallery" className="bg-[#FAF7F2] py-14 text-[#161513] sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#161513]/12 pb-8 sm:pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="font-grotesk text-xs font-semibold tracking-[0.22em] text-[#C45D3E] uppercase">
              05 / Men&apos;s Transformation Gallery
            </p>
            <h2 className="mt-3 font-clash text-4xl leading-[0.98] font-semibold text-[#161513] sm:text-5xl lg:text-6xl">
              LOOKBOOK &amp; CRAFT.
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap sm:overflow-visible">
            {CATEGORIES.map((cat) => {
              const isSelected = filter === cat.value
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => {
                    setFilter(cat.value)
                    setActiveIndex(null)
                  }}
                  className={cn(
                    'shrink-0 rounded-full px-4 py-2 font-grotesk text-xs font-semibold tracking-[0.1em] uppercase transition-all cursor-pointer',
                    isSelected
                      ? 'bg-[#141413] text-[#FAF7F2]'
                      : 'border border-[#161513]/15 text-[#5B564F] hover:border-[#161513]/45 hover:text-[#161513]'
                  )}
                >
                  {cat.label}
                </button>
              )
            })}
            <a
              href={settings.shopPhotoMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#C45D3E]/40 bg-[#C45D3E]/10 px-4 py-2 font-grotesk text-xs font-semibold tracking-[0.08em] text-[#A3472C] uppercase transition-colors hover:bg-[#C45D3E] hover:text-[#FAF7F2]"
            >
              <Camera className="h-3.5 w-3.5" />
              Real Shop View
            </a>
          </div>
        </div>

        {/* Responsive Masonry Editorial Grid */}
        <div className="mt-10 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
          {filteredItems.map((item, idx) => (
            <motion.figure
              key={item.id}
              layout
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45 }}
              onClick={() => setActiveIndex(idx)}
              className="group relative break-inside-avoid overflow-hidden rounded-[22px] border border-[#161513]/12 bg-[#E8DFD1] cursor-pointer"
            >
              <div className="relative overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  className={cn(
                    'w-full object-cover transition-transform duration-700 group-hover:scale-105',
                    item.aspect === 'tall' && 'aspect-[3/4]',
                    item.aspect === 'square' && 'aspect-square',
                    item.aspect === 'wide' && 'aspect-[16/11]'
                  )}
                />

                <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between gap-2">
                  {item.isBeforeAfter ? (
                    <span className="rounded-full bg-[#D4FF3F] px-3 py-1 font-grotesk text-[10px] font-bold tracking-[0.15em] text-[#141413] uppercase">
                      Before → After
                    </span>
                  ) : (
                    <span className="rounded-full bg-[#141413]/75 px-3 py-1 font-grotesk text-[10px] font-semibold tracking-[0.15em] text-[#F4EFE6] uppercase backdrop-blur-md">
                      {item.category}
                    </span>
                  )}
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF7F2]/90 text-[#141413] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#141413]/92 via-[#141413]/65 to-transparent p-5 pt-14 text-[#FAF7F2]">
                  <p className="font-grotesk text-[10px] font-semibold tracking-[0.18em] text-[#93A88E] uppercase">
                    By {item.barberName}
                  </p>
                  <h3 className="mt-1 font-clash text-lg leading-snug font-semibold">
                    {item.title}
                  </h3>
                  {item.isBeforeAfter && item.beforeNote && item.afterNote && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] text-[#F4EFE6]/80">
                      <span className="rounded-md bg-[#F4EFE6]/12 px-2 py-0.5">
                        Before: {item.beforeNote}
                      </span>
                      <span className="rounded-md bg-[#C45D3E]/85 px-2 py-0.5 text-[#FAF7F2]">
                        After: {item.afterNote}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </motion.figure>
          ))}
        </div>
      </div>

      {/* Accessible Image Lightbox */}
      <AnimatePresence>
        {activeItem && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0D]/92 p-4 backdrop-blur-md sm:p-8"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-[26px] border border-[#F4EFE6]/15 bg-[#1A1917] text-[#F4EFE6] shadow-2xl lg:grid-cols-12"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close lightbox"
                className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#F4EFE6]/20 bg-[#141413]/85 text-[#F4EFE6] transition-colors hover:border-[#D4FF3F] hover:text-[#D4FF3F] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative bg-[#141413] lg:col-span-7">
                <img
                  src={activeItem.imageUrl}
                  alt={activeItem.title}
                  className="max-h-[70vh] w-full object-cover lg:h-full lg:max-h-[82vh]"
                />
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                <div>
                  <span className="inline-flex rounded-full border border-[#C45D3E]/50 bg-[#C45D3E]/15 px-3 py-1 font-grotesk text-[10px] font-semibold tracking-[0.18em] text-[#DA7859] uppercase">
                    {activeItem.isBeforeAfter ? 'Transformation Study' : activeItem.category}
                  </span>

                  <h3 className="mt-4 font-clash text-2xl font-semibold text-[#F4EFE6] sm:text-3xl">
                    {activeItem.title}
                  </h3>

                  <p className="mt-2 font-grotesk text-xs font-medium tracking-[0.12em] text-[#93A88E] uppercase">
                    Barber: {activeItem.barberName}
                  </p>

                  <p className="mt-5 text-sm leading-relaxed text-[#F4EFE6]/75">
                    {activeItem.caption}
                  </p>

                  {activeItem.isBeforeAfter && activeItem.beforeNote && activeItem.afterNote && (
                    <div className="mt-6 space-y-2.5 rounded-2xl border border-[#F4EFE6]/10 bg-[#141413] p-4">
                      <div>
                        <span className="font-grotesk text-[10px] font-bold tracking-[0.16em] text-[#A8A29E] uppercase">
                          Before
                        </span>
                        <p className="mt-0.5 text-sm text-[#F4EFE6]/80">{activeItem.beforeNote}</p>
                      </div>
                      <div className="border-t border-[#F4EFE6]/10 pt-2.5">
                        <span className="font-grotesk text-[10px] font-bold tracking-[0.16em] text-[#D4FF3F] uppercase">
                          After
                        </span>
                        <p className="mt-0.5 text-sm text-[#F4EFE6]">{activeItem.afterNote}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-8 space-y-4">
                  <Link
                    to="/book"
                    onClick={() => setActiveIndex(null)}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C45D3E] py-3.5 font-grotesk text-xs font-bold tracking-[0.15em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#D4FF3F] hover:text-[#141413]"
                  >
                    Book This Look
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>

                  <div className="flex items-center justify-between border-t border-[#F4EFE6]/10 pt-4">
                    <span className="font-grotesk text-xs text-[#A8A29E]">
                      0{activeIndex + 1} / 0{filteredItems.length}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveIndex(
                            (activeIndex - 1 + filteredItems.length) % filteredItems.length
                          )
                        }
                        aria-label="Previous image"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F4EFE6]/20 text-[#F4EFE6] hover:border-[#F4EFE6] cursor-pointer"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveIndex((activeIndex + 1) % filteredItems.length)}
                        aria-label="Next image"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F4EFE6]/20 text-[#F4EFE6] hover:border-[#F4EFE6] cursor-pointer"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
