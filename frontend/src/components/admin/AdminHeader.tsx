import { Link } from 'react-router-dom'
import { ExternalLink, LogOut } from 'lucide-react'

type AdminHeaderProps = {
  authed: boolean
  onLogout: () => void
}

export function AdminHeader({ authed, onLogout }: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-900/10 bg-brand-950 text-white shadow-[0_12px_40px_-24px_rgba(22,50,152,0.9)]">
      <div className="container-x flex h-16 items-center justify-between gap-3">
        <Link to="/admin" className="flex items-center gap-3" aria-label="Admin panel home">
          <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-white">
            <img src="/logo.webp" alt="MA Real Estate logo" className="h-full w-full object-contain" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-base font-extrabold tracking-tight">Admin panel</span>
            <span className="block font-label text-[0.65rem] uppercase tracking-[0.24em] text-brand-100/80">
              MA point Home
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 font-label text-xs font-semibold text-white transition hover:bg-white/15"
          >
            <ExternalLink size={14} /> View website
          </Link>
          {authed && (
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sand-300 px-3 py-2 font-label text-xs font-bold text-brand-900 transition hover:bg-sand-200"
            >
              <LogOut size={14} /> Sign out
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
