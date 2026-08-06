/**
 * Product categories, as label/value pairs.
 *
 * Mirrors the `category` select on the Products collection
 * (`src/collections/Products.ts`), which remains the source of truth for the
 * field itself. Keep the two in step when adding a category.
 *
 * The list lives here rather than being derived from the values because the
 * labels are not recoverable from them: `sets` reads as "Matching sets", and
 * a shopper searching that phrase should find it.
 */
export const PRODUCT_CATEGORIES = [
  { label: 'Leggings', value: 'leggings' },
  { label: 'Sports bras', value: 'sports-bras' },
  { label: 'Training tops', value: 'training-tops' },
  { label: 'Tanks', value: 'tanks' },
  { label: 'Shorts', value: 'shorts' },
  { label: 'Joggers', value: 'joggers' },
  { label: 'Hoodies', value: 'hoodies' },
  { label: 'Jackets', value: 'jackets' },
  { label: 'Sweatshirts', value: 'sweatshirts' },
  { label: 'T-shirts', value: 't-shirts' },
  { label: 'Compression', value: 'compression' },
  { label: 'Matching sets', value: 'sets' },
  { label: 'Hats', value: 'hats' },
  { label: 'Socks', value: 'socks' },
  { label: 'Bags', value: 'bags' },
  { label: 'Accessories', value: 'accessories' },
] as const

export const CATEGORY_VALUES = PRODUCT_CATEGORIES.map((c) => c.value)

/**
 * Category values whose label or value contains the search term.
 *
 * Postgres stores a Payload `select` as an enum, and it will not apply `ilike`
 * to an enum without a cast — the query fails outright rather than returning
 * nothing. SQLite stores the same column as TEXT, so a `like` on it worked in
 * development and only ever broke in production.
 *
 * Resolving the term here and querying with `in` sidesteps that: `in` compiles
 * to an equality test the enum accepts on either adapter. It also matches the
 * human label, so "sports bra" finds `sports-bras` and "matching sets" finds
 * `sets` — neither of which a raw `like` on the stored value would have hit.
 */
export const matchCategoryValues = (term: string): string[] => {
  const needle = term.trim().toLowerCase()
  if (!needle) return []

  return PRODUCT_CATEGORIES.filter(({ label, value }) => {
    const haystack = `${label.toLowerCase()} ${value.replace(/-/g, ' ')}`
    // Match either direction so both "bra" and "sports bras for running" land.
    return haystack.includes(needle) || needle.includes(label.toLowerCase())
  }).map((c) => c.value)
}
