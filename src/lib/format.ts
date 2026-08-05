import type { Media, Product } from '@/payload-types'

/**
 * Money is stored in minor units and formatted exactly once, here.
 *
 * `Intl.NumberFormat` handles the symbol, the separator, and the symbol's
 * position per locale — hard-coding "$" + toFixed(2) breaks the moment the
 * store adds a second currency.
 */
export const formatPrice = (
  minorUnits: number | null | undefined,
  currency = 'USD',
  locale = 'en-US',
): string => {
  if (typeof minorUnits !== 'number' || Number.isNaN(minorUnits)) return ''
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    // Whole-dollar prices read better without ".00" in an activewear context,
    // but part-dollar prices must keep both decimals.
    minimumFractionDigits: minorUnits % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(minorUnits / 100)
}

export const discountPercent = (price: number, compareAt?: number | null): number | null => {
  if (!compareAt || compareAt <= price) return null
  return Math.round(((compareAt - price) / compareAt) * 100)
}

export const formatDate = (
  value: string | Date | null | undefined,
  locale = 'en-US',
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' },
): string => {
  if (!value) return ''
  const date = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(locale, options).format(date)
}

/** cm → inches, for the size-guide unit toggle. */
export const cmToInches = (cm: number): number => Math.round((cm / 2.54) * 10) / 10

export const SIZE_LABELS: Record<string, string> = {
  xxs: 'XXS',
  xs: 'XS',
  s: 'S',
  m: 'M',
  l: 'L',
  xl: 'XL',
  xxl: 'XXL',
  '3xl': '3XL',
  '4xl': '4XL',
  os: 'One size',
}

/** Sizes must sort by the garment order, never alphabetically. */
const SIZE_ORDER = ['xxs', 'xs', 's', 'm', 'l', 'xl', 'xxl', '3xl', '4xl', 'os']
export const sortSizes = (sizes: string[]): string[] =>
  [...sizes].sort((a, b) => {
    const ai = SIZE_ORDER.indexOf(a.toLowerCase())
    const bi = SIZE_ORDER.indexOf(b.toLowerCase())
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
  })

/** Narrow a possibly-unpopulated relationship to the document, or null. */
export const doc = <T>(value: T | number | string | null | undefined): T | null =>
  value && typeof value === 'object' ? (value as T) : null

/**
 * Type guard for relationship arrays.
 *
 * Payload types every relationship as `T | number` because a low `depth` leaves
 * it as an ID. Anywhere we render a related document we need the populated
 * form, and `NonNullable<typeof x>` does NOT narrow that union — it only
 * removes null. This does.
 *
 *   const related = (product.relatedProducts ?? []).filter(isPopulated)
 */
export const isPopulated = <T>(value: T | number | string | null | undefined): value is T =>
  Boolean(value) && typeof value === 'object'

export const mediaUrl = (value: unknown): string | null => {
  const m = doc<Media>(value as Media)
  return m?.url ?? null
}

export const mediaAlt = (value: unknown, fallback = ''): string => {
  const m = doc<Media>(value as Media)
  return m?.alt ?? fallback
}

/** Estimate reading time from Lexical rich-text or block content. */
export const estimateReadingMinutes = (content: unknown): number => {
  const text = JSON.stringify(content ?? '')
  const words = text.split(/\s+/).length
  return Math.max(1, Math.round(words / 220))
}

/** Truncate on a word boundary, for meta descriptions built from body copy. */
export const truncate = (input: string, max: number): string => {
  if (input.length <= max) return input
  const cut = input.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : max).trimEnd()}…`
}

/**
 * Lowest and highest active variant price, for "from $48" labels and for the
 * `priceRange` in Product structured data.
 */
export const priceRange = (product: Pick<Product, 'variants' | 'price'>) => {
  const active = (product.variants ?? []).filter((v) => v.status === 'active')
  const prices = active.map((v) => v.price).filter((p): p is number => typeof p === 'number')
  if (prices.length === 0) return { min: product.price, max: product.price, varies: false }
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  return { min, max, varies: min !== max }
}

/** Total sellable stock across every active variant. */
export const totalStock = (product: Pick<Product, 'variants'>): number =>
  (product.variants ?? [])
    .filter((v) => v.status === 'active')
    .reduce((sum, v) => sum + (v.inventory ?? 0), 0)
