import { Link } from 'react-router-dom'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="MA point Home — home page">
      <span className="relative grid h-24 w-24 shrink-0 place-items-center overflow-hidden">
        <img
          src="/logo.webp"
          alt="MA Real Estate logo"
          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
        />
      </span>
      <span className="leading-none">
        <span className={`block font-display text-[1.15rem] font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
          MA<span className="text-sea-500">point</span>
        </span>
        <span className={`block font-label text-[0.68rem] uppercase tracking-[0.34em] ${light ? 'text-brand-100' : 'text-sea-600'}`}>
          Home
        </span>
      </span>
    </Link>
  )
}
