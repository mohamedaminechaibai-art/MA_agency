// From Uiverse.io by mymiamo - https://uiverse.io/mymiamo/yellow-rattlesnake-26
// MIT License, Copyright (c) mymiamo (Eray Durupınar)

import { NavLink } from 'react-router-dom'
import { Building2, Home, Info, KeyRound, Phone } from 'lucide-react'
import { useI18n } from '../lib/i18n'

export const NAV_LINKS = [
  { to: '/', labelKey: 'nav.home', icon: Home, end: true },
  { to: '/about', labelKey: 'nav.about', icon: Info },
  { to: '/properties', labelKey: 'nav.buy', icon: Building2, end: true },
  { to: '/properties/rent', labelKey: 'nav.rent', icon: KeyRound },
  { to: '/contact', labelKey: 'nav.contact', icon: Phone },
]

export function MobileMenuLinks() {
  const { t } = useI18n()
  return (
    <>
      {NAV_LINKS.map(({ to, labelKey, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => (isActive ? 'active' : undefined)}
        >
          <Icon aria-hidden="true" />
          <span>{t(labelKey)}</span>
        </NavLink>
      ))}
    </>
  )
}

export function MobileMenu() {
  return (
    <nav dir="ltr" className="uiverse-mobile-menu uiverse-mobile-menu--dock md:hidden" aria-label="Mobile navigation">
      <MobileMenuLinks />
    </nav>
  )
}
