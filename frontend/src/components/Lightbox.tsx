import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Download, Loader2, Minus, Plus, RotateCcw, X } from 'lucide-react'
import { useI18n } from '../lib/i18n'

type LightboxProps = {
  photos: string[]
  index: number
  title?: string
  onIndexChange: (index: number) => void
  onClose: () => void
}

const MIN_ZOOM = 1
const MAX_ZOOM = 5

const clampZoom = (value: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(value * 100) / 100))

function distance(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function Lightbox({ photos, index, title, onIndexChange, onClose }: LightboxProps) {
  const { t } = useI18n()
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ startX: number; startY: number; ox: number; oy: number } | null>(null)
  const pointersRef = useRef(new Map<number, { x: number; y: number }>())
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null)

  const src = photos[index]
  const total = photos.length

  const reset = () => {
    setZoom(1)
    setOffset({ x: 0, y: 0 })
    dragRef.current = null
    setDragging(false)
  }

  const go = (step: number) => {
    if (total < 2) return
    onIndexChange((index + step + total) % total)
  }

  useEffect(() => {
    reset()
    pointersRef.current.clear()
    pinchRef.current = null
    setImageLoaded(false)
  }, [index])

  useEffect(() => {
    if (zoom === 1) {
      setOffset({ x: 0, y: 0 })
      dragRef.current = null
      setDragging(false)
    }
  }, [zoom])

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === '+' || e.key === '=') setZoom((z) => clampZoom(z + 0.5))
      else if (e.key === '-') setZoom((z) => clampZoom(z - 0.5))
      else if (e.key === '0') reset()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    const el = overlayRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15
      setZoom((z) => clampZoom(z * factor))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  if (!src) return null

  const download = async () => {
    setDownloading(true)
    try {
      const res = await fetch(src)
      if (!res.ok) throw new Error('download failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const typeExt: Record<string, string> = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
        'image/gif': 'gif',
        'image/avif': 'avif',
      }
      const fromUrl = src.split('?')[0].match(/\.([a-zA-Z0-9]+)$/)?.[1]?.toLowerCase()
      const ext = typeExt[blob.type] ?? fromUrl ?? 'jpg'
      const base =
        (title ?? 'property')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || 'property'
      const link = document.createElement('a')
      link.href = url
      link.download = `${base}-${index + 1}.${ext}`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1500)
    } catch {
      window.open(src, '_blank', 'noopener,noreferrer')
    } finally {
      setDownloading(false)
    }
  }

  const onPointerDown = (e: React.PointerEvent<HTMLImageElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointersRef.current.size === 2) {
      const [a, b] = Array.from(pointersRef.current.values())
      pinchRef.current = { dist: distance(a, b) || 1, zoom }
      dragRef.current = null
      setDragging(false)
    } else if (zoom > 1) {
      dragRef.current = { startX: e.clientX, startY: e.clientY, ox: offset.x, oy: offset.y }
      setDragging(true)
    }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLImageElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })

    if (pointersRef.current.size === 2 && pinchRef.current) {
      const [a, b] = Array.from(pointersRef.current.values())
      const next = clampZoom(pinchRef.current.zoom * (distance(a, b) / pinchRef.current.dist))
      setZoom(next)
      return
    }

    const drag = dragRef.current
    if (!drag || pointersRef.current.size !== 1) return
    const limitX = 700 * (zoom - 1)
    const limitY = 500 * (zoom - 1)
    setOffset({
      x: Math.max(-limitX, Math.min(limitX, drag.ox + (e.clientX - drag.startX))),
      y: Math.max(-limitY, Math.min(limitY, drag.oy + (e.clientY - drag.startY))),
    })
  }

  const onPointerUp = (e: React.PointerEvent<HTMLImageElement>) => {
    pointersRef.current.delete(e.pointerId)
    if (pointersRef.current.size < 2) pinchRef.current = null
    dragRef.current = null
    setDragging(false)
  }

  const onDoubleClick = () => {
    if (zoom > 1) reset()
    else setZoom(2)
  }

  return createPortal(
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Photo viewer${title ? ` for ${title}` : ''}`}
      className="fixed inset-0 z-[100] flex flex-col bg-brand-950/95 text-white backdrop-blur-sm"
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="truncate font-label text-sm font-semibold">{title ?? t('lb.photo')}</p>
          <p className="font-label text-xs text-white/60">
            {index + 1} / {total}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={download}
            disabled={downloading}
            className="inline-flex items-center gap-2 rounded-xl bg-sand-300 px-3.5 py-2 font-label text-sm font-semibold text-brand-900 transition hover:bg-sand-200 disabled:opacity-60"
            title="Download this photo"
          >
            {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            <span className="hidden sm:inline">{t('lb.download')}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo viewer"
            className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-3 pb-3 sm:px-16">
        {total > 1 && (
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous photo"
            className="absolute left-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/25 sm:left-4"
          >
            <ChevronLeft size={22} />
          </button>
        )}

        {!imageLoaded && <span className="loader absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />}
        <img
          src={src}
          alt={title ?? 'Property photo'}
          onLoad={() => setImageLoaded(true)}
          draggable={false}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={onDoubleClick}
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
            touchAction: 'none',
          }}
          className={`max-h-full max-w-full select-none object-contain will-change-transform ${
            dragging ? 'cursor-grabbing' : zoom > 1 ? 'cursor-grab' : 'cursor-zoom-in'
          } ${dragging ? '' : 'transition-transform duration-150'}`}
        />

        {total > 1 && (
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next photo"
            className="absolute right-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/25 sm:right-4"
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 px-4 pb-5">
        <button
          type="button"
          onClick={() => setZoom((z) => clampZoom(z - 0.5))}
          disabled={zoom <= MIN_ZOOM}
          aria-label="Zoom out"
          className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 transition hover:bg-white/20 disabled:opacity-40"
        >
          <Minus size={18} />
        </button>
        <span className="min-w-[4.2rem] rounded-xl bg-white/10 px-3 py-2 text-center font-label text-sm">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setZoom((z) => clampZoom(z + 0.5))}
          disabled={zoom >= MAX_ZOOM}
          aria-label="Zoom in"
          className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 transition hover:bg-white/20 disabled:opacity-40"
        >
          <Plus size={18} />
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/10 px-3.5 font-label text-sm transition hover:bg-white/20"
          title="Reset zoom"
        >
          <RotateCcw size={15} /> {t('lb.reset')}
        </button>
        <p className="hidden w-full text-center font-label text-xs text-white/45 sm:block">
          {t('lb.hint')}
        </p>
      </div>
    </div>,
    document.body,
  )
}
