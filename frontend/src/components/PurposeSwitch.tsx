import type { Purpose } from '../types'
import { useI18n } from '../lib/i18n'

type Props = {
  value: Purpose
  onChange: (value: Purpose) => void
  className?: string
}

/** Small select for "For sale" / "For rent". */
export function PurposeSwitch({ value, onChange, className = '' }: Props) {
  const { t } = useI18n()
  const options: { key: Purpose; label: string }[] = [
    { key: 'sale', label: t('home.saleTab') },
    { key: 'rent', label: t('home.rentTab') },
  ]

  return (
    <div
      role="tablist"
      aria-label="Choose sale or rent"
      className={`inline-flex rounded-full border border-sea-200 bg-white/80 p-1 shadow-sm shadow-brand-900/5 backdrop-blur ${className}`}
    >
      {options.map((option) => {
        const active = value === option.key
        return (
          <button
            key={option.key}
            role="tab"
            aria-selected={active}
            type="button"
            onClick={() => onChange(option.key)}
            className={`relative rounded-full px-3.5 py-1.5 font-label text-[0.78rem] font-semibold transition-all duration-300 sm:px-4 sm:text-sm ${
              active ? 'text-brand-900' : 'text-ink/60 hover:text-brand-700'
            }`}
          >
            {active && (
              <span className="absolute inset-0 rounded-full bg-sand-300 shadow-md shadow-sand-500/30" />
            )}
            <span className="relative">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
