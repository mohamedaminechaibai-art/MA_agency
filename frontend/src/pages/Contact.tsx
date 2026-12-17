import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react'
import { api, ApiError } from '../lib/api'
import type { Property } from '../types'
import { Reveal } from '../components/Reveal'
import { PageHeader } from '../layouts/PageHeader'
import { telHref, useSite } from '../lib/site'
import { useI18n } from '../lib/i18n'
import { cleanText } from '../lib/sanitize'

export default function Contact() {
  const { settings } = useSite()
  const { t } = useI18n()
  const [params] = useSearchParams()
  const preselected = params.get('property') ?? ''
  const [properties, setProperties] = useState<Property[]>([])
  const [form, setForm] = useState({ name: '', phone: '', property_id: '' })
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [message, setMessage] = useState('')

  useEffect(() => {
    Promise.all([
      api<{ data: Property[] }>('/properties?purpose=sale&limit=48'),
      api<{ data: Property[] }>('/properties?purpose=rent&limit=48'),
    ])
      .then(([sale, rent]) => {
        const all = [...sale.data, ...rent.data]
        setProperties(all)
        const match = all.find((p) => p.slug === preselected)
        if (match) setForm((f) => ({ ...f, property_id: String(match.id) }))
      })
      .catch(() => setProperties([]))
  }, [preselected])

  const selected = useMemo(
    () => properties.find((p) => String(p.id) === form.property_id),
    [properties, form.property_id],
  )

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('sending')
    setErrors({})
    setMessage('')

    try {
      const res = await api<{ message: string }>('/inquiries', {
        body: {
          name: form.name.trim(),
          phone: form.phone.trim(),
          property_id: form.property_id ? Number(form.property_id) : null,
        },
      })
      setMessage(res.message)
      setStatus('done')
      setForm({ name: '', phone: '', property_id: '' })
    } catch (err) {
      setStatus('idle')
      if (err instanceof ApiError) {
        setErrors(err.errors ?? {})
        setMessage(err.message)
      } else {
        setMessage(t('contact.error'))
      }
    }
  }

  const fieldError = (key: string) => errors[key]?.[0]

  return (
    <div>
      <PageHeader
        crumb={t('contact.crumb')}
        title={t('contact.title')}
        description={t('contact.desc')}
      />

      <section className="container-x grid gap-8 py-12 lg:grid-cols-[1.2fr_1fr]">
        <Reveal>
          <div className="rounded-[1.8rem] border border-sea-200 bg-white p-6 shadow-[0_30px_70px_-55px_rgba(22,50,152,0.9)] sm:p-8">
            {status === 'done' ? (
              <div className="flex flex-col items-center py-10 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 size={32} />
                </span>
                <h2 className="mt-5 font-display text-2xl font-extrabold text-ink">{t('contact.thanks')}</h2>
                <p className="mt-2 max-w-sm text-sm text-ink/60">
                  {message || t('contact.thanksP')}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStatus('idle')}
                    className="rounded-2xl border border-sea-300 px-5 py-3 font-label text-sm font-semibold text-brand-800"
                  >
                    {t('contact.sendAnother')}
                  </button>
                  <Link
                    to="/properties"
                    className="rounded-2xl bg-sand-300 px-5 py-3 font-label text-sm font-bold text-brand-900"
                  >
                    {t('contact.seeMore')}
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-5" noValidate>
                <div>
                  <label htmlFor="name" className="font-label text-[0.72rem] font-semibold uppercase tracking-widest text-ink/55">
                    {t('contact.name')}
                  </label>
                  <input
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: cleanText(e.target.value) }))}
                    placeholder={t('contact.namePh')}
                    autoComplete="name"
                    required
                    className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 font-label text-sm text-ink outline-none transition placeholder:text-ink/30 focus:ring-4 ${
                      fieldError('name')
                        ? 'border-red-300 focus:border-red-400 focus:ring-red-50'
                        : 'border-sea-200 focus:border-sea-500 focus:ring-sea-100'
                    }`}
                  />
                  {fieldError('name') && <p className="mt-1.5 font-label text-xs text-red-600">{fieldError('name')}</p>}
                </div>

                <div>
                  <label htmlFor="phone" className="font-label text-[0.72rem] font-semibold uppercase tracking-widest text-ink/55">
                    {t('contact.phone')}
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: cleanText(e.target.value) }))}
                    placeholder="+213 6 00 00 00 00"
                    autoComplete="tel"
                    required
                    className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 font-label text-sm text-ink outline-none transition placeholder:text-ink/30 focus:ring-4 ${
                      fieldError('phone')
                        ? 'border-red-300 focus:border-red-400 focus:ring-red-50'
                        : 'border-sea-200 focus:border-sea-500 focus:ring-sea-100'
                    }`}
                  />
                  {fieldError('phone') && <p className="mt-1.5 font-label text-xs text-red-600">{fieldError('phone')}</p>}
                </div>

                <div>
                  <label htmlFor="property" className="font-label text-[0.72rem] font-semibold uppercase tracking-widest text-ink/55">
                    {t('contact.home')}
                  </label>
                  <select
                    id="property"
                    name="property"
                    value={form.property_id}
                    onChange={(e) => setForm((f) => ({ ...f, property_id: e.target.value }))}
                    className="mt-2 w-full rounded-2xl border border-sea-200 bg-white px-4 py-3 font-label text-sm text-ink outline-none transition focus:border-sea-500 focus:ring-4 focus:ring-sea-100"
                  >
                    <option value="">{t('contact.noHome')}</option>
                    {properties.map((property) => (
                      <option key={property.id} value={property.id}>
                        {property.title} — {property.city ?? ''}
                      </option>
                    ))}
                  </select>
                  {selected && (
                    <p className="mt-2 font-label text-xs text-sea-700">
                      {t('contact.chosen', { title: selected.title, offer: selected.purpose === 'rent' ? t('common.forRent') : t('common.forSale') })}
                    </p>
                  )}
                </div>

                {message && (
                  <p className="rounded-2xl bg-red-50 px-4 py-3 font-label text-sm text-red-700">{message}</p>
                )}

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sand-300 px-6 py-4 font-label text-sm font-bold text-brand-900 shadow-lg shadow-brand-950/20 transition hover:-translate-y-0.5 hover:bg-sand-200 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send size={16} />
                  {status === 'sending' ? t('contact.sending') : t('contact.send')}
                </button>
                <p className="text-center font-label text-[0.7rem] text-ink/40">
                  {t('contact.privacy')}
                </p>
              </form>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="space-y-4">
            <div className="rounded-[1.6rem] bg-gradient-to-br from-brand-800 to-sea-700 p-6 text-white">
              <h2 className="font-display text-xl font-bold">{t('contact.callNow')}</h2>
              <p className="mt-1 text-sm text-brand-100/80">{t('contact.callP')}</p>
              <a href={telHref(settings.phone)} className="mt-5 flex items-center gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur transition hover:bg-white/15">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-sand-300 text-brand-900">
                  <Phone size={18} />
                </span>
                <span>
                  <span className="phone-ltr font-display text-lg font-bold">{settings.phone}</span>
                  <span className="flex items-center gap-1.5 font-label text-[0.68rem] uppercase tracking-widest text-brand-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> {t('contact.answering')}
                  </span>
                </span>
              </a>
            </div>

            <div className="space-y-3 rounded-[1.6rem] border border-sea-200 bg-white p-6 font-label text-sm">
              <a href={`mailto:${settings.email}`} className="flex items-center gap-3 text-ink/70 hover:text-brand-700">
                <Mail size={16} className="text-sea-600" /> {settings.email}
              </a>
              <p className="flex items-center gap-3 text-ink/70">
                <MapPin size={16} className="text-sea-600" /> {settings.address}
              </p>
              <p className="flex items-center gap-3 text-ink/70">
                <Clock size={16} className="text-sea-600" /> {t('contact.clock')}
              </p>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
