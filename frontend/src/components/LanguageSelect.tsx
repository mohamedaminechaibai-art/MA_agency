import { Globe } from 'lucide-react'
import { LANGUAGES, useI18n, type Language } from '../lib/i18n'

export function LanguageSelect({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useI18n()
  return (
    <label
      className={`inline-flex items-center gap-1.5 rounded-full border border-sea-200 bg-white/90 px-2.5 py-1.5 font-label text-xs text-ink shadow-sm shadow-brand-900/10 backdrop-blur ${className}`}
    >
      <Globe size={14} className="shrink-0 text-sea-600" aria-hidden="true" />
      <span className="sr-only">{t('nav.lang')}</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as Language)}
        aria-label={t('nav.lang')}
        className="cursor-pointer appearance-none bg-transparent pr-1 font-label text-xs font-semibold text-ink outline-none"
      >
        {LANGUAGES.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
