import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import type { Property } from '../types'
import { PropertyCard, PropertyCardSkeleton } from '../components/PropertyCard'
import { Reveal } from '../components/Reveal'
import { PageHeader } from '../layouts/PageHeader'
import { PropertySearch, filtersToParams, type PropertyFilters } from '../components/PropertySearch'
import { BUY_OFFER_OPTIONS, RENT_OFFER_OPTIONS, type Offer } from '../lib/propertyOptions'
import { useI18n } from '../lib/i18n'

type Page = { data: Property[]; meta?: { total: number; current_page: number; last_page: number } }

export default function Properties({ mode }: { mode: 'buy' | 'rent' }) {
  const { t, lang } = useI18n()
  const isRent = mode === 'rent'
  const offers = isRent ? RENT_OFFER_OPTIONS : BUY_OFFER_OPTIONS
  const isOffer = (value: string | null): value is Offer =>
    offers.some((option) => option.value === value)
  const [params, setParams] = useSearchParams()

  const offerParam = params.get('offer')
  const offer: Offer = isOffer(offerParam) ? offerParam : isRent ? 'rent' : 'sale'
  const search = params.get('search') ?? ''
  const type = params.get('type') ?? ''
  const city = params.get('city') ?? ''
  const condition = params.get('condition') ?? ''

  const [items, setItems] = useState<Property[]>([])
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const queryString = (() => {
    const query = new URLSearchParams()
    query.set('offer', offer)
    query.set('page', String(page))
    query.set('limit', '9')
    if (search) query.set('search', search)
    if (type) query.set('type', type)
    if (city) query.set('city', city)
    if (condition) query.set('condition', condition)
    return query.toString()
  })()

  useEffect(() => {
    const controller = new AbortController()
    const run = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await api<Page>(`/properties?${queryString}`, { signal: controller.signal })
        setItems((prev) => (page === 1 ? res.data : [...prev, ...res.data]))
        setLastPage(res.meta?.last_page ?? 1)
        setTotal(res.meta?.total ?? res.data.length)
      } catch (err) {
        if ((err as Error).name !== 'AbortError') setError(t('prop.error'))
      } finally {
        setLoading(false)
      }
    }
    run()
    return () => controller.abort()
  }, [queryString, page])

  useEffect(() => {
    setPage(1)
  }, [offer, search, type, city, condition])

  const submitSearch = (filters: PropertyFilters) => {
    const next = filtersToParams(filters)
    if (!isOffer(next.get('offer'))) next.delete('offer')
    setParams(next)
    setPage(1)
  }

  const initialFilters: PropertyFilters = { search, offer, type, city, condition }

  return (
    <div>
      <PageHeader
        crumb={isRent ? t('prop.crumbRent') : t('prop.crumbBuy')}
        title={isRent ? t('prop.titleRent') : t('prop.titleBuy')}
      >
        <div className="mt-8">
          <PropertySearch
            key={JSON.stringify(initialFilters)}
            initial={initialFilters}
            offers={offers}
            onSubmit={submitSearch}
          />
          <p className="mt-3 font-label text-xs text-ink/45">
            {loading && page === 1
              ? t('prop.loading')
              : total === 1
                ? t('prop.foundOne')
                : t('prop.foundMany', { count: new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US').format(total) })}
          </p>
        </div>
      </PageHeader>

      <section className="container-x py-12">
        {error && <p className="rounded-2xl bg-red-50 px-4 py-3 font-label text-sm text-red-700">{error}</p>}

        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3">
          {loading && page === 1
            ? Array.from({ length: 9 }).map((_, i) => <PropertyCardSkeleton key={i} />)
            : items.map((property, i) => (
                <Reveal key={property.id} delay={Math.min(i, 6) * 0.04} className="h-full">
                  <PropertyCard property={property} />
                </Reveal>
              ))}
        </div>

        {!loading && items.length === 0 && !error && (
          <div className="rounded-3xl border border-dashed border-sea-300 bg-sea-50 px-6 py-16 text-center">
            <h2 className="font-display text-xl font-bold text-ink">{t('prop.emptyTitle')}</h2>
            <p className="mt-2 text-sm text-ink/60">{t('prop.emptyP')}</p>
          </div>
        )}

        {page < lastPage && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              disabled={loading}
              className="rounded-2xl bg-sand-300 px-7 py-3.5 font-label text-sm font-bold text-brand-900 shadow-lg shadow-brand-950/20 transition hover:-translate-y-0.5 hover:bg-sand-200 disabled:opacity-60"
            >
              {loading ? t('prop.loading') : t('prop.more')}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
