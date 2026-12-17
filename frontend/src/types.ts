export type Purpose = 'sale' | 'rent'

export type PropertyImage = {
  id: number
  url: string
}

export type Property = {
  id: number
  title: string
  slug: string
  description: string | null
  purpose: Purpose
  type: string | null
  condition: string | null
  price: number | string
  currency: string
  address: string | null
  city: string | null
  country: string | null
  latitude: number | string | null
  longitude: number | string | null
  bedrooms: number
  bathrooms: number
  rooms: number
  area: number
  video_url: string | null
  video_file: string | null
  cover_image: string | null
  status: 'available' | 'sold' | 'rented'
  is_featured: boolean
  images: PropertyImage[]
  created_at?: string
}

export type SiteSettings = {
  phone: string
  email: string
  address: string
  facebook?: string
  instagram?: string
  tiktok?: string
}

export type TeamMember = {
  id: number
  name: string
  role: string | null
  bio: string | null
  photo: string | null
  sort_order: number
}

export type SiteData = {
  settings: SiteSettings
  team: TeamMember[]
}

export type Testimonial = {
  id: number
  name: string
  role: string | null
  rating: number
  comment: string
}

export type Inquiry = {
  id: number
  name: string
  phone: string
  property_id: number | null
  property_title: string | null
  status: 'new' | 'contacted' | 'closed'
  created_at: string
}

export type ApiList<T> = {
  data: T[]
  meta?: { total: number; current_page: number; last_page: number }
  links?: unknown
}

export type Paginated<T> = {
  data: T[]
  current_page: number
  last_page: number
  total: number
}
