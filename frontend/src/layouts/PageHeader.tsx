import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../lib/i18n'

type PageHeaderProps = {
  crumb: string
  title: string
  description?: string
  blobSide?: 'left' | 'right'
  children?: ReactNode
}

export function PageHeader({ crumb, title, description, blobSide = 'left', children }: PageHeaderProps) {
  const { t } = useI18n()
  return (
    <section className="relative overflow-hidden border-b border-brand-100 bg-gradient-to-br from-brand-50 via-white to-sea-100">
      <div
        className={`pointer-events-none absolute top-0 h-64 w-64 animate-floaty rounded-full bg-sea-300/40 blur-3xl ${
          blobSide === 'left' ? '-left-16' : '-right-16 -top-16'
        }`}
      />
      <div className="container-x relative py-14 sm:py-20">
        <nav className="font-label text-xs text-ink/45">
          <Link to="/" className="hover:text-brand-700">{t('nav.home')}</Link>
          <span className="mx-2">/</span>
          <span className="text-ink/70">{crumb}</span>
        </nav>
        <h1 className="mt-4 max-w-2xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-6xl">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-xl text-[0.98rem] text-ink/60">
            {description}
          </p>
        )}
        {children}
      </div>
    </section>
  )
}
