import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, Bath, BedDouble, Building2, CheckCircle2, Images, Layers, MapPin, Maximize, Phone, PlayCircle, Ruler, ZoomIn,
} from 'lucide-react'
import { api, mediaUrl } from '../lib/api'
import { formatNumber, formatPrice, mapEmbed, purposeLabel, youtubeEmbed } from '../lib/format'
import type { Property } from '../types'
import { Reveal } from '../components/Reveal'
import { Lightbox } from '../components/Lightbox'
import { telHref, useSite } from '../lib/site'
import { useI18n } from '../lib/i18n'

export default function PropertyDetail() {
  const { settings } = useSite()
  const { t, lang } = useI18n()
  const { slug } = useParams()
  const navigate = useNavigate()
  const [property, setProperty] = useState<Property | null>(null)
  const [active, setActive] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [photoLoaded, setPhotoLoaded] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    api<{ data: Property }>(`/properties/${slug}`, { signal: controller.signal })
      .then((res) => {
        setProperty(res.data)
        setActive(0)
        setPhotoLoaded(false)
      })
      .catch((err) => {
        if ((err as Error).name !== 'AbortError') setError(t('detail.error'))
      })
      .finally(() => setLoading(false))
    return () => controller.abort()
  }, [slug])

  if (loading) {
    return (
      <div className="container-x py-20">
        <div className="h-8 w-52 animate-pulse rounded bg-sea-100" />
        <div className="mt-6 aspect-[16/9] animate-pulse rounded-3xl bg-sea-100" />
      </div>
    )
  }

  if (error || !property) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="font-display text-3xl font-extrabold text-ink">{t('detail.notFoundTitle')}</h1>
        <p className="mt-3 text-sm text-ink/60">{error || t('detail.notFoundP')}</p>
        <Link to="/properties" className="mt-6 inline-flex rounded-2xl bg-sand-300 px-5 py-3 font-label text-sm font-semibold text-brand-900">
          {t('detail.allProperties')}
        </Link>
      </div>
    )
  }

  const photos = property.images?.map((img) => mediaUrl(img.url)).filter(Boolean) ?? []
  const cover = mediaUrl(property.cover_image)
  const gallery = photos.length ? photos : cover ? [cover] : []
  const map = mapEmbed(property.latitude, property.longitude)
  const youtube = property.video_url ? youtubeEmbed(property.video_url) : null
  const localVideo = !youtube && property.video_file ? mediaUrl(property.video_file) : null
  const hasVideo = Boolean(youtube || localVideo)
  const mainPhoto = gallery[0] ?? null
  const redPhotoIndex = 1
  const redPhoto = gallery[redPhotoIndex] ?? null
  const yellowIndex = hasVideo ? 1 : 2
  const yellowPhoto = gallery[yellowIndex] ?? null

  const facts = [
    { icon: BedDouble, label: t('detail.bedrooms'), value: formatNumber(property.bedrooms, lang) },
    { icon: Bath, label: t('detail.bathrooms'), value: formatNumber(property.bathrooms, lang) },
    { icon: Layers, label: t('detail.rooms'), value: formatNumber(property.rooms, lang) },
    { icon: Maximize, label: t('detail.area'), value: `${formatNumber(property.area, lang)} m²` },
    { icon: Building2, label: t('detail.type'), value: property.type ? t(`type.${property.type}`) : t('search.home') },
    { icon: Ruler, label: t('detail.offer'), value: purposeLabel(property.purpose, lang) },
  ]

  return (
    <div className="pb-8">
      <div className="container-x pt-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 font-label text-sm text-ink/55 transition hover:text-brand-700"
        >
          <ArrowLeft size={16} /> {t('detail.back')}
        </button>
      </div>

      {/* Gallery: main photo left, video/second photo + album right */}
      <section className="container-x mt-4">
        <div className="grid gap-3 lg:grid-cols-[1.55fr_1fr]">
          {/* Main photo */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.6rem] bg-gradient-to-br from-sea-100 to-sea-200/60 lg:aspect-auto lg:min-h-[480px]">
            {mainPhoto ? (
              <button
                type="button"
                onClick={() => {
                  setActive(0)
                  setLightboxOpen(true)
                }}
                className="group absolute inset-0 block h-full w-full cursor-zoom-in"
                aria-label="Open main photo in viewer"
              >
                <img src={mainPhoto} alt={property.title} className="h-full w-full object-cover" onLoad={() => setPhotoLoaded(true)} />
                {!photoLoaded && <span className="loader absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />}
                <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-brand-950/70 px-3 py-1.5 font-label text-xs font-semibold text-white opacity-90 backdrop-blur transition group-hover:bg-brand-950/90">
                  <ZoomIn size={14} /> {t('detail.clickZoom')}
                </span>
              </button>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-sea-700">
                <svg viewBox="0 0 64 64" className="h-16 w-16 opacity-60" aria-hidden="true">
                  <path d="M13 33 32 17l19 16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  <path d="M20 31v16h24V31" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
                <p className="font-label text-xs uppercase tracking-widest">{t('detail.photoSoon')}</p>
              </div>
            )}
            <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 font-label text-[0.7rem] font-bold uppercase tracking-widest text-brand-800">
              {purposeLabel(property.purpose, lang)}
            </span>
            {property.status !== 'available' && (
              <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-ink/85 px-3 py-1 font-label text-[0.7rem] font-bold uppercase tracking-widest text-white">
                {property.status}
              </span>
            )}
          </div>

          {/* Right column: wide video/second photo on top, second photo + album below */}
          <div className="grid grid-cols-2 gap-3">
            {/* Wide tile: YouTube video, else local video, else second photo */}
            <div className="relative col-span-2 aspect-[16/9] overflow-hidden rounded-[1.6rem] bg-brand-950">
              {youtube ? (
                <iframe
                  src={youtube}
                  title={t('detail.videoTitle', { title: property.title })}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full"
                />
              ) : localVideo ? (
                <video
                  src={localVideo}
                  controls
                  playsInline
                  preload="metadata"
                  poster={redPhoto ?? mainPhoto ?? undefined}
                  className="absolute inset-0 h-full w-full bg-black object-contain"
                >
                  {t('detail.videoUnsupported')}
                </video>
              ) : redPhoto ? (
                <button
                  type="button"
                  onClick={() => {
                    setActive(redPhotoIndex)
                    setLightboxOpen(true)
                  }}
                  className="group absolute inset-0 block h-full w-full cursor-zoom-in"
                  aria-label="Open second photo in viewer"
                >
                  <img src={redPhoto} alt="" className="h-full w-full object-cover" loading="lazy" />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-brand-950/70 px-3 py-1.5 font-label text-xs font-semibold text-white opacity-90 backdrop-blur transition group-hover:bg-brand-950/90">
                    <ZoomIn size={14} /> {t('detail.clickZoom')}
                  </span>
                </button>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center font-label text-xs uppercase tracking-widest text-white/60">
                  {t('detail.noVideo')}
                </div>
              )}
              {(youtube || localVideo) && (
                <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-brand-950/70 px-3 py-1.5 font-label text-xs font-semibold text-white backdrop-blur">
                  <PlayCircle size={14} /> {t('detail.videoTour')}
                </span>
              )}
            </div>

            {/* Small tile: second photo (or third photo when the wide tile is a video) */}
            <div className="relative aspect-square overflow-hidden rounded-[1.6rem] bg-gradient-to-br from-sea-100 to-sea-200/60">
              {yellowPhoto ? (
                <button
                  type="button"
                  onClick={() => {
                    setActive(yellowIndex)
                    setLightboxOpen(true)
                  }}
                  className="group absolute inset-0 block h-full w-full cursor-zoom-in"
                  aria-label={`Open photo ${yellowIndex + 1} in viewer`}
                >
                  <img src={yellowPhoto} alt="" className="h-full w-full object-cover" loading="lazy" />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-brand-950/70 px-3 py-1.5 font-label text-xs font-semibold text-white opacity-90 backdrop-blur transition group-hover:bg-brand-950/90">
                    <ZoomIn size={14} /> {t('detail.clickZoom')}
                  </span>
                </button>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center px-3 text-center font-label text-[0.7rem] uppercase tracking-widest text-sea-700">
                  {gallery.length ? t('detail.morePhotos') : t('detail.noPhotos')}
                </div>
              )}
            </div>

            {/* Album: opens the full photo set in the viewer */}
            <button
              type="button"
              onClick={() => {
                setActive(0)
                setLightboxOpen(true)
              }}
              disabled={gallery.length === 0}
              aria-label="Open photo album"
              className="group relative aspect-square overflow-hidden rounded-[1.6rem] bg-gradient-to-br from-sea-600 via-sea-500 to-sea-400 text-left text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15 transition group-hover:scale-105">
                  <Images size={24} />
                </span>
                <span className="font-display text-base font-extrabold leading-tight sm:text-lg">{t('detail.viewAlbum')}</span>
                <span className="font-label text-[0.7rem] uppercase tracking-widest text-white/75">
                  {gallery.length} {gallery.length === 1 ? t('detail.photoOne') : t('detail.photoMany')}
                </span>
              </span>
            </button>
          </div>
        </div>
      </section>

      {lightboxOpen && gallery.length > 0 && (
        <Lightbox
          photos={gallery}
          index={Math.min(active, gallery.length - 1)}
          title={property.title}
          onIndexChange={setActive}
          onClose={() => setLightboxOpen(false)}
        />
      )}

      {/* Head + facts */}
      <section className="container-x mt-8 grid gap-8 lg:grid-cols-[1.7fr_1fr]">
        <div>
          <Reveal>
            <p className="font-display text-3xl font-extrabold tracking-tight text-brand-700 sm:text-4xl">
              {formatPrice(property, lang)}
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.6rem]">
              {property.title}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 font-label text-sm text-ink/55">
              <MapPin size={15} className="text-sea-600" />
              {[property.address, property.city, property.country].filter(Boolean).join(', ') || t('common.locationOnRequest')}
            </p>
          </Reveal>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.label} className="rounded-2xl border border-sea-200 bg-white p-4">
                <fact.icon size={18} className="text-sea-600" />
                <p className="mt-2 font-display text-lg font-bold text-ink">{fact.value}</p>
                <p className="font-label text-[0.7rem] uppercase tracking-widest text-ink/45">{fact.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <h2 className="font-display text-xl font-bold text-ink">{t('detail.about')}</h2>
            <p className="mt-3 whitespace-pre-line text-[0.98rem] leading-relaxed text-ink/70">
              {property.description || t('detail.aboutFallback')}
            </p>
          </div>

          <div className="mt-10">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink">
              <MapPin size={20} className="text-sea-600" /> {t('detail.where')}
            </h2>
            {map ? (
              <div className="mt-3 overflow-hidden rounded-[1.4rem] border border-sea-200">
                <iframe
                  src={map}
                  title={t('detail.mapTitle', { title: property.title })}
                  loading="lazy"
                  className="h-[340px] w-full"
                />
              </div>
            ) : (
              <p className="mt-3 rounded-2xl bg-sea-50 px-4 py-4 text-sm text-ink/60">
                {t('detail.mapFallback')}
              </p>
            )}
          </div>
        </div>

        {/* Contact card */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[1.6rem] border border-sea-200 bg-gradient-to-b from-white to-sea-50 p-6 shadow-[0_24px_60px_-45px_rgba(22,50,152,0.9)]">
            <h2 className="font-display text-xl font-bold text-ink">{t('detail.interested')}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/60">
              {t('detail.interestedP')}
            </p>

            <label className="mt-5 block font-label text-[0.72rem] font-semibold uppercase tracking-widest text-ink/50">
              {t('detail.whatDo')}
            </label>
            <select
              defaultValue="visit"
              onChange={(e) => {
                const value = e.target.value
                if (value) navigate(`/contact?property=${property.slug}&topic=${value}`)
              }}
              className="mt-2 w-full rounded-2xl border border-sea-200 bg-white px-4 py-3 font-label text-sm text-ink outline-none transition focus:border-sea-500 focus:ring-4 focus:ring-sea-100"
            >
              <option value="">{t('detail.selectOption')}</option>
              <option value="visit">{t('detail.optVisit')}</option>
              <option value="info">{t('detail.optInfo')}</option>
              <option value="price">{t('detail.optPrice')}</option>
              <option value="rent">{t('detail.optRent')}</option>
            </select>

            <Link
              to={`/contact?property=${property.slug}`}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-sand-300 px-5 py-3.5 font-label text-sm font-bold text-brand-900 shadow-lg shadow-brand-950/20 transition hover:-translate-y-0.5 hover:bg-sand-200"
            >
              {t('detail.contactAbout')}
            </Link>

            <a
              href={telHref(settings.phone)}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-sea-300 bg-white px-5 py-3.5 font-label text-sm font-semibold text-brand-800 transition hover:border-sea-500"
            >
              <Phone size={16} /> <span className="phone-ltr">{settings.phone}</span>
            </a>

            <ul className="mt-5 space-y-2 font-label text-xs text-ink/55">
              {[t('detail.why1'), t('detail.why2'), t('detail.why3')].map((line) => (
                <li key={line} className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-500" /> {line}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </div>
  )
}
