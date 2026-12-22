export type CategoryId = 'apparel' | 'home' | 'accessories'

export type CatalogItem = {
  sku: string
  name: string
  price: number
  category: CategoryId
}

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'apparel', label: 'Apparel' },
  { id: 'home', label: 'Home' },
  { id: 'accessories', label: 'Accessories' },
]

export const CATALOG: CatalogItem[] = [
  { sku: 'JKT-4410', name: 'Wool jacket', price: 128, category: 'apparel' },
  { sku: 'SCF-2201', name: 'Wool scarf', price: 42, category: 'apparel' },
  { sku: 'TOT-1180', name: 'Canvas tote', price: 28, category: 'apparel' },
  { sku: 'MUG-0902', name: 'Ceramic mug', price: 16, category: 'home' },
  { sku: 'THR-3304', name: 'Linen throw', price: 54, category: 'home' },
  { sku: 'CND-0711', name: 'Cedar candle', price: 18, category: 'home' },
  { sku: 'BLT-5520', name: 'Leather belt', price: 36, category: 'accessories' },
  { sku: 'WLT-6144', name: 'Card wallet', price: 24, category: 'accessories' },
  { sku: 'KEY-1008', name: 'Brass key fob', price: 12, category: 'accessories' },
]

export const TAX_RATE = 0.0825

export function money(value: number) {
  const formatted = `$${Math.abs(value).toFixed(2)}`
  return value < 0 ? `-${formatted}` : formatted
}
