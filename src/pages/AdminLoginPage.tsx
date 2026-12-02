import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft, ExternalLink, Eye, EyeOff, Info, Lock, ShieldCheck, Sparkles } from 'lucide-react'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/i18n/LanguageContext'
import {
  LOCAL_DEMO_ADMIN_EMAIL,
  LOCAL_DEMO_ADMIN_PASS,
  studioRepository,
} from '@/services/studioRepository'
import { useAdminSession, useInvalidateStudio } from '@/hooks/useStudioData'

export function AdminLoginPage() {
  const { tr } = useLanguage()
  const navigate = useNavigate()
  const invalidateStudio = useInvalidateStudio()
  const { data: existingSession, isLoading: checkingSession } = useAdminSession()
  const isCloud = studioRepository.isCloudMode()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (existingSession) {
      navigate('/admin', { replace: true })
    }
  }, [existingSession, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!email.trim() || !password) {
      setError('Enter both email and password.')
      return
    }
    setSubmitting(true)
    try {
      await studioRepository.loginAdmin(email, password)
      invalidateStudio()
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleInstantDemo = async () => {
    setError(null)
    setSubmitting(true)
    try {
      await studioRepository.loginDemoInstant()
      invalidateStudio()
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not launch demo.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#141413] px-4 py-8 text-[#F4EFE6] editorial-grain sm:px-6">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-[#F4EFE6]/15 bg-[#1A1917] px-4 py-2 font-grotesk text-xs font-semibold tracking-[0.12em] text-[#F4EFE6] uppercase hover:border-[#C45D3E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {tr('Back to Site', 'হোমে ফিরুন')}
        </Link>
        <div className="flex items-center gap-2">
          <LanguageToggle compact />
          <span className="font-grotesk text-[10px] font-semibold tracking-[0.14em] text-[#D4FF3F] uppercase">
            {isCloud ? tr('Cloud Active', 'ক্লাউড সক্রিয়') : tr('Demo Mode', 'ডেমো মোড')}
          </span>
        </div>
      </div>

      <main className="mx-auto my-8 w-full max-w-md rounded-[28px] border border-[#F4EFE6]/12 bg-[#1A1917] p-7 shadow-2xl sm:p-9">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C45D3E]/40 bg-[#C45D3E]/15 text-[#DA7859]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <a
              href="https://dokaan.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-grotesk text-[10px] font-bold tracking-[0.18em] text-[#D4FF3F] uppercase hover:underline"
            >
              Dokaan ERP — Salon Module
              <ExternalLink className="h-3 w-3" />
            </a>
            <h1 className="font-clash text-2xl font-semibold text-[#FAF7F2]">
              {tr('Admin Dashboard Login', 'অ্যাডমিন ড্যাশবোর্ড লগইন')}
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#A8A29E]">
          {tr(
            'Authorized salon management portal. Sign in to manage appointments, daily serials, income ledger, shop expenses, staff salary, and QR posters.',
            'সেলুন পরিচালনার সুরক্ষিত ড্যাশবোর্ড। সিরিয়াল, দৈনিক আয়-ব্যয়, কর্মচারী বেতন এবং কিউআর পোস্টার পরিচালনা করতে লগইন করুন।'
          )}
        </p>

        {!isCloud && (
          <div className="mt-5 rounded-2xl border border-[#7A8E76]/35 bg-[#141413] p-4 text-xs text-[#DCE3D8]">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D4FF3F]" />
              <div className="space-y-1.5">
                <p className="font-semibold text-[#FAF7F2]">
                  {tr('Interactive Demo Sandbox', 'ইন্টারঅ্যাক্টিভ ডেমো মোড')}
                </p>
                <p className="text-[#A8A29E]">
                  {tr(
                    'Explore every Dokaan ERP Salon Module feature with preloaded demo data right in your browser.',
                    'সরাসরি আপনার ব্রাউজারে Dokaan ERP স্যালন মডিউলের সকল ফিচার টেস্ট করুন।'
                  )}
                </p>
                <div className="rounded-xl bg-[#1A1917] px-3 py-2 font-grotesk text-[11px] text-[#F4EFE6]">
                  <div>Email: {LOCAL_DEMO_ADMIN_EMAIL}</div>
                  <div>Password: {LOCAL_DEMO_ADMIN_PASS}</div>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleInstantDemo}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#D4FF3F] px-4 py-2 font-grotesk text-[11px] font-extrabold tracking-wider text-[#141413] uppercase transition-transform active:scale-95 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {tr('Launch Demo Dashboard (1-Click)', '১-ক্লিকে ডেমো ড্যাশবোর্ড খুলুন')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(LOCAL_DEMO_ADMIN_EMAIL)
                      setPassword(LOCAL_DEMO_ADMIN_PASS)
                    }}
                    className="inline-flex rounded-full border border-[#F4EFE6]/20 px-3 py-2 font-grotesk text-[10px] font-bold tracking-wider text-[#F4EFE6] uppercase hover:border-[#D4FF3F] cursor-pointer"
                  >
                    {tr('Auto-Fill Only', 'শুধু অটো-ফিল')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="adminEmail"
              className="block font-grotesk text-xs font-semibold tracking-[0.12em] text-[#F4EFE6]/85 uppercase"
            >
              {tr('Admin Email', 'অ্যাডমিন ইমেইল')}
            </label>
            <input
              id="adminEmail"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your-email@example.com"
              className="mt-1.5 w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-4 py-3 text-base sm:text-sm text-[#FAF7F2] placeholder-[#A8A29E]/50 focus:border-[#D4FF3F] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="adminPassword"
              className="block font-grotesk text-xs font-semibold tracking-[0.12em] text-[#F4EFE6]/85 uppercase"
            >
              {tr('Password', 'পাসওয়ার্ড')}
            </label>
            <div className="relative mt-1.5">
              <input
                id="adminPassword"
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#F4EFE6]/15 bg-[#141413] px-4 py-3 pr-11 text-base sm:text-sm text-[#FAF7F2] placeholder-[#A8A29E]/50 focus:border-[#D4FF3F] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#A8A29E] hover:text-[#FAF7F2] cursor-pointer"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-[#C45D3E]/50 bg-[#C45D3E]/15 p-3.5 text-xs text-[#FAF7F2]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DA7859]" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || checkingSession}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C45D3E] py-3.5 font-grotesk text-xs font-bold tracking-[0.14em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#D4FF3F] hover:text-[#141413] disabled:opacity-50 cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            {submitting
              ? tr('Authenticating…', 'যাচাই হচ্ছে…')
              : tr('Sign In to Dokaan ERP', 'ড্যাশবোর্ডে প্রবেশ করুন')}
          </button>
        </form>
      </main>

      <footer className="space-y-1 text-center font-grotesk text-[11px] text-[#A8A29E]">
        <p>
          Powered by{' '}
          <a
            href="https://dokaan.vercel.app/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-[#D4FF3F] hover:underline"
          >
            Dokaan ERP — Salon Module
          </a>
        </p>
        <p>
          © {new Date().getFullYear()} Made by{' '}
          <a
            href="https://arbin.vercel.app/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-[#FAF7F2] underline decoration-[#C45D3E] underline-offset-2 hover:text-[#D4FF3F]"
          >
            Arbin Zaman
          </a>
        </p>
      </footer>
    </div>
  )
}
