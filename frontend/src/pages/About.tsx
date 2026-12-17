import { Award, Mail, MapPin, Phone, Quote, ShieldCheck, Users } from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { CtaBanner } from '../layouts/CtaBanner'
import { telHref, useSite } from '../lib/site'
import type { TeamMember } from '../types'
import { useI18n } from '../lib/i18n'

export default function About() {
  const { settings, team } = useSite()
  const { t } = useI18n()
  const FACTS = [
    { value: '2014', label: t('about.fact1') },
    { value: '10+', label: t('about.fact2') },
    { value: '850+', label: t('about.fact3') },
    { value: '4.9/5', label: t('about.fact4') },
  ]
  return (
    <div>
      {/* Full screen team photo */}
      <section className="relative isolate flex min-h-[88vh] items-end overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-950 via-brand-600 to-sea-900" />
        <img
          src="/images/team.jpg"
          alt={t('about.altTeam')}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-95"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950/95 via-brand-950/55 to-brand-900/35" />
        <div className="pointer-events-none absolute -right-20 top-16 h-72 w-72 animate-drift rounded-full bg-sea-400/30 blur-3xl" />

        <div className="container-x relative pb-16 pt-32 sm:pb-24">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-label text-[0.7rem] uppercase tracking-[0.2em] text-white backdrop-blur">
              <Users size={13} /> {t('about.team')}
            </span>
            <h1 className="mt-6 max-w-3xl font-display text-[2.6rem] font-extrabold leading-[1.03] tracking-tight text-white sm:text-6xl lg:text-[4.6rem]">
              {t('about.title')}
            </h1>
            <p className="mt-5 max-w-2xl font-body text-base leading-relaxed text-white/85 sm:text-lg">
              {t('about.p')}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Facts */}
      <section className="container-x -mt-10 relative z-10">
        <Reveal>
          <div className="grid grid-cols-2 gap-3 rounded-[1.6rem] border border-sea-200 bg-white p-5 shadow-[0_30px_70px_-50px_rgba(22,50,152,0.9)] sm:grid-cols-4 sm:p-6">
            {FACTS.map((fact) => (
              <div key={fact.label} className="text-center">
                <p className="font-display text-2xl font-extrabold tracking-tight text-brand-700 sm:text-3xl">
                  {fact.value}
                </p>
                <p className="mt-1 font-label text-[0.7rem] uppercase tracking-widest text-ink/45">{fact.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Story */}
      <section className="container-x mt-20 grid gap-12 lg:grid-cols-[1.2fr_1fr]">
        <Reveal>
          <p className="font-label text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-sea-600">
            {t('about.storyKicker')}
          </p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.6rem]">
            {t('about.storyTitle')}
          </h2>
          <div className="mt-5 space-y-4 text-[0.98rem] leading-relaxed text-ink/70">
            <p>
              {t('about.story1')}
            </p>
            <p>
              {t('about.story2')}
            </p>
            <p>
              {t('about.story3')}
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              { icon: ShieldCheck, title: t('about.badge1T'), text: t('about.badge1X') },
              { icon: Award, title: t('about.badge2T'), text: t('about.badge2X') },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-sea-200 bg-sea-50 p-4">
                <item.icon size={18} className="text-sea-600" />
                <h3 className="mt-2 font-display text-base font-bold text-ink">{item.title}</h3>
                <p className="mt-1 text-sm text-ink/60">{item.text}</p>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="rounded-[1.6rem] border border-sea-200 bg-gradient-to-b from-sea-50 to-white p-6">
            <Quote size={28} className="text-sea-400" />
            <p className="mt-3 font-display text-lg font-semibold leading-snug text-ink">
              {t('about.quote')}
            </p>
            <p className="mt-3 font-label text-sm text-ink/55">{t('about.quoteBy')}</p>

            <div className="mt-6 space-y-3 border-t border-sea-200 pt-5 font-label text-sm">
              <a href={telHref(settings.phone)} className="flex items-center gap-2 text-ink/70 hover:text-brand-700">
                <Phone size={15} className="text-sea-600" /> <span className="phone-ltr">{settings.phone}</span>
              </a>
              <a href={`mailto:${settings.email}`} className="flex items-center gap-2 text-ink/70 hover:text-brand-700">
                <Mail size={15} className="text-sea-600" /> {settings.email}
              </a>
              <p className="flex items-center gap-2 text-ink/70">
                <MapPin size={15} className="text-sea-600" /> {settings.address}
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Team */}
      <section className="container-x mt-20">
        <Reveal>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[2.4rem]">
            {t('about.peopleTitle')}
          </h2>
          <p className="mt-2 max-w-xl text-[0.95rem] text-ink/60">
            {t('about.peopleP')}
          </p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((person: TeamMember, i) => {
            const rKey = `team.${person.name}.role`
            const bKey = `team.${person.name}.bio`
            const rT = person.role ? t(rKey) : ''
            const bT = person.bio ? t(bKey) : ''
            const role = rT && rT !== rKey ? rT : person.role
            const bio = bT && bT !== bKey ? bT : person.bio
            return (
            <Reveal key={person.id} delay={i * 0.06}>
              <div className="h-full rounded-[1.4rem] border border-sea-200 bg-white p-5 transition hover:-translate-y-1 hover:border-sea-300 hover:shadow-[0_24px_50px_-40px_rgba(22,50,152,0.8)]">
                {person.photo ? (
                  <img
                    src={person.photo}
                    alt={person.name}
                    className="h-12 w-12 rounded-2xl object-cover"
                  />
                ) : (
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-sea-400 to-brand-600 font-display text-lg font-bold text-white">
                    {person.name.charAt(0)}
                  </span>
                )}
                <h3 className="mt-4 font-display text-base font-bold text-ink">{person.name}</h3>
                {role && (
                  <p className="font-label text-xs uppercase tracking-widest text-sea-600">{role}</p>
                )}
                {bio && <p className="mt-2 text-sm leading-relaxed text-ink/60">{bio}</p>}
              </div>
            </Reveal>
            )
          })}
        </div>
      </section>

      <CtaBanner
        variant="dark"
        className="mt-16"
        title={t('about.ctaTitle')}
        description={t('about.ctaDesc')}
      />
    </div>
  )
}
