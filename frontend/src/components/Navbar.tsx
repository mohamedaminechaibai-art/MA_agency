import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Logo } from './Logo'
import { MobileMenu, MobileMenuLinks, NAV_LINKS } from './MobileMenu'
import { LanguageSelect } from './LanguageSelect'
import { useSite } from '../lib/site'
import { useI18n } from '../lib/i18n'

const WHATSAPP_PATH =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z'

export function Navbar() {
  const { settings } = useSite()
  const { t } = useI18n()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `relative inline-flex items-center gap-1.5 font-label text-[0.95rem] transition-colors ${
      isActive ? 'text-brand-700' : 'text-ink/75 hover:text-brand-600'
    } after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:rounded-full after:bg-sea-500 after:transition-all after:duration-300 ${
      isActive ? 'after:w-full' : 'after:w-0 hover:after:w-full'
    }`

  return (
    <>
      {/* dir="ltr" keeps the header layout the same in Arabic (translate only, no mirror) */}
      <header dir="ltr" className="sticky top-0 z-50 hidden h-[76px] md:block">
        <div className={`nav-shell ${scrolled ? 'uiverse-mobile-menu nav-shell--pill' : ''}`}>
          <div
            className={`container-x flex h-full w-full items-center justify-between gap-4 transition-all duration-300 ${
              scrolled ? 'pointer-events-none -translate-y-2 scale-95 opacity-0' : 'opacity-100'
            }`}
          >
            <Logo />

            <nav className="hidden items-center gap-6 md:flex">
              {NAV_LINKS.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
                  <link.icon size={16} aria-hidden="true" />
                  {t(link.labelKey)}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2 sm:gap-3">
              <LanguageSelect />
              <a
                href={`https://wa.me/${settings.phone.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="group flex flex-col items-center gap-1"
              >
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#25D366] text-white shadow-lg shadow-[#25D366]/40 transition group-hover:scale-105 sm:h-10 sm:w-10">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-current">
                    <path d={WHATSAPP_PATH} />
                  </svg>
                </span>
                <span className="flex items-center gap-1.5 font-label text-[0.56rem] uppercase tracking-[0.12em] text-brand-600 sm:text-[0.62rem] sm:tracking-[0.14em]">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  </span>
                  {t('nav.answering')}
                </span>
              </a>
            </div>
          </div>

          <nav
            aria-label="Navigation"
            className={`absolute inset-2 flex items-center justify-center gap-2 transition-all duration-300 ${
              scrolled ? 'opacity-100 delay-150' : 'pointer-events-none translate-y-2 scale-95 opacity-0'
            }`}
          >
            <MobileMenuLinks />
          </nav>
        </div>
      </header>
      <div dir="ltr" className="fixed right-3 top-3 z-50 md:hidden">
        <LanguageSelect className="shadow-md shadow-brand-950/15" />
      </div>
      <MobileMenu />
    </>
  )
}
