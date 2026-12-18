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

type DockPos = 'top' | 'bottom'
const STORAGE_KEY = 'mobile-menu-pos'
const EDGE = 14

function readSaved(): DockPos {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'top' ? 'top' : 'bottom'
  } catch {
    return 'bottom'
  }
}

function maxOffset(navHeight: number): number {
  return Math.max(0, window.innerHeight - navHeight - EDGE * 2)
}

function clampOffset(value: number, navHeight: number): number {
  return Math.min(Math.max(0, value), maxOffset(navHeight))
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
  const offsetRef = useRef(0)
  const [pos, setPos] = useState<DockPos>(readSaved)
  const [offset, setOffsetState] = useState(0)
  const [dragging, setDragging] = useState(false)

  const setOffset = (value: number) => {
    offsetRef.current = value
    setOffsetState(value)
  }

  const snapOffset = (p: DockPos, navHeight: number) => (p === 'top' ? maxOffset(navHeight) : 0)

  useEffect(() => {
    const nav = ref.current
    const height = nav?.offsetHeight ?? 0
    setOffset(snapOffset(pos, height))

    const onResize = () => {
      const el = ref.current
      if (!el) return
      if (drag.current.active) {
        setOffset(clampOffset(offsetRef.current, el.offsetHeight))
      } else {
        setOffset(snapOffset(pos, el.offsetHeight))
      }
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [pos])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, pos)
    } catch {
      // ignore storage errors
    }
  }, [pos])

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    const nav = ref.current
    if (!nav) return
    drag.current = {
      startY: e.clientY,
      startOffset: offsetRef.current,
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
      if (!drag.current.moved) {
        drag.current.moved = true
        moved.current = true
        setDragging(true)
      }
      setOffset(clampOffset(drag.current.startOffset + dy, height))
    }

    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== drag.current.id) return
      drag.current.active = false
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      if (nav.hasPointerCapture(ev.pointerId)) nav.releasePointerCapture(ev.pointerId)
      if (drag.current.moved) {
        const max = maxOffset(height)
        const target: DockPos = offsetRef.current >= max / 2 ? 'top' : 'bottom'
        setDragging(false)
        setPos(target)
        setOffset(snapOffset(target, height))
      }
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
      style={{
        transform: `translateX(-50%) translateY(-${offset}px)`,
        touchAction: 'none',
        transition: dragging ? 'none' : 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
      className="uiverse-mobile-menu uiverse-mobile-menu--dock md:hidden"
      aria-label="Mobile navigation"
    >
      <MobileMenuLinks />
    </nav>
  )
}
