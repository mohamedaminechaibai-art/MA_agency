import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, BadgeCheck, Handshake, KeyRound, Phone, ShieldCheck } from 'lucide-react'
import { api } from '../lib/api'
import type { Property, Purpose, Testimonial } from '../types'
import { PurposeSwitch } from '../components/PurposeSwitch'
import { PropertyCard, PropertyCardSkeleton } from '../components/PropertyCard'
import { Reveal } from '../components/Reveal'
import { Stars } from '../components/Stars'
import { CtaBanner } from '../layouts/CtaBanner'
import { PropertySearch, filtersToParams } from '../components/PropertySearch'
import { telHref, useSite } from '../lib/site'
import { useI18n } from '../lib/i18n'

const MOBILE_VISIBLE = 4
const DESKTOP_VISIBLE = 9

function useHomeProperties(purpose: Purpose, errorText: string) {
  const [items, setItems] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')

    api<{ data: Property[] }>(`/properties?purpose=${purpose}&limit=${DESKTOP_VISIBLE}`, {
      signal: controller.signal,
    })
      .then((res) => setItems(res.data))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(errorText)
      })
      .finally(() => setLoading(false))

    return () => controller.abort()
  }, [purpose, errorText])

  return { items, loading, error }
}

export default function Home() {
  const { settings } = useSite()
  const { t } = useI18n()
  const [purpose, setPurpose] = useState<Purpose>('sale')
  const { items, loading, error } = useHomeProperties(purpose, t('prop.error'))
  const navigate = useNavigate()
  const [reviews, setReviews] = useState<Testimonial[]>([])
  const reduce = useReducedMotion()

  useEffect(() => {
    api<{ data: Testimonial[] }>('/testimonials?limit=5')
      .then((res) => setReviews(res.data))
      .catch(() => setReviews([]))
  }, [])

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section className="relative isolate min-h-[86vh] w-full overflow-hidden">
        <img
          src="/images/hero-family.jpg"
          alt="A happy family in front of their new home"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="hero-mask absolute inset-0" />
        <div className="pointer-events-none absolute -right-24 top-24 h-72 w-72 animate-drift rounded-full bg-sea-400/30 blur-3xl" />

        <div className="container-x relative flex min-h-[86vh] flex-col justify-center py-24">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 30 }}
            animate={reduce ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-label text-[0.7rem] uppercase tracking-[0.2em] text-white backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {t('home.badge')}
            </span>

            <h1 className="mt-6 font-display text-[2.6rem] font-extrabold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-[4.2rem]">
              {t('home.heroL1')}
              <br />
              <span className="bg-gradient-to-r from-white via-sand-200 to-sea-300 bg-clip-text text-transparent">
                {t('home.heroL2')}
              </span>
            </h1>

            <p className="mt-6 max-w-xl font-body text-base leading-relaxed text-brand-50/90 sm:text-lg">
              {t('home.heroP')}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                to="/properties"
                className="group inline-flex items-center gap-2 rounded-2xl bg-sand-300 px-6 py-3.5 font-label text-sm font-bold text-brand-900 shadow-xl shadow-brand-950/30 transition hover:-translate-y-0.5 hover:bg-sand-200"
              >
                {t('home.explore')}
                <ArrowRight size={17} className="transition group-hover:translate-x-1" />
              </Link>
              <a
                href={telHref(settings.phone)}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-6 py-3.5 font-label text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                <Phone size={16} /> {t('home.talk')}
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 font-label text-sm text-brand-50/85">
              {[t('home.stat1'), t('home.stat2'), t('home.stat3')].map((item) => (
                <span key={item} className="flex items-center gap-2">
                  <BadgeCheck size={16} className="text-sand-300" /> {item}
                </span>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-white/95" />
      </section>

      {/* ---------- Properties ---------- */}
      <section id="homes" className="container-x relative -mt-8 pb-4 pt-10">
        <PropertySearch
          onSubmit={(filters) => {
            const query = filtersToParams(filters).toString()
            const base = filters.offer === 'rent' || filters.offer === 'rented' ? '/properties/rent' : '/properties'
            navigate(query ? `${base}?${query}` : base)
          }}
        />

        <Reveal className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-sea-600">
              {t('home.selection')}
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.6rem]">
              {t('home.sectionTitle')}
            </h2>
            <p className="mt-2 max-w-xl text-[0.95rem] text-ink/60">
              {t('home.sectionP')}
            </p>
          </div>

          <PurposeSwitch value={purpose} onChange={setPurpose} />
        </Reveal>

        {error && (
          <p className="mt-8 rounded-2xl bg-red-50 px-4 py-3 font-label text-sm text-red-700">{error}</p>
        )}

        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3">
          {loading
            ? Array.from({ length: DESKTOP_VISIBLE }).map((_, i) => (
                <div key={i} className={i >= MOBILE_VISIBLE ? 'hidden md:block' : ''}>
                  <PropertyCardSkeleton />
                </div>
              ))
            : items.map((property, index) => (
                <div
                  key={property.id}
                  className={`h-full ${index >= MOBILE_VISIBLE ? 'hidden md:block' : ''}`}
                >
                  <PropertyCard property={property} />
                </div>
              ))}
        </div>

        {!loading && items.length === 0 && !error && (
          <div className="mt-8 rounded-3xl border border-dashed border-sea-300 bg-sea-50 px-6 py-14 text-center">
            <h3 className="font-display text-xl font-bold text-ink">{t('home.noHomes')}</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink/60">
              {t('home.noHomesP')}
            </p>
            <a
              href={telHref(settings.phone)}
              className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-sand-300 px-5 py-3 font-label text-sm font-semibold text-brand-900"
            >
              <Phone size={16} /> <span className="phone-ltr">{settings.phone}</span>
            </a>
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <Link
            to={purpose === 'rent' ? '/properties/rent' : '/properties'}
            className="group inline-flex items-center gap-2 rounded-2xl bg-sand-300 px-7 py-3.5 font-label text-sm font-bold text-brand-900 shadow-lg shadow-brand-950/20 transition hover:-translate-y-0.5 hover:bg-sand-200"
          >
            {t('home.more')}
            <ArrowRight size={17} className="transition group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* ---------- Why us ---------- */}
      <section className="container-x mt-20">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: ShieldCheck, title: t('home.why1T'), text: t('home.why1X') },
            { icon: Handshake, title: t('home.why2T'), text: t('home.why2X') },
            { icon: KeyRound, title: t('home.why3T'), text: t('home.why3X') },
          ].map((card, i) => (
            <Reveal key={card.title} delay={i * 0.08}>
              <div className="group h-full rounded-[1.6rem] border border-sea-200 bg-gradient-to-b from-white to-sea-50 p-6 transition hover:border-sea-300 hover:shadow-[0_24px_50px_-40px_rgba(22,50,152,0.8)]">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-sea-500 text-white shadow-md shadow-sea-500/25">
                  <card.icon size={20} />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-ink">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">{card.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Reviews ---------- */}
      <section className="relative mt-24 overflow-hidden bg-gradient-to-b from-brand-950 via-brand-900 to-brand-950 py-20">
        <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-sea-400/25 blur-3xl" />
        <div className="container-x relative">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-sea-300">
              {t('home.reviewsKicker')}
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-[2.6rem]">
              {t('home.reviewsTitle')}
            </h2>
            <div className="mt-4 flex items-center justify-center gap-3">
              <Stars rating={5} size={18} />
              <span className="font-label text-sm text-brand-200">{t('home.reviewsRating')}</span>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review, index) => {
              const cKey = `review.${review.name}.comment`
              const rKey = `review.${review.name}.role`
              const cT = t(cKey)
              const rT = review.role ? t(rKey) : ''
              const comment = cT !== cKey ? cT : review.comment
              const role = rT && rT !== rKey ? rT : review.role
              return (
              <Reveal
                key={review.id}
                delay={index * 0.06}
                className={index === 0 ? 'lg:col-span-2' : ''}
              >
                <figure className="flex h-full flex-col rounded-[1.6rem] border border-white/10 bg-white/[0.06] p-6 backdrop-blur transition hover:border-white/25 hover:bg-white/[0.09]">
                  <Stars rating={review.rating} />
                  <blockquote className="mt-4 flex-1 text-[0.95rem] leading-relaxed text-brand-50/90">
                    “{comment}”
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-sand-300 to-sea-400 font-display text-sm font-bold text-brand-900">
                      {review.name.charAt(0)}
                    </span>
                    <span className="font-label text-sm">
                      <span className="block font-semibold text-white">{review.name}</span>
                      {role && <span className="block text-xs text-brand-200/70">{role}</span>}
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <CtaBanner
        variant="light"
        className="mt-20"
        title={t('home.ctaTitle')}
        description={t('home.ctaDesc')}
      />
    </div>
  )
}
