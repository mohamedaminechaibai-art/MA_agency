import { useCallback, useEffect, useState } from 'react'
import { Loader2, Pencil, Plus, Save, Trash2 } from 'lucide-react'
import { api, ApiError, mediaUrl } from '../../lib/api'
import { useSite } from '../../lib/site'
import type { SiteSettings, TeamMember } from '../../types'
import { cleanText } from '../../lib/sanitize'

const EMPTY_MEMBER = { name: '', role: '', bio: '', sort_order: '0' }

export function SiteTab() {
  const { settings: liveSettings, refresh } = useSite()
  const [settings, setSettings] = useState<SiteSettings>(liveSettings)
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [savingSettings, setSavingSettings] = useState(false)
  const [settingsMessage, setSettingsMessage] = useState('')

  const [editingId, setEditingId] = useState<number | null>(null)
  const [creating, setCreating] = useState(false)
  const [draft, setDraft] = useState(EMPTY_MEMBER)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [savingMember, setSavingMember] = useState(false)
  const [memberMessage, setMemberMessage] = useState('')

  useEffect(() => {
    setSettings(liveSettings)
  }, [liveSettings])

  const loadMembers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api<{ data: TeamMember[] }>('/admin/team', { auth: true })
      setMembers(res.data)
    } catch {
      setError('Could not load the team.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMembers()
  }, [loadMembers])

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingSettings(true)
    setSettingsMessage('')
    try {
      const res = await api<{ settings: SiteSettings }>('/admin/settings', {
        method: 'PUT',
        body: settings,
        auth: true,
      })
      setSettings(res.settings)
      refresh()
      setSettingsMessage('Saved.')
    } catch (err) {
      setSettingsMessage(err instanceof ApiError ? err.message : 'Could not save.')
    } finally {
      setSavingSettings(false)
    }
  }

  const startCreate = () => {
    setEditingId(null)
    setCreating(true)
    setDraft(EMPTY_MEMBER)
    setPhotoFile(null)
    setMemberMessage('')
  }

  const startEdit = (member: TeamMember) => {
    setCreating(false)
    setEditingId(member.id)
    setDraft({
      name: member.name,
      role: member.role ?? '',
      bio: member.bio ?? '',
      sort_order: String(member.sort_order ?? 0),
    })
    setPhotoFile(null)
    setMemberMessage('')
  }

  const cancelMember = () => {
    setCreating(false)
    setEditingId(null)
    setDraft(EMPTY_MEMBER)
    setPhotoFile(null)
  }

  const saveMember = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingMember(true)
    setMemberMessage('')
    const body = {
      name: draft.name,
      role: draft.role || null,
      bio: draft.bio || null,
      sort_order: Number(draft.sort_order || 0),
    }
    try {
      const res = creating
        ? await api<{ data: TeamMember }>('/admin/team', { body, auth: true })
        : await api<{ data: TeamMember }>(`/admin/team/${editingId}`, { method: 'PUT', body, auth: true })
      let member = res.data
      if (photoFile) {
        const form = new FormData()
        form.append('photo', photoFile)
        const photoRes = await api<{ data: TeamMember }>(`/admin/team/${member.id}/photo`, { body: form, auth: true })
        member = photoRes.data
      }
      setMembers((prev) => {
        const exists = prev.some((m) => m.id === member.id)
        return exists ? prev.map((m) => (m.id === member.id ? member : m)) : [...prev, member]
      })
      cancelMember()
      refresh()
      setMemberMessage('Saved.')
    } catch (err) {
      setMemberMessage(err instanceof ApiError ? err.message : 'Could not save.')
    } finally {
      setSavingMember(false)
    }
  }

  const removeMember = async (member: TeamMember) => {
    if (!window.confirm(`Delete ${member.name}?`)) return
    try {
      await api(`/admin/team/${member.id}`, { method: 'DELETE', auth: true })
      setMembers((prev) => prev.filter((m) => m.id !== member.id))
      refresh()
    } catch {
      setError('Could not delete this person.')
    }
  }

  return (
    <div className="space-y-8">
      {/* Contact info */}
      <div>
        <h2 className="font-display text-xl font-extrabold text-slate-900">Contact information</h2>
        <p className="font-label text-xs text-slate-500">Shown on the website and on the contact page.</p>

        {settingsMessage && (
          <p className="mt-4 rounded-xl bg-sea-50 px-3 py-2 font-label text-xs text-sea-700">{settingsMessage}</p>
        )}

        <form onSubmit={saveSettings} className="mt-5 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="font-label text-[0.7rem] font-semibold uppercase tracking-widest text-slate-500">Phone number</label>
            <input
              value={settings.phone}
              onChange={(e) => setSettings((s) => ({ ...s, phone: cleanText(e.target.value) }))}
              className="mt-1.5 w-full rounded-xl border border-sea-200 bg-white px-3 py-2.5 font-label text-sm text-slate-800 outline-none focus:border-sea-500 focus:ring-4 focus:ring-sea-100"
            />
          </div>
          <div>
            <label className="font-label text-[0.7rem] font-semibold uppercase tracking-widest text-slate-500">Email</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => setSettings((s) => ({ ...s, email: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-sea-200 bg-white px-3 py-2.5 font-label text-sm text-slate-800 outline-none focus:border-sea-500 focus:ring-4 focus:ring-sea-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-label text-[0.7rem] font-semibold uppercase tracking-widest text-slate-500">Address</label>
            <input
              value={settings.address}
              onChange={(e) => setSettings((s) => ({ ...s, address: cleanText(e.target.value) }))}
              className="mt-1.5 w-full rounded-xl border border-sea-200 bg-white px-3 py-2.5 font-label text-sm text-slate-800 outline-none focus:border-sea-500 focus:ring-4 focus:ring-sea-100"
            />
          </div>
          <div>
            <label className="font-label text-[0.7rem] font-semibold uppercase tracking-widest text-slate-500">Facebook page</label>
            <input
              value={settings.facebook ?? ''}
              onChange={(e) => setSettings((s) => ({ ...s, facebook: cleanText(e.target.value) }))}
              className="mt-1.5 w-full rounded-xl border border-sea-200 bg-white px-3 py-2.5 font-label text-sm text-slate-800 outline-none focus:border-sea-500 focus:ring-4 focus:ring-sea-100"
            />
          </div>
          <div>
            <label className="font-label text-[0.7rem] font-semibold uppercase tracking-widest text-slate-500">Instagram page</label>
            <input
              value={settings.instagram ?? ''}
              onChange={(e) => setSettings((s) => ({ ...s, instagram: cleanText(e.target.value) }))}
              className="mt-1.5 w-full rounded-xl border border-sea-200 bg-white px-3 py-2.5 font-label text-sm text-slate-800 outline-none focus:border-sea-500 focus:ring-4 focus:ring-sea-100"
            />
          </div>
          <div>
            <label className="font-label text-[0.7rem] font-semibold uppercase tracking-widest text-slate-500">TikTok page</label>
            <input
              value={settings.tiktok ?? ''}
              onChange={(e) => setSettings((s) => ({ ...s, tiktok: cleanText(e.target.value) }))}
              className="mt-1.5 w-full rounded-xl border border-sea-200 bg-white px-3 py-2.5 font-label text-sm text-slate-800 outline-none focus:border-sea-500 focus:ring-4 focus:ring-sea-100"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 rounded-xl bg-sand-300 px-5 py-2.5 font-label text-sm font-bold text-brand-900 disabled:opacity-60"
            >
              {savingSettings ? <span className="loader" /> : <Save size={15} />}
              Save contact info
            </button>
          </div>
        </form>
      </div>

      {/* Team */}
      <div className="border-t border-slate-100 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">People you will meet</h2>
            <p className="font-label text-xs text-slate-500">Shown on the About page. Add photos and details.</p>
          </div>
          <button
            onClick={startCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-sand-300 px-4 py-2 font-label text-xs font-bold text-brand-900"
          >
            <Plus size={14} /> New person
          </button>
        </div>

        {error && <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 font-label text-xs text-red-700">{error}</p>}
        {memberMessage && <p className="mt-4 rounded-xl bg-sea-50 px-3 py-2 font-label text-xs text-sea-700">{memberMessage}</p>}

        {(creating || editingId !== null) && (
          <form onSubmit={saveMember} className="mt-5 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
            <div>
              <label className="font-label text-[0.7rem] font-semibold uppercase tracking-widest text-slate-500">Name *</label>
              <input
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: cleanText(e.target.value) }))}
                required
                className="mt-1.5 w-full rounded-xl border border-sea-200 bg-white px-3 py-2.5 font-label text-sm text-slate-800 outline-none focus:border-sea-500 focus:ring-4 focus:ring-sea-100"
              />
            </div>
            <div>
              <label className="font-label text-[0.7rem] font-semibold uppercase tracking-widest text-slate-500">Role</label>
              <input
                value={draft.role}
                onChange={(e) => setDraft((d) => ({ ...d, role: cleanText(e.target.value) }))}
                placeholder="For example: Head of sales"
                className="mt-1.5 w-full rounded-xl border border-sea-200 bg-white px-3 py-2.5 font-label text-sm text-slate-800 outline-none focus:border-sea-500 focus:ring-4 focus:ring-sea-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="font-label text-[0.7rem] font-semibold uppercase tracking-widest text-slate-500">About this person</label>
              <textarea
                value={draft.bio}
                onChange={(e) => setDraft((d) => ({ ...d, bio: cleanText(e.target.value) }))}
                className="mt-1.5 min-h-20 w-full rounded-xl border border-sea-200 bg-white px-3 py-2.5 font-label text-sm text-slate-800 outline-none focus:border-sea-500 focus:ring-4 focus:ring-sea-100"
              />
            </div>
            <div>
              <label className="font-label text-[0.7rem] font-semibold uppercase tracking-widest text-slate-500">Photo</label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
                className="mt-1.5 w-full font-label text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-sand-300 file:px-3 file:py-2 file:font-label file:text-sm file:text-brand-900"
              />
            </div>
            <div>
              <label className="font-label text-[0.7rem] font-semibold uppercase tracking-widest text-slate-500">Sort order</label>
              <input
                type="number"
                value={draft.sort_order}
                onChange={(e) => setDraft((d) => ({ ...d, sort_order: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-sea-200 bg-white px-3 py-2.5 font-label text-sm text-slate-800 outline-none focus:border-sea-500 focus:ring-4 focus:ring-sea-100"
              />
            </div>
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <button
                type="submit"
                disabled={savingMember}
                className="inline-flex items-center gap-2 rounded-xl bg-sand-300 px-4 py-2 font-label text-xs font-semibold text-brand-900 disabled:opacity-50"
              >
                {savingMember ? <span className="loader" /> : <Save size={14} />}
                Save
              {savingMember && <span className="loader" />}
              </button>
              <button type="button" onClick={cancelMember} className="rounded-xl border border-slate-200 px-4 py-2 font-label text-xs text-slate-600">
                Cancel
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="mt-6 flex items-center gap-2 font-label text-sm text-slate-500">
            <Loader2 size={16} className="animate-spin" /> Loading…
          </div>
        ) : (
          <div className="mt-5 space-y-2">
            {members.map((member) => (
              <div key={member.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-100 bg-white p-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {member.photo ? (
                    <img src={mediaUrl(member.photo)} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full w-full place-items-center font-display text-lg font-bold text-slate-400">
                      {member.name.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="min-w-40 flex-1">
                  <p className="font-display text-sm font-bold text-slate-900">{member.name}</p>
                  <p className="font-label text-xs text-slate-500">
                    {member.role ?? '—'}{member.bio ? ` · ${member.bio.slice(0, 60)}` : ''}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startEdit(member)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 font-label text-xs text-slate-700"
                  >
                    <Pencil size={13} /> Edit
                  </button>
                  <button
                    onClick={() => removeMember(member)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-100 px-3 py-2 font-label text-xs text-red-600"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            ))}
            {members.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center font-label text-sm text-slate-500">
                No people yet. Add the first one.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
