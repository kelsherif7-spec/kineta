import type { Where } from 'payload'
import { getPayloadClient } from './payload'
import { SORT_OPTIONS } from './sort'
import type { Collection } from '@/payload-types'

/**
 * Product listing query.
 *
 * Filters arrive as URL search params rather than client state, which is a
 * deliberate choice: a filtered view is then shareable, bookmarkable, works
 * with the back button, and — because filtering happens on the server — the
 * page ships no filtering JavaScript at all.
 *
 * Every param is treated as untrusted. Values are matched against known-good
 * lists before reaching the query, so a crafted URL cannot express an arbitrary
 * `Where` clause.
 */

export { SORT_OPTIONS } from './sort'

const VALID = {
  gender: ['women', 'men', 'unisex'],
  activity: ['running', 'training', 'yoga', 'studio', 'recovery', 'outdoor', 'everyday'],
  size: ['xxs', 'xs', 's', 'm', 'l', 'xl', 'xxl', '3xl', '4xl', 'os'],
  fit: ['compressive', 'second-skin', 'regular', 'relaxed', 'oversized'],
  category: [
    'leggings', 'sports-bras', 'training-tops', 'tanks', 'shorts', 'joggers', 'hoodies',
    'jackets', 'sweatshirts', 't-shirts', 'compression', 'sets', 'hats', 'socks', 'bags',
    'accessories',
  ],
  availability: ['inStock', 'preorder'],
} as const

type FilterKey = keyof typeof VALID

export type SearchParams = Record<string, string | string[] | undefined>

/** Read a repeatable param and keep only values on the allow-list. */
const readList = (params: SearchParams, key: FilterKey): string[] => {
  const raw = params[key]
  if (!raw) return []
  const values = Array.isArray(raw) ? raw : raw.split(',')
  const allowed = VALID[key] as readonly string[]
  return values.map((v) => v.trim()).filter((v) => allowed.includes(v))
}

const readNumber = (params: SearchParams, key: string): number | null => {
  const raw = params[key]
  const value = Number(Array.isArray(raw) ? raw[0] : raw)
  return Number.isFinite(value) && value >= 0 ? value : null
}

export type ActiveFilters = {
  gender: string[]
  activity: string[]
  size: string[]
  fit: string[]
  category: string[]
  availability: string[]
  colour: string[]
  minPrice: number | null
  maxPrice: number | null
  onSale: boolean
  sort: string
  page: number
}

export const parseFilters = (params: SearchParams, defaultSort = 'popular'): ActiveFilters => {
  const colourRaw = params.colour
  const colours = (Array.isArray(colourRaw) ? colourRaw : colourRaw ? [colourRaw] : [])
    // Colour names are editor-defined, so they cannot be allow-listed. Length
    // and character class are constrained instead.
    .map((c) => c.trim())
    .filter((c) => c.length > 0 && c.length <= 40 && /^[\w\s-]+$/.test(c))

  const sortParam = Array.isArray(params.sort) ? params.sort[0] : params.sort
  const sort = SORT_OPTIONS.some((o) => o.value === sortParam) ? sortParam! : defaultSort

  return {
    gender: readList(params, 'gender'),
    activity: readList(params, 'activity'),
    size: readList(params, 'size'),
    fit: readList(params, 'fit'),
    category: readList(params, 'category'),
    availability: readList(params, 'availability'),
    colour: colours,
    minPrice: readNumber(params, 'minPrice'),
    maxPrice: readNumber(params, 'maxPrice'),
    onSale: params.sale === '1' || params.sale === 'true',
    sort,
    page: Math.max(1, readNumber(params, 'page') ?? 1),
  }
}

export const countActiveFilters = (filters: ActiveFilters): number =>
  filters.gender.length +
  filters.activity.length +
  filters.size.length +
  filters.fit.length +
  filters.category.length +
  filters.availability.length +
  filters.colour.length +
  (filters.minPrice !== null || filters.maxPrice !== null ? 1 : 0) +
  (filters.onSale ? 1 : 0)

/** Turn a collection's membership rule into a `Where` clause. */
const collectionWhere = (collection: Collection): Where[] => {
  const clauses: Where[] = []

  if (collection.membership !== 'rule') {
    clauses.push({ collections: { in: [collection.id] } })
  }

  if (collection.membership !== 'manual' && collection.rules) {
    const rule = collection.rules
    const ruleClauses: Where[] = []

    if (rule.gender?.length) ruleClauses.push({ gender: { in: rule.gender } })
    if (rule.activities?.length) ruleClauses.push({ activities: { in: rule.activities } })
    if (rule.tags?.length) ruleClauses.push({ tags: { in: rule.tags } })
    if (rule.onSaleOnly) ruleClauses.push({ onSale: { equals: true } })
    if (rule.newerThanDays) {
      const cutoff = new Date(Date.now() - rule.newerThanDays * 86_400_000).toISOString()
      ruleClauses.push({ publishedAt: { greater_than: cutoff } })
    }

    if (ruleClauses.length > 0) {
      const ruleWhere: Where = { and: ruleClauses }
      // "Both" means assigned OR matching the rule — a union, since either
      // route is a legitimate way for a product to belong.
      if (collection.membership === 'both') {
        return [{ or: [{ collections: { in: [collection.id] } }, ruleWhere] }]
      }
      return [ruleWhere]
    }
  }

  return clauses
}

export const queryProducts = async (args: {
  filters: ActiveFilters
  collection?: Collection | null
  perPage?: number
  searchTerm?: string
}) => {
  const { filters, collection, perPage = 24, searchTerm } = args
  const payload = await getPayloadClient()

  const clauses: Where[] = [{ _status: { equals: 'published' } }]

  if (collection) clauses.push(...collectionWhere(collection))

  if (filters.gender.length) clauses.push({ gender: { in: filters.gender } })
  if (filters.activity.length) clauses.push({ activities: { in: filters.activity } })
  if (filters.category.length) clauses.push({ category: { in: filters.category } })
  if (filters.size.length) clauses.push({ sizes: { in: filters.size } })
  if (filters.fit.length) clauses.push({ 'fit.type': { in: filters.fit } })
  if (filters.colour.length) clauses.push({ 'colours.name': { in: filters.colour } })
  if (filters.onSale) clauses.push({ onSale: { equals: true } })

  if (filters.availability.length) {
    clauses.push({ inventoryStatus: { in: filters.availability } })
  }

  // Prices are in pence internally but expressed in whole units in the URL,
  // because /collections/running?minPrice=40 is what a person would type.
  if (filters.minPrice !== null) clauses.push({ price: { greater_than_equal: filters.minPrice * 100 } })
  if (filters.maxPrice !== null) clauses.push({ price: { less_than_equal: filters.maxPrice * 100 } })

  if (searchTerm) {
    clauses.push({
      or: [
        { title: { like: searchTerm } },
        { shortDescription: { like: searchTerm } },
        { tags: { like: searchTerm } },
      ],
    })
  }

  const sortValue =
    SORT_OPTIONS.find((o) => o.value === filters.sort)?.sort ??
    collection?.defaultSort ??
    '-salesRank'

  return payload.find({
    collection: 'products',
    where: { and: clauses },
    sort: sortValue,
    limit: perPage,
    page: filters.page,
    depth: 1,
  })
}

/**
 * Facet values available for the current result set.
 *
 * Derived from the products actually in scope rather than from the global list,
 * so a shopper is never offered a filter that would return nothing.
 */
export const buildFacets = async (collection?: Collection | null) => {
  const payload = await getPayloadClient()
  const clauses: Where[] = [{ _status: { equals: 'published' } }]
  if (collection) clauses.push(...collectionWhere(collection))

  const result = await payload.find({
    collection: 'products',
    where: { and: clauses },
    limit: 500,
    depth: 0,
    pagination: false,
  })

  const colours = new Map<string, string>()
  const sizes = new Set<string>()
  const categories = new Set<string>()
  const activities = new Set<string>()
  const fits = new Set<string>()
  const genders = new Set<string>()
  let minPrice = Number.POSITIVE_INFINITY
  let maxPrice = 0

  for (const product of result.docs) {
    for (const colour of product.colours ?? []) colours.set(colour.name, colour.hex)
    for (const size of product.sizes ?? []) sizes.add(size)
    for (const activity of product.activities ?? []) activities.add(activity)
    if (product.category) categories.add(product.category)
    if (product.fit?.type) fits.add(product.fit.type)
    if (product.gender) genders.add(product.gender)
    if (typeof product.price === 'number') {
      minPrice = Math.min(minPrice, product.price)
      maxPrice = Math.max(maxPrice, product.price)
    }
  }

  return {
    colours: [...colours.entries()].map(([name, hex]) => ({ name, hex })).sort((a, b) => a.name.localeCompare(b.name)),
    sizes: [...sizes],
    categories: [...categories].sort(),
    activities: [...activities].sort(),
    fits: [...fits].sort(),
    genders: [...genders].sort(),
    priceRange: {
      min: Number.isFinite(minPrice) ? Math.floor(minPrice / 100) : 0,
      max: Math.ceil(maxPrice / 100),
    },
    total: result.totalDocs,
  }
}
