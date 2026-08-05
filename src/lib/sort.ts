/**
 * Sort options for product listings.
 *
 * Deliberately in their own module rather than in `productQuery.ts`. The filter
 * UI is a client component and needs this list, but `productQuery.ts` imports
 * the Payload client — so importing the two together would pull the entire
 * server-side database layer into the browser bundle.
 *
 * Anything shared between a client component and a server-only module belongs
 * in a file like this one.
 */
export const SORT_OPTIONS = [
  { label: 'Most popular', value: 'popular', sort: '-salesRank' },
  { label: 'Newest', value: 'newest', sort: '-publishedAt' },
  { label: 'Price: low to high', value: 'price-asc', sort: 'price' },
  { label: 'Price: high to low', value: 'price-desc', sort: '-price' },
  { label: 'A–Z', value: 'name', sort: 'title' },
] as const

export type SortValue = (typeof SORT_OPTIONS)[number]['value']
