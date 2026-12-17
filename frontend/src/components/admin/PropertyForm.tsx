import { useEffect, useState } from 'react'
import { Clapperboard, ImagePlus, Star, Trash2, Upload, X } from 'lucide-react'
import { api, mediaUrl } from '../../lib/api'
import type { Property } from '../../types'
import { PROPERTY_CONDITIONS, PROPERTY_TYPES } from '../../lib/propertyOptions'
import { cleanText } from '../../lib/sanitize'

export type PropertyPayload = Record<string, string | number | boolean | null>

const EMPTY = {
  title: '',
  slug: '',
  description: '',
  purpose: 'sale',
  type: 'House',
  condition: '',
  price: '',
  currency: 'USD',
  address: '',
  city: '',
  country: 'Algeria',
  latitude: '',
  longitude: '',
  bedrooms: '0',
  bathrooms: '0',
  rooms: '0',
  area: '',
  video_url: '',
  status: 'available',
  is_featured: false,
}

type FormState = typeof EMPTY

function toForm(property: Property): FormState {
  return {
    title: property.title ?? '',
    slug: property.slug ?? '',
    description: property.description ?? '',
    purpose: property.purpose,
    type: property.type ?? '',
    condition: property.condition ?? '',
    price: String(property.price ?? ''),
    currency: property.currency ?? 'USD',
    address: property.address ?? '',
    city: property.city ?? '',
    country: property.country ?? '',
    latitude: property.latitude !== null && property.latitude !== undefined ? String(property.latitude) : '',
    longitude: property.longitude !== null && property.longitude !== undefined ? String(property.longitude) : '',
    bedrooms: String(property.bedrooms ?? 0),
    bathrooms: String(property.bathrooms ?? 0),
    rooms: String(property.rooms ?? 0),
    area: String(property.area ?? ''),
    video_url: property.video_url ?? '',
    status: property.status ?? 'available',
    is_featured: property.is_featured ?? false,
  }
}

const inputClass =
  'mt-1.5 w-full rounded-xl border border-sea-200 bg-white px-3 py-2.5 font-label text-sm text-slate-800 outline-none transition focus:border-sea-500 focus:ring-4 focus:ring-sea-100'
const labelClass = 'font-label text-[0.7rem] font-semibold uppercase tracking-widest text-slate-500'

export function PropertyForm({
  property,
  onClose,
  onSaved,
}: {
  property: Property | null
  onClose: () => void
  onSaved: (property: Property) => void
}) {
  const [form, setForm] = useState<FormState>(property ? toForm(property) : EMPTY)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [uploadingVideo, setUploadingVideo] = useState(false)
  const [current, setCurrent] = useState<Property | null>(property)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    setForm(property ? toForm(property) : EMPTY)
    setCurrent(property)
    setFiles([])
    setVideoFile(null)
    setMessage('')
    setErrors({})
  }, [property])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  const payload = (): PropertyPayload => ({
    title: form.title,
    slug: form.slug || null,
    description: form.description || null,
    purpose: form.purpose,
    type: form.type || null,
    condition: form.condition || null,
    price: form.price === '' ? 0 : Number(form.price),
    currency: (form.currency || 'USD').toUpperCase(),
    address: form.address || null,
    city: form.city || null,
    country: form.country || null,
    latitude: form.latitude === '' ? null : Number(form.latitude),
    longitude: form.longitude === '' ? null : Number(form.longitude),
    bedrooms: Number(form.bedrooms || 0),
    bathrooms: Number(form.bathrooms || 0),
    rooms: Number(form.rooms || 0),
    area: form.area === '' ? 0 : Number(form.area),
    video_url: form.video_url || null,
    status: form.status,
    is_featured: Boolean(form.is_featured),
  })

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setErrors({})
    setMessage('')
    try {
      const res = current
        ? await api<{ data: Property }>(`/admin/properties/${current.id}`, { method: 'PUT', body: payload(), auth: true })
        : await api<{ data: Property }>('/admin/properties', { body: payload(), auth: true })
      setCurrent(res.data)
      onSaved(res.data)
      setMessage(current ? 'Saved.' : 'Property added. You can add photos now.')
    } catch (err) {
      const e = err as { message?: string; errors?: Record<string, string[]> }
      setErrors(e.errors ?? {})
      setMessage(e.message ?? 'Could not save.')
    } finally {
      setSaving(false)
    }
  }

  const upload = async () => {
    if (!current || files.length === 0) return
    setUploading(true)
    setMessage('')
    const body = new FormData()
    files.forEach((file) => body.append('images[]', file))
    try {
      await api(`/admin/properties/${current.id}/images`, { body, auth: true })
      const fresh = await api<{ data: Property }>(`/properties/${current.slug}`)
      setCurrent(fresh.data)
      onSaved(fresh.data)
      setFiles([])
      setMessage('Photos uploaded.')
    } catch (err) {
      setMessage((err as Error).message || 'Upload failed. Use JPG, PNG or WebP under 5 MB.')
    } finally {
      setUploading(false)
    }
  }

  const uploadVideo = async () => {
    if (!current || !videoFile) return
    setUploadingVideo(true)
    setMessage('')
    const body = new FormData()
    body.append('video', videoFile)
    try {
      await api(`/admin/properties/${current.id}/video`, { body, auth: true })
      const fresh = await api<{ data: Property }>(`/properties/${current.slug}`)
      setCurrent(fresh.data)
      onSaved(fresh.data)
      setVideoFile(null)
      setMessage('Video uploaded.')
    } catch (err) {
      setMessage((err as Error).message || 'Upload failed. Use MP4, WebM or MOV up to 100 MB.')
    } finally {
      setUploadingVideo(false)
    }
  }

  const removeVideoFile = async () => {
    if (!current) return
    try {
      await api(`/admin/properties/${current.id}/video`, { method: 'DELETE', auth: true })
      const fresh = await api<{ data: Property }>(`/properties/${current.slug}`)
      setCurrent(fresh.data)
      onSaved(fresh.data)
      setMessage('Video removed.')
    } catch {
      setMessage('Could not remove the video.')
    }
  }

  const removeImage = async (imageId: number) => {
    if (!current) return
    try {
      await api(`/admin/properties/${current.id}/images/${imageId}`, { method: 'DELETE', auth: true })
      const fresh = await api<{ data: Property }>(`/properties/${current.slug}`)
      setCurrent(fresh.data)
      onSaved(fresh.data)
    } catch {
      setMessage('Could not remove the photo.')
    }
  }

  const setCover = async (imageId: number) => {
    if (!current) return
    try {
      await api(`/admin/properties/${current.id}/cover`, { body: { image_id: imageId }, auth: true })
      const fresh = await api<{ data: Property }>(`/properties/${current.slug}`)
      setCurrent(fresh.data)
      onSaved(fresh.data)
    } catch {
      setMessage('Could not set the cover photo.')
    }
  }

  const fieldError = (key: string) => errors[key]?.[0]

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6">
      <div className="my-4 w-full max-w-4xl rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              {current ? 'Edit property' : 'New property'}
            </h2>
            <p className="mt-1 font-label text-xs text-slate-500">
              Fields marked with * are needed. Photos can be added after the first save.
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={save} className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass}>Title *</label>
            <input
              className={inputClass}
              value={form.title}
              onChange={(e) => set('title', cleanText(e.target.value))}
              placeholder="Blue Horizon Family Villa"
              required
            />
            {fieldError('title') && <p className="mt-1 font-label text-xs text-red-600">{fieldError('title')}</p>}
          </div>

          <div>
            <label className={labelClass}>Offer *</label>
            <select className={inputClass} value={form.purpose} onChange={(e) => set('purpose', e.target.value)}>
              <option value="sale">For sale</option>
              <option value="rent">For rent</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Type</label>
            <select className={inputClass} value={form.type} onChange={(e) => set('type', e.target.value)}>
              <option value="">Not set</option>
              {PROPERTY_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
              {form.type && !PROPERTY_TYPES.includes(form.type) && (
                <option value={form.type}>{form.type}</option>
              )}
            </select>
          </div>

          <div>
            <label className={labelClass}>Condition</label>
            <select className={inputClass} value={form.condition} onChange={(e) => set('condition', e.target.value)}>
              <option value="">Not set</option>
              {PROPERTY_CONDITIONS.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Price *</label>
            <input
              className={inputClass}
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => set('price', e.target.value)}
              required
            />
            {fieldError('price') && <p className="mt-1 font-label text-xs text-red-600">{fieldError('price')}</p>}
          </div>

          <div>
            <label className={labelClass}>Currency</label>
            <input className={inputClass} value={form.currency} maxLength={3} onChange={(e) => set('currency', cleanText(e.target.value))} />
          </div>

          <div>
            <label className={labelClass}>Bedrooms</label>
            <input className={inputClass} type="number" min="0" value={form.bedrooms} onChange={(e) => set('bedrooms', e.target.value)} />
          </div>

          <div>
            <label className={labelClass}>Bathrooms</label>
            <input className={inputClass} type="number" min="0" value={form.bathrooms} onChange={(e) => set('bathrooms', e.target.value)} />
          </div>

          <div>
            <label className={labelClass}>Rooms inside</label>
            <input className={inputClass} type="number" min="0" value={form.rooms} onChange={(e) => set('rooms', e.target.value)} />
          </div>

          <div>
            <label className={labelClass}>Full space (m²)</label>
            <input className={inputClass} type="number" min="0" step="0.01" value={form.area} onChange={(e) => set('area', e.target.value)} />
          </div>

          <div>
            <label className={labelClass}>Address</label>
            <input className={inputClass} value={form.address} onChange={(e) => set('address', cleanText(e.target.value))} />
          </div>

          <div>
            <label className={labelClass}>City</label>
            <input className={inputClass} value={form.city} onChange={(e) => set('city', cleanText(e.target.value))} />
          </div>

          <div>
            <label className={labelClass}>Country</label>
            <input className={inputClass} value={form.country} onChange={(e) => set('country', cleanText(e.target.value))} />
          </div>

          <div>
            <label className={labelClass}>Status</label>
            <select className={inputClass} value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="available">Available</option>
              <option value="sold">Sold</option>
              <option value="rented">Rented</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Map latitude</label>
            <input
              className={inputClass}
              value={form.latitude}
              onChange={(e) => set('latitude', e.target.value)}
              placeholder="33.5731"
            />
            {fieldError('latitude') && <p className="mt-1 font-label text-xs text-red-600">{fieldError('latitude')}</p>}
          </div>

          <div>
            <label className={labelClass}>Map longitude</label>
            <input
              className={inputClass}
              value={form.longitude}
              onChange={(e) => set('longitude', e.target.value)}
              placeholder="-7.5898"
            />
            {fieldError('longitude') && <p className="mt-1 font-label text-xs text-red-600">{fieldError('longitude')}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Video link (YouTube)</label>
            <input
              className={inputClass}
              value={form.video_url}
              onChange={(e) => set('video_url', cleanText(e.target.value))}
              placeholder="https://www.youtube.com/watch?v=…"
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Description</label>
            <textarea
              className={`${inputClass} min-h-28`}
              value={form.description}
              onChange={(e) => set('description', cleanText(e.target.value))}
              placeholder="Tell families what makes this home special."
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Custom link (slug, optional)</label>
            <input
              className={inputClass}
              value={form.slug}
              onChange={(e) => set('slug', cleanText(e.target.value))}
              placeholder="auto from the title"
            />
            {fieldError('slug') && <p className="mt-1 font-label text-xs text-red-600">{fieldError('slug')}</p>}
          </div>

          <label className="flex items-center gap-2 sm:col-span-2">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => set('is_featured', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-600"
            />
            <span className="font-label text-sm text-slate-600">Show this home first on the home page</span>
          </label>

          {message && <p className="font-label text-sm text-sea-700 sm:col-span-2">{message}</p>}

          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-sand-300 px-5 py-2.5 font-label text-sm font-bold text-brand-900 disabled:opacity-60"
            >
              {saving && <span className="loader" />}
              {current ? 'Save changes' : 'Add property'}
            </button>
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-2.5 font-label text-sm text-slate-600">
              Close
            </button>
          </div>
        </form>

        {current && (
          <div className="mt-7 border-t border-slate-100 pt-5">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <ImagePlus size={16} /> Photos
            </h3>
            <p className="mt-1 font-label text-xs text-slate-500">JPG, PNG or WebP. Up to 5 MB each. A star sets the cover photo.</p>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
                className="font-label text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-sand-300 file:px-3 file:py-2 file:font-label file:text-sm file:text-brand-900"
              />
              <button
                type="button"
                onClick={upload}
                disabled={files.length === 0 || uploading}
                className="inline-flex items-center gap-2 rounded-xl bg-sand-300 px-4 py-2 font-label text-xs font-semibold text-brand-900 disabled:opacity-40"
              >
                {uploading ? <span className="loader" /> : <Upload size={14} />}
                Upload {files.length > 0 ? `(${files.length})` : ''}
              </button>
              {uploading && <span className="loader" />}
            </div>

            {current.images && current.images.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {current.images.map((image) => {
                  const isCover = current.cover_image === image.url || (!current.cover_image && current.images[0]?.id === image.id)
                  return (
                    <div key={image.id} className="group relative overflow-hidden rounded-xl border border-slate-200">
                      <img src={mediaUrl(image.url)} alt="" className="aspect-square w-full object-cover" />
                      <div className="absolute inset-x-0 bottom-0 flex justify-between bg-slate-950/60 p-1 opacity-0 transition group-hover:opacity-100">
                        <button type="button" onClick={() => setCover(image.id)} title="Set as cover" className="rounded p-1 text-white/80 hover:text-white">
                          <Star size={14} className={isCover ? 'fill-amber-400 text-amber-400' : ''} />
                        </button>
                        <button type="button" onClick={() => removeImage(image.id)} title="Remove" className="rounded p-1 text-white/80 hover:text-red-300">
                          <Trash2 size={14} />
                        </button>
                      </div>
                      {isCover && <span className="absolute left-1 top-1 rounded bg-amber-400 px-1.5 py-0.5 font-label text-[0.6rem] font-bold text-slate-900">Cover</span>}
                    </div>
                  )
                })}
              </div>
            )}

            <div className="mt-6 border-t border-slate-100 pt-4">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <Clapperboard size={16} /> Video from device
              </h3>
              <p className="mt-1 font-label text-xs text-slate-500">
                MP4, WebM, MOV or OGG. Up to 100 MB. Shown on the page when no YouTube link is set.
              </p>

              {current.video_file && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <video
                    src={mediaUrl(current.video_file)}
                    controls
                    className="h-28 w-48 rounded-xl bg-slate-900 object-cover"
                  />
                  <button
                    type="button"
                    onClick={removeVideoFile}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 font-label text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={14} /> Remove video
                  </button>
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/ogg"
                  onChange={(e) => setVideoFile(e.target.files?.[0] ?? null)}
                  className="font-label text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-sand-300 file:px-3 file:py-2 file:font-label file:text-sm file:text-brand-900"
                />
                <button
                  type="button"
                  onClick={uploadVideo}
                  disabled={!videoFile || uploadingVideo}
                  className="inline-flex items-center gap-2 rounded-xl bg-sand-300 px-4 py-2 font-label text-xs font-semibold text-brand-900 disabled:opacity-40"
                >
                  {uploadingVideo ? <span className="loader" /> : <Upload size={14} />}
                  {current.video_file ? 'Replace video' : 'Upload video'}
                {uploadingVideo && <span className="loader" />}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
