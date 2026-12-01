import { Languages } from 'lucide-react'
import { useLanguage } from '@/i18n/LanguageContext'
import { cn } from '@/utils/cn'

interface LanguageToggleProps {
  className?: string
  compact?: boolean
}

export function LanguageToggle({ className, compact = false }: LanguageToggleProps) {
  const { lang, setLang } = useLanguage()

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={cn(
        'inline-flex items-center rounded-full border border-[#F4EFE6]/18 bg-[#1C1B19] p-0.5',
        className
      )}
    >
      {!compact && <Languages className="mr-1 ml-2 h-3.5 w-3.5 text-[#93A88E]" />}
      <button
        type="button"
        onClick={() => setLang('en')}
        className={cn(
          'rounded-full px-2.5 py-1 font-grotesk text-[11px] font-bold tracking-wider uppercase transition-colors cursor-pointer',
          lang === 'en'
            ? 'bg-[#D4FF3F] text-[#141413]'
            : 'text-[#A8A29E] hover:text-[#FAF7F2]'
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('bn')}
        className={cn(
          'rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer',
          lang === 'bn'
            ? 'bg-[#D4FF3F] text-[#141413]'
            : 'text-[#A8A29E] hover:text-[#FAF7F2]'
        )}
      >
        বাংলা
      </button>
    </div>
  )
}
