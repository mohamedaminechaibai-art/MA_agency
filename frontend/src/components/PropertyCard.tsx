import { Link } from 'react-router-dom'
import { BedDouble, Bath, Maximize, MapPin, ArrowUpRight } from 'lucide-react'
import type { Property } from '../types'
import { formatNumber, formatPrice, purposeLabel } from '../lib/format'
import { mediaUrl } from '../lib/api'
import { useI18n } from '../lib/i18n'

export function PropertyCard({ property }: { property: Property }) {
  const cover = mediaUrl(property.cover_image)
  const { t, lang } = useI18n()

  return (
    <Link
      to={`/properties/${property.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-sea-200 bg-white shadow-[0_20px_50px_-40px_rgba(22,50,152,0.8)] transition-all duration-500 hover:-translate-y-1.5 hover:border-sea-300 hover:shadow-[0_28px_60px_-32px_rgba(22,50,152,0.45)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-sea-100 via-sea-50 to-white">
        {cover ? (
          <img
            src={cover}
            alt={property.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-sea-100 via-sea-50 to-sea-200/60 text-sea-600">
            <svg viewBox="0 0 64 64" className="h-12 w-12 opacity-70" aria-hidden="true">
              <path d="M13 33 32 17l19 16" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M20 31v16h24V31" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
            </svg>
            <span className="font-label text-[0.7rem] uppercase tracking-widest">{t('card.photoSoon')}</span>
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 font-label text-[0.68rem] font-bold uppercase tracking-[0.12em] text-brand-800 shadow-sm">
          {purposeLabel(property.purpose, lang)}
        </span>
        <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-brand-600/90 text-white opacity-0 transition group-hover:opacity-100">
          <ArrowUpRight size={15} />
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="font-display text-lg font-extrabold tracking-tight text-brand-700">
            {formatPrice(property, lang)}
          </p>
          <h3 className="mt-1 line-clamp-1 font-display text-[1rem] font-bold text-ink">{property.title}</h3>
          <p className="mt-1 flex items-center gap-1 font-label text-xs text-ink/55">
            <MapPin size={12} /> {[property.city, property.country].filter(Boolean).join(', ') || t('common.locationOnRequest')}
          </p>
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-sea-100 pt-3 font-label text-[0.78rem] text-ink/65">
          <span className="flex items-center gap-1.5">
            <BedDouble size={14} className="text-sea-600" /> {formatNumber(property.bedrooms, lang)} {t('card.bedroomsShort')}
          </span>
          <span className="flex items-center gap-1.5">
            <Bath size={14} className="text-sea-600" /> {formatNumber(property.bathrooms, lang)} {t('card.bathroomsShort')}
          </span>
          <span className="flex items-center gap-1.5">
            <Maximize size={14} className="text-sea-600" /> {formatNumber(property.area, lang)} m²
          </span>
        </div>
      </div>
    </Link>
  )
}

export function PropertyCardSkeleton() {
  return (
    <div className="h-full overflow-hidden rounded-[1.4rem] border border-sea-200 bg-white">
      <div className="aspect-[4/3] animate-pulse bg-sea-50" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-24 animate-pulse rounded bg-brand-50" />
        <div className="h-3 w-full animate-pulse rounded bg-brand-50" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-brand-50" />
      </div>
    </div>
  )
}
