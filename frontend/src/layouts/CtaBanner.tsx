import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { useI18n } from '../lib/i18n'

type CtaBannerProps = {
  variant: 'light' | 'dark'
  title: string
  description: string
  className?: string
}

export function CtaBanner({ variant, title, description, className = '' }: CtaBannerProps) {
  const { t } = useI18n()
  if (variant === 'dark') {
    return (
      <section className={`container-x ${className}`}>
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-5 rounded-[2rem] bg-gradient-to-br from-brand-900 to-brand-700 p-8 sm:p-12 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                {title}
              </h2>
              <p className="mt-2 text-sm text-brand-100/80">{description}</p>
            </div>
            <Link
              to="/contact"
              className="rounded-2xl bg-sand-300 px-6 py-3.5 font-label text-sm font-bold text-brand-900 transition hover:bg-sand-200"
            >
              {t('common.contactUs')}
            </Link>
          </div>
        </Reveal>
      </section>
    )
  }

  return (
    <section className={`container-x ${className}`}>
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-50 via-white to-sea-100 p-8 ring-1 ring-sea-200 sm:p-12">
          <div className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full bg-sea-300/50 blur-2xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {title}
              </h2>
              <p className="mt-2 max-w-xl text-[0.95rem] text-ink/60">
                {description}
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-sand-300 px-6 py-3.5 font-label text-sm font-bold text-brand-900 transition hover:bg-sand-200"
            >
              {t('common.contactUs')} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
