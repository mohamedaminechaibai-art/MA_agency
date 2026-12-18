// From Uiverse.io by mymiamo - https://uiverse.io/mymiamo/yellow-rattlesnake-26
// MIT License, Copyright (c) mymiamo (Eray Durupınar)

import { useEffect, useRef, useState } from 'react'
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

const STORAGE_KEY = 'mobile-menu-offset'
const EDGE = 14

function readSaved(): number {
  try {
    const v = Number(localStorage.getItem(STORAGE_KEY) ?? '0')
    return Number.isFinite(v) && v > 0 ? v : 0
  } catch {
    return 0
  }
}

function clampOffset(value: number, navHeight: number): number {
  const max = Math.max(0, window.innerHeight - navHeight - EDGE * 2)
  return Math.min(Math.max(0, value), max)
}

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
  const ref = useRef<HTMLElement>(null)
  const drag = useRef({ startY: 0, startOffset: 0, active: false, moved: false, id: -1 })
  const moved = useRef(false)
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    const saved = readSaved()
    const nav = ref.current
    if (nav) setOffset(clampOffset(saved, nav.offsetHeight))
    else setOffset(saved)

    const onResize = () => {
      const el = ref.current
      if (!el) return
      setOffset((o) => clampOffset(o, el.offsetHeight))
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(Math.round(offset)))
    } catch {
      // ignore storage errors
    }
  }, [offset])

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    const nav = ref.current
    if (!nav) return
    drag.current = {
      startY: e.clientY,
      startOffset: offset,
      active: true,
      moved: false,
      id: e.pointerId,
    }
    moved.current = false
    nav.setPointerCapture(e.pointerId)
    const height = nav.offsetHeight

    const onMove = (ev: PointerEvent) => {
      if (!drag.current.active || ev.pointerId !== drag.current.id) return
      const dy = drag.current.startY - ev.clientY
      if (!drag.current.moved && Math.abs(dy) < 6) return
      drag.current.moved = true
      moved.current = true
      setOffset(clampOffset(drag.current.startOffset + dy, height))
    }

    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== drag.current.id) return
      drag.current.active = false
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      if (nav.hasPointerCapture(ev.pointerId)) nav.releasePointerCapture(ev.pointerId)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  const onClickCapture = (e: React.MouseEvent<HTMLElement>) => {
    if (moved.current) {
      e.preventDefault()
      e.stopPropagation()
      moved.current = false
    }
  }

  return (
    <nav
      ref={ref}
      dir="ltr"
      onPointerDown={onPointerDown}
      onClickCapture={onClickCapture}
      style={{ transform: `translateX(-50%) translateY(-${offset}px)`, touchAction: 'none' }}
      className="uiverse-mobile-menu uiverse-mobile-menu--dock md:hidden"
      aria-label="Mobile navigation"
    >
      <MobileMenuLinks />
    </nav>
  )
}
