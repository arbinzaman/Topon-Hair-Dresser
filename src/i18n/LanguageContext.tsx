import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Language = 'en' | 'bn'

interface LanguageContextValue {
  lang: Language
  setLang: (lang: Language) => void
  toggleLang: () => void
  /** Helper returning English or Bangla text cleanly */
  tr: (en: string, bn: string) => string
}

const STORAGE_KEY = 'topon_studio_language_v1'

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved === 'bn' ? 'bn' : 'en'
    } catch {
      return 'en'
    }
  })

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // ignore
    }
  }, [lang])

  const setLang = (next: Language) => setLangState(next)
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'bn' : 'en'))
  const tr = (en: string, bn: string) => (lang === 'bn' ? bn : en)

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, tr }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return ctx
}

/** Localizes core known service & barber names cleanly when switched to Bangla */
export function localizeServiceName(name: string, lang: Language): string {
  if (lang === 'en') return name
  const map: Record<string, string> = {
    Haircut: 'চুল কাটা (Haircut)',
    Shave: 'শেভ (Shave)',
    'Haircut & Shave': 'চুল কাটা ও শেভ',
    'Skin Fade': 'স্কিন ফেড কাট',
    'Beard Styling': 'দাড়ি স্টাইলিং',
    'Hair Wash & Scalp Care': 'হেয়ার ওয়াশ ও যত্ন',
  }
  return map[name] ?? name
}

export function localizeBarberName(name: string, lang: Language): string {
  if (lang === 'en') return name
  const map: Record<string, string> = {
    'Topon Roy': 'তপন রায়',
    'Diponkar Roy': 'দীপঙ্কর রায়',
  }
  return map[name] ?? name
}

export function localizeDayShort(day: string, lang: Language): string {
  if (lang === 'en') return day
  const map: Record<string, string> = {
    Sat: 'শনি',
    Sun: 'রবি',
    Mon: 'সোম',
    Tue: 'মঙ্গল',
    Wed: 'বুধ',
    Thu: 'বৃহঃ',
    Fri: 'শুক্র',
  }
  return map[day] ?? day
}
