import type { Property } from '../types'
import type { Language } from './i18n'

const LOCALES: Record<Language, string> = { en: 'en-US', fr: 'fr-FR', ar: 'ar-MA' }
const MONTH: Record<Language, string> = { en: ' / month', fr: ' / mois', ar: ' / شهر' }
const ON_SALE: Record<Language, string> = { en: 'For sale', fr: 'À vendre', ar: 'للبيع' }
const ON_RENT: Record<Language, string> = { en: 'For rent', fr: 'À louer', ar: 'للإيجار' }

export function formatPrice(
  p: Pick<Property, 'price' | 'currency' | 'purpose'>,
  lang: Language = 'en',
): string {
  const value = Number(p.price)
  const formatted = new Intl.NumberFormat(LOCALES[lang], { maximumFractionDigits: 0 }).format(
    Number.isFinite(value) ? value : 0,
  )
  const suffix = p.purpose === 'rent' ? MONTH[lang] : ''
  return `$${formatted}${suffix}`
}

export function formatNumber(
  value: number | string | null | undefined,
  lang: Language = 'en',
): string {
  const n = Number(value)
  return Number.isFinite(n) ? new Intl.NumberFormat(LOCALES[lang]).format(n) : '—'
}

export function purposeLabel(p: Property['purpose'], lang: Language = 'en'): string {
  return p === 'rent' ? ON_RENT[lang] : ON_SALE[lang]
}

/** Accepts a full YouTube link or an ID and returns an embed URL. */
export function youtubeEmbed(url: string): string | null {
  if (!url) return null
  const idMatch = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{6,})/)
  const id = idMatch ? idMatch[1] : /^[\w-]{6,}$/.test(url) ? url : null
  return id ? `https://www.youtube.com/embed/${id}` : null
}

/** OpenStreetMap embed from coordinates, without any API key. */
export function mapEmbed(lat: number | string | null, lng: number | string | null): string | null {
  const la = Number(lat)
  const ln = Number(lng)
  if (!Number.isFinite(la) || !Number.isFinite(ln) || (la === 0 && ln === 0)) return null
  const d = 0.008
  const bbox = `${ln - d},${la - d},${ln + d},${la + d}`
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${la},${ln}`
}
