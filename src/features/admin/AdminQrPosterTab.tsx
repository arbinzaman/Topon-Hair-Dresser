import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Check, Copy, ExternalLink, Printer, QrCode } from 'lucide-react'
import type { BusinessSettings } from '@/types'

interface AdminQrPosterTabProps {
  settings: BusinessSettings
}

export function AdminQrPosterTab({ settings }: AdminQrPosterTabProps) {
  const [copied, setCopied] = useState(false)
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://toponhairdresser.vercel.app'
  const bookingUrl = `${origin}/book`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(bookingUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-6">
      {/* Controls Bar (hidden when printing) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F4EFE6]/10 bg-[#1A1917] p-4 print:hidden">
        <div>
          <h2 className="font-clash text-xl font-semibold">Customer QR Scan &amp; Book Poster</h2>
          <p className="text-xs text-[#A8A29E]">
            Dedicated URL <code className="text-[#D4FF3F]">{bookingUrl}</code> (also accessible via{' '}
            <code className="text-[#93A88E]">/qr</code>) — zero booking fee, Haircut &amp; Shave
            only.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F4EFE6]/20 px-4 py-2 font-grotesk text-xs font-semibold uppercase hover:border-[#D4FF3F] cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#D4FF3F]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied URL' : 'Copy Link'}
          </button>
          <a
            href="/book"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F4EFE6]/20 px-4 py-2 font-grotesk text-xs font-semibold uppercase hover:border-[#C45D3E]"
          >
            Open /book
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C45D3E] px-5 py-2 font-grotesk text-xs font-bold tracking-[0.12em] text-[#FAF7F2] uppercase hover:bg-[#D4FF3F] hover:text-[#141413] cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Print Poster
          </button>
        </div>
      </div>

      {/* Printable Editorial Shop QR Poster */}
      <div className="mx-auto max-w-md rounded-[30px] border-2 border-[#C45D3E] bg-[#FAF7F2] p-8 text-center text-[#161513] shadow-2xl">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#141413] px-3.5 py-1 font-grotesk text-[10px] font-bold tracking-[0.2em] text-[#D4FF3F] uppercase">
          <QrCode className="h-3.5 w-3.5" />
          Scan For Instant Serial
        </div>

        <h3 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#141413]">
          {settings.shopName}
        </h3>
        <p className="mt-1 font-grotesk text-xs font-semibold tracking-[0.18em] text-[#C45D3E] uppercase">
          Men&apos;s Haircut &amp; Shave Studio
        </p>

        <div className="mx-auto mt-6 inline-block rounded-3xl border-2 border-[#141413]/15 bg-white p-5 shadow-md">
          <QRCodeSVG
            value={bookingUrl}
            size={210}
            level="H"
            bgColor="#FFFFFF"
            fgColor="#141413"
          />
        </div>

        <p className="mt-5 font-clash text-xl font-semibold text-[#141413]">
          Skip The Queue — Book Your Chair Free
        </p>
        <p className="mt-1 text-sm font-semibold text-[#C45D3E]">
          কিউআর কোড স্ক্যান করে ফ্রি চুল কাটা বা শেভের সিরিয়াল নিন
        </p>
        <p className="mt-1.5 text-xs text-[#5B564F]">
          1. Scan QR · 2. Choose Haircut or Shave · 3. Pick Topon or Diponkar · 4. Get Your Serial
        </p>

        <div className="mt-5 rounded-2xl bg-[#141413] px-4 py-3 text-xs text-[#F4EFE6]">
          <p className="font-grotesk font-semibold text-[#D4FF3F]">
            Opens 8:00 AM All Day · Sunday Closed
          </p>
          <p className="mt-1 text-[#A8A29E]">
            {settings.addressLine} · WhatsApp: {settings.whatsappDisplay}
          </p>
        </div>

        <p className="mt-4 break-all font-grotesk text-[11px] font-medium text-[#5B564F]">
          {bookingUrl}
        </p>
      </div>
    </div>
  )
}
