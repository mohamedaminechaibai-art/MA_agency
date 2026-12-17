export type Offer = 'all' | 'sale' | 'sold' | 'rent' | 'rented'

export const OFFER_OPTIONS: { value: Offer; label: string }[] = [
  { value: 'all', label: 'All types' },
  { value: 'sale', label: 'For sale' },
  { value: 'sold', label: 'Sold' },
  { value: 'rent', label: 'For rent' },
  { value: 'rented', label: 'Rented' },
]

export const BUY_OFFER_OPTIONS: { value: Offer; label: string }[] = [
  { value: 'sale', label: 'For sale' },
  { value: 'sold', label: 'Sold' },
]

export const RENT_OFFER_OPTIONS: { value: Offer; label: string }[] = [
  { value: 'rent', label: 'For rent' },
  { value: 'rented', label: 'Rented' },
]

export const PROPERTY_TYPES = [
  'Apartment',
  'House',
  'Villa',
  'Studio',
  'Loft',
  'Land',
  'Full building',
]

export const PROPERTY_CONDITIONS: { value: string; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'renovated', label: 'Renovated' },
  { value: 'good', label: 'In good condition' },
  { value: 'needs_renovation', label: 'Needs renovation' },
  { value: 'to_be_demolished', label: 'To be demolished' },
  { value: 'demolished', label: 'Demolished' },
]

export const CITY_OPTIONS = [
  'Batna',
  'Algiers',
  'Oran',
  'Constantine',
  'Annaba',
  'Setif',
  'Blida',
  'Tlemcen',
  'Bejaia',
  'Biskra',
  'Khenchela',
  'Tebessa',
]
