import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2, Loader2, MessageSquare, Pencil, Phone, Plus, RefreshCw, Trash2, Users,
} from 'lucide-react'
import { api, ApiError, getToken, mediaUrl, setToken } from '../lib/api'
import type { Inquiry, Property, Testimonial } from '../types'
import { PropertyForm } from '../components/admin/PropertyForm'
import { SiteTab } from '../components/admin/SiteTab'
import { AdminHeader } from '../components/admin/AdminHeader'
import { Stars } from '../components/Stars'
import { formatPrice, purposeLabel } from '../lib/format'
import { cleanText } from '../lib/sanitize'

/* ------------------------------------------------------------------ */
/* Login                                                               */
/* ------------------------------------------------------------------ */
function Login({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = await api<{ token: string }>('/admin/login', { body: { email, password } })
      setToken(res.token)
      onDone()
    } catch (err) {
      setError(err instanceof ApiError ? err.errors?.email?.[0] ?? err.message : 'Could not sign in.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container-x flex min-h-[70vh] items-center justify-center py-16">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-sea-200 bg-white p-7 shadow-[0_30px_80px_-60px_rgba(22,50,152,0.9)]">
        <h1 className="font-display text-2xl font-extrabold text-ink">Admin sign in</h1>
        <p className="mt-1 font-label text-xs text-ink/50">
          Send SMS / call support if you do not have an account.
        </p>

        <label className="mt-6 block font-label text-[0.7rem] font-semibold uppercase tracking-widest text-ink/50">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(cleanText(e.target.value))}
          autoComplete="username"
          required
          className="mt-2 w-full rounded-2xl border border-sea-200 px-4 py-3 font-label text-sm outline-none focus:border-sea-500 focus:ring-4 focus:ring-sea-100"
        />

        <label className="mt-4 block font-label text-[0.7rem] font-semibold uppercase tracking-widest text-ink/50">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(cleanText(e.target.value))}
          autoComplete="current-password"
          required
          className="mt-2 w-full rounded-2xl border border-sea-200 px-4 py-3 font-label text-sm outline-none focus:border-sea-500 focus:ring-4 focus:ring-sea-100"
        />

        {error && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 font-label text-xs text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-sand-300 px-5 py-3.5 font-label text-sm font-bold text-brand-900 disabled:opacity-60"
        >
          {busy && <Loader2 size={16} className="animate-spin" />} Sign in
        </button>
        <Link to="/" className="mt-4 block text-center font-label text-xs text-ink/40 hover:text-brand-700">
          Back to the website
        </Link>
      </form>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Properties tab                                                      */
/* ------------------------------------------------------------------ */
function PropertiesTab() {
  const [items, setItems] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<Property | null>(null)
  const [creating, setCreating] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api<{ data: Property[] }>('/admin/properties?limit=100', { auth: true })
      setItems(res.data)
    } catch (err) {
      setError(err instanceof ApiError && err.status === 401 ? 'Your session ended. Please sign in again.' : 'Could not load properties.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const upsert = (property: Property) =>
    setItems((prev) => {
      const exists = prev.some((p) => p.id === property.id)
      return exists ? prev.map((p) => (p.id === property.id ? property : p)) : [property, ...prev]
    })

  const remove = async (property: Property) => {
    if (!window.confirm(`Delete "${property.title}"? It will be hidden from the website.`)) return
    try {
      await api(`/admin/properties/${property.id}`, { method: 'DELETE', auth: true })
      setItems((prev) => prev.filter((p) => p.id !== property.id))
    } catch {
      setError('Could not delete this property.')
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-slate-900">Properties</h2>
          <p className="font-label text-xs text-slate-500">{items.length} item(s). The website shows available homes only.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 font-label text-xs text-slate-600">
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            onClick={() => setCreating(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-sand-300 px-4 py-2 font-label text-xs font-bold text-brand-900"
          >
            <Plus size={14} /> New property
          </button>
        </div>
      </div>

      {error && <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 font-label text-xs text-red-700">{error}</p>}

      {loading ? (
        <div className="mt-6 flex items-center gap-2 font-label text-sm text-slate-500">
          <Loader2 size={16} className="animate-spin" /> Loading…
        </div>
      ) : (
        <div className="mt-5 space-y-2">
          {items.map((property) => (
            <div key={property.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-100 bg-white p-3">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                {property.cover_image ? (
                  <img src={mediaUrl(property.cover_image)} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center font-label text-[0.6rem] text-slate-400">No photo</div>
                )}
              </div>
              <div className="min-w-40 flex-1">
                <p className="font-display text-sm font-bold text-slate-900">{property.title}</p>
                <p className="font-label text-xs text-slate-500">
                  {purposeLabel(property.purpose)} · {formatPrice(property)} · {property.city || '—'}
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  <span className={`rounded-full px-2 py-0.5 font-label text-[0.6rem] font-bold uppercase tracking-wider ${
                    property.status === 'available' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                  }`}>{property.status}</span>
                  {property.images.length > 0 && (
                    <span className="rounded-full bg-sea-50 px-2 py-0.5 font-label text-[0.6rem] font-bold uppercase tracking-wider text-sea-700">
                      {property.images.length} photo(s)
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditing(property)} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 font-label text-xs text-slate-700">
                  <Pencil size={13} /> Edit
                </button>
                <button onClick={() => remove(property)} className="inline-flex items-center gap-1.5 rounded-xl border border-red-100 px-3 py-2 font-label text-xs text-red-600">
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
          {items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center font-label text-sm text-slate-500">
              No properties yet. Use "New property" to add the first one.
            </div>
          )}
        </div>
      )}

      {(creating || editing) && (
        <PropertyForm
          property={editing}
          onClose={() => {
            setCreating(false)
            setEditing(null)
          }}
          onSaved={upsert}
        />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Requests tab                                                        */
/* ------------------------------------------------------------------ */
function RequestsTab() {
  const [items, setItems] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api<{ data: Inquiry[] }>('/admin/inquiries', { auth: true })
      setItems(res.data)
      setError('')
    } catch {
      setError('Could not load the requests.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const setStatus = async (inquiry: Inquiry, status: Inquiry['status']) => {
    try {
      await api(`/admin/inquiries/${inquiry.id}`, { method: 'PATCH', body: { status }, auth: true })
      setItems((prev) => prev.map((i) => (i.id === inquiry.id ? { ...i, status } : i)))
    } catch {
      setError('Could not update the request.')
    }
  }

  const remove = async (inquiry: Inquiry) => {
    if (!window.confirm(`Delete the request from ${inquiry.name}?`)) return
    try {
      await api(`/admin/inquiries/${inquiry.id}`, { method: 'DELETE', auth: true })
      setItems((prev) => prev.filter((i) => i.id !== inquiry.id))
    } catch {
      setError('Could not delete the request.')
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-slate-900">Client requests</h2>
          <p className="font-label text-xs text-slate-500">Name, number and the home they chose.</p>
        </div>
        <button onClick={load} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 font-label text-xs text-slate-600">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {error && <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 font-label text-xs text-red-700">{error}</p>}

      {loading ? (
        <div className="mt-6 flex items-center gap-2 font-label text-sm text-slate-500">
          <Loader2 size={16} className="animate-spin" /> Loading…
        </div>
      ) : (
        <div className="mt-5 space-y-6">
          {([
            { status: 'new' as const, label: 'New', empty: 'No new requests.', tone: 'border-slate-200 bg-white' },
            { status: 'contacted' as const, label: 'Contacted', empty: 'No contacted requests.', tone: 'border-amber-200 bg-amber-50' },
            { status: 'closed' as const, label: 'Closed', empty: 'No closed requests.', tone: 'border-emerald-200 bg-emerald-50' },
          ]).map((section) => {
            const list = items.filter((i) => i.status === section.status)
            return (
              <div key={section.status}>
                <h3 className="font-display text-sm font-bold uppercase tracking-[0.18em] text-slate-700">{section.label}</h3>
                <div className="mt-2 space-y-2">
                  {list.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center font-label text-xs text-slate-500">
                      {section.empty}
                    </div>
                  )}
                  {list.map((inquiry) => (
                    <div key={inquiry.id} className={`flex flex-wrap items-center gap-3 rounded-2xl border p-4 ${section.tone}`}>
                      <div className="min-w-40 flex-1">
                        <p className="font-display text-sm font-bold text-slate-900">{inquiry.name}</p>
                        <a href={`tel:${inquiry.phone}`} className="flex items-center gap-1.5 font-label text-sm text-brand-700">
                          <Phone size={13} /> {inquiry.phone}
                        </a>
                        <p className="mt-1 font-label text-xs text-slate-500">
                          {inquiry.property_title ?? 'No property chosen'} · {new Date(inquiry.created_at).toLocaleString()}
                        </p>
                      </div>
                      <select
                        value={inquiry.status}
                        onChange={(e) => setStatus(inquiry, e.target.value as Inquiry['status'])}
                        className="rounded-xl border border-slate-200 px-3 py-2 font-label text-xs text-slate-700"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed</option>
                      </select>
                      <button onClick={() => remove(inquiry)} className="rounded-xl border border-red-100 p-2 text-red-600">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Comments tab                                                        */
/* ------------------------------------------------------------------ */
function CommentsTab() {
  const [items, setItems] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState({ name: '', role: '', comment: '', rating: 5 })
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api<{ data: Testimonial[] }>('/admin/testimonials', { auth: true })
      setItems(res.data)
    } catch {
      setError('Could not load the comments.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const add = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await api<{ data: Testimonial }>('/admin/testimonials', {
        body: { ...draft, is_published: true },
        auth: true,
      })
      setItems((prev) => [...prev, res.data])
      setDraft({ name: '', role: '', comment: '', rating: 5 })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not add the comment.')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (item: Testimonial) => {
    if (!window.confirm(`Delete the comment from ${item.name}?`)) return
    try {
      await api(`/admin/testimonials/${item.id}`, { method: 'DELETE', auth: true })
      setItems((prev) => prev.filter((i) => i.id !== item.id))
    } catch {
      setError('Could not delete the comment.')
    }
  }

  return (
    <div>
      <h2 className="font-display text-xl font-extrabold text-slate-900">Client comments</h2>
      <p className="font-label text-xs text-slate-500">The website shows the five newest published comments.</p>

      {error && <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 font-label text-xs text-red-700">{error}</p>}

      <form onSubmit={add} className="mt-5 grid gap-3 rounded-2xl border border-slate-100 bg-white p-4 sm:grid-cols-2">
        <input
          value={draft.name}
          onChange={(e) => setDraft((d) => ({ ...d, name: cleanText(e.target.value) }))}
          placeholder="Client name"
          required
          className="rounded-xl border border-slate-200 px-3 py-2.5 font-label text-sm"
        />
        <input
          value={draft.role}
          onChange={(e) => setDraft((d) => ({ ...d, role: cleanText(e.target.value) }))}
          placeholder="For example: bought a villa"
          className="rounded-xl border border-slate-200 px-3 py-2.5 font-label text-sm"
        />
        <textarea
          value={draft.comment}
          onChange={(e) => setDraft((d) => ({ ...d, comment: cleanText(e.target.value) }))}
          placeholder="The comment"
          required
          className="rounded-xl border border-slate-200 px-3 py-2.5 font-label text-sm sm:col-span-2"
        />
        <div className="flex items-center gap-2 sm:col-span-2">
          <label className="font-label text-xs text-slate-500">Stars</label>
          <select
            value={draft.rating}
            onChange={(e) => setDraft((d) => ({ ...d, rating: Number(e.target.value) }))}
            className="rounded-xl border border-slate-200 px-3 py-1.5 font-label text-xs"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <button
            type="submit"
            disabled={busy}
            className="ml-auto rounded-xl bg-sand-300 px-4 py-2 font-label text-xs font-semibold text-brand-900 disabled:opacity-50"
          >
            Add comment
          </button>
        </div>
      </form>

      {loading ? (
        <div className="mt-6 flex items-center gap-2 font-label text-sm text-slate-500">
          <Loader2 size={16} className="animate-spin" /> Loading…
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-white p-4">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-display text-sm font-bold text-slate-900">{item.name}</p>
                  <Stars rating={item.rating} size={12} />
                </div>
                <p className="mt-1 text-sm text-slate-600">{item.comment}</p>
              </div>
              <button onClick={() => remove(item)} className="rounded-xl border border-red-100 p-2 text-red-600">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function Admin() {
  const [authed, setAuthed] = useState(Boolean(getToken()))
  const [tab, setTab] = useState<'properties' | 'requests' | 'comments' | 'site'>('properties')

  const logout = async () => {
    try {
      await api('/admin/logout', { method: 'POST', auth: true })
    } catch {
      /* token may be expired already */
    }
    setToken(null)
    setAuthed(false)
  }

  if (!authed) {
    return (
      <div className="min-h-screen bg-slate-50/70">
        <AdminHeader authed={false} onLogout={logout} />
        <Login onDone={() => setAuthed(true)} />
      </div>
    )
  }

  const tabs = [
    { key: 'properties' as const, label: 'Properties', icon: Building2 },
    { key: 'requests' as const, label: 'Requests', icon: Users },
    { key: 'comments' as const, label: 'Comments', icon: MessageSquare },
    { key: 'site' as const, label: 'Site & team', icon: Users },
  ]

  return (
    <div className="min-h-screen bg-slate-50/70">
      <AdminHeader authed onLogout={logout} />
      <div className="container-x py-10">
        <div className="flex gap-1 rounded-2xl border border-slate-100 bg-white p-1">
          {tabs.map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 font-label text-xs font-semibold transition ${
                tab === item.key ? 'bg-brand-600 text-white' : 'text-slate-500 hover:bg-sea-50'
              }`}
            >
              <item.icon size={14} /> {item.label}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-4 sm:p-6">
          {tab === 'properties' && <PropertiesTab />}
          {tab === 'requests' && <RequestsTab />}
          {tab === 'comments' && <CommentsTab />}
          {tab === 'site' && <SiteTab />}
        </div>
      </div>
    </div>
  )
}
