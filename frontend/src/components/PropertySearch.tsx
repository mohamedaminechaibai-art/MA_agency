import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { api } from '../lib/api'
import {
  CITY_OPTIONS, OFFER_OPTIONS, PROPERTY_CONDITIONS, PROPERTY_TYPES, type Offer,
} from '../lib/propertyOptions'
import { useI18n } from '../lib/i18n'

export type PropertyFilters = {
  search: string
  offer: Offer
  type: string
  city: string
  condition: string
}

export function filtersToParams(filters: PropertyFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.search.trim()) params.set('search', filters.search.trim())
  if (filters.offer) params.set('offer', filters.offer)
  if (filters.type) params.set('type', filters.type)
  if (filters.city) params.set('city', filters.city)
  if (filters.condition) params.set('condition', filters.condition)
  return params
}

const selectClass =
  'mt-1.5 w-full appearance-none rounded-xl border border-sea-200 bg-white px-3 py-2.5 font-label text-sm text-ink outline-none transition focus:border-sea-500 focus:ring-4 focus:ring-sea-100'
const labelClass =
  'font-label text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-ink/45'

export function PropertySearch({
  initial,
  onSubmit,
  offers = OFFER_OPTIONS,
}: {
  initial?: Partial<PropertyFilters>
  onSubmit: (filters: PropertyFilters) => void
  offers?: { value: Offer; label: string }[]
}) {
  const { t, lang } = useI18n()
  const [filters, setFilters] = useState<PropertyFilters>({
    search: initial?.search ?? '',
    offer: initial?.offer ?? 'all',
    type: initial?.type ?? '',
    city: initial?.city ?? '',
    condition: initial?.condition ?? '',
  })

  const [count, setCount] = useState<number | null>(null)
  const [checking, setChecking] = useState(true)

  const set = (key: keyof PropertyFilters) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => setFilters((f) => ({ ...f, [key]: e.target.value }))

  const resultMessage = (n: number, type: string): string => {
    const singular = type ? t(`type.${type}`).toLowerCase() : t('search.home')
    if (n === 0) return type ? t('search.noType', { type: singular }) : t('search.noHomes')
    if (n === 1) return t('search.oneFound', { type: singular })
    const plural = type ? t(`plural.${type}`) : t('search.homes')
    return t('search.manyFound', { count: new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US').format(n), plural })
  }

  useEffect(() => {
    const controller = new AbortController()
    setChecking(true)
    const timer = window.setTimeout(() => {
      const params = filtersToParams(filters)
      params.set('page', '1')
      params.set('limit', '1')
      api<{ meta?: { total: number } }>(`/properties?${params.toString()}`, {
        signal: controller.signal,
      })
        .then((res) => setCount(res.meta?.total ?? 0))
        .catch((err) => {
          if (err.name !== 'AbortError') setCount(null)
        })
        .finally(() => {
          if (!controller.signal.aborted) setChecking(false)
        })
    }, 300)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [filters])

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(filters)
      }}
      className="rounded-[1.6rem] border border-sea-200 bg-white p-4 shadow-[0_30px_70px_-50px_rgba(22,50,152,0.9)] sm:p-5"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-4">
          <label htmlFor="home-search-keyword" className={labelClass}>{t('search.keywords')}</label>
          <div className="relative mt-1.5">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" />
            <input
              id="home-search-keyword"
              value={filters.search}
              onChange={set('search')}
              placeholder={t('search.keywordPh')}
              className="w-full rounded-xl border border-sea-200 bg-white py-2.5 pl-10 pr-3 font-label text-sm text-ink outline-none transition placeholder:text-ink/35 focus:border-sea-500 focus:ring-4 focus:ring-sea-100"
            />
          </div>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="home-search-offer" className={labelClass}>{t('search.offer')}</label>
          <select id="home-search-offer" value={filters.offer} onChange={set('offer')} className={selectClass}>
            {offers.map((option) => (
              <option key={option.value} value={option.value}>{t(`offer.${option.value}`)}</option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="home-search-type" className={labelClass}>{t('search.type')}</label>
          <select id="home-search-type" value={filters.type} onChange={set('type')} className={selectClass}>
            <option value="">{t('search.allTypes')}</option>
            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>{t(`type.${type}`)}</option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="home-search-city" className={labelClass}>{t('search.city')}</label>
          <select id="home-search-city" value={filters.city} onChange={set('city')} className={selectClass}>
            <option value="">{t('search.allLocations')}</option>
            {CITY_OPTIONS.map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="home-search-condition" className={labelClass}>{t('search.condition')}</label>
          <select
            id="home-search-condition"
            value={filters.condition}
            onChange={set('condition')}
            className={selectClass}
          >
            <option value="">{t('search.anyCondition')}</option>
            {PROPERTY_CONDITIONS.map((item) => (
              <option key={item.value} value={item.value}>{t(`condition.${item.value}`)}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p
          aria-live="polite"
          className={`inline-flex items-center gap-2 font-label text-sm ${count === 0 && !checking ? 'text-red-600' : 'text-ink/65'}`}
        >
          {checking ? (
            <span className="h-2 w-2 animate-pulse rounded-full bg-ink/25" />
          ) : count === null ? null : count > 0 ? (
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          ) : (
            <span className="h-2 w-2 rounded-full bg-red-500" />
          )}
          {checking
            ? t('search.checking')
            : count === null
              ? t('search.failed')
              : resultMessage(count, filters.type)}
        </p>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-2xl bg-sand-300 px-7 py-3 font-label text-sm font-bold text-brand-900 shadow-lg shadow-brand-950/15 transition hover:-translate-y-0.5 hover:bg-sand-200"
        >
          <Search size={16} /> {t('search.search')}
        </button>
      </div>
    </form>
  )
}
