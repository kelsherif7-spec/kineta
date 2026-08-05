/**
 * Link resolution.
 *
 * Links are stored as a relationship + collection slug rather than a literal
 * path, so this is the single place that knows the URL shape of each content
 * type. Change a route here and every menu, button, and card follows.
 */

export type StoredLink = {
  type?: 'reference' | 'custom' | null
  label?: string | null
  url?: string | null
  newTab?: boolean | null
  appearance?: string | null
  size?: string | null
  reference?: {
    relationTo?: string
    value?: string | number | { slug?: string; id?: string | number }
  } | null
}

const PREFIXES: Record<string, string> = {
  pages: '',
  products: '/products',
  'collections': '/collections',
  posts: '/journal',
  categories: '/journal/category',
}

export const resolveLinkHref = (link: StoredLink | null | undefined): string => {
  if (!link) return '#'

  if (link.type === 'custom') {
    const url = link.url ?? '#'
    // Defence in depth: the field validator rejects these on save, but a link
    // could predate the validator or arrive via the API.
    if (/^\s*(javascript|data|vbscript):/i.test(url)) return '#'
    return url
  }

  const ref = link.reference
  if (!ref?.relationTo || !ref.value) return '#'

  const slug =
    typeof ref.value === 'object' ? ref.value.slug : undefined

  if (!slug) return '#'

  // The home page lives at the root, not at /home.
  if (ref.relationTo === 'pages' && slug === 'home') return '/'

  const prefix = PREFIXES[ref.relationTo] ?? ''
  return `${prefix}/${slug}`
}

export const isExternal = (href: string): boolean =>
  /^https?:\/\//i.test(href) && !href.startsWith(process.env.NEXT_PUBLIC_SERVER_URL ?? '§none§')

/** Absolute URL, for canonical tags, Open Graph, and the sitemap. */
export const absoluteUrl = (path: string): string => {
  const base = (process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000').replace(/\/$/, '')
  if (/^https?:\/\//i.test(path)) return path
  return `${base}${path.startsWith('/') ? path : `/${path}`}`
}

export type Crumb = { label: string; href: string }

/**
 * Breadcrumb trails. Built explicitly per page type rather than derived from
 * the URL, because /collections/running should read "Home › Shop › Running",
 * not "Home › Collections › Running" — the segment is a route detail, not a
 * place a shopper can go.
 */
export const buildBreadcrumbs = {
  page: (title: string, slug: string): Crumb[] => [
    { label: 'Home', href: '/' },
    { label: title, href: `/${slug}` },
  ],

  collection: (title: string, slug: string): Crumb[] => [
    { label: 'Home', href: '/' },
    { label: 'Shop', href: '/shop-all' },
    { label: title, href: `/collections/${slug}` },
  ],

  product: (
    product: { title: string; slug?: string | null; gender?: string | null },
    collection?: { title: string; slug?: string | null } | null,
  ): Crumb[] => {
    const crumbs: Crumb[] = [
      { label: 'Home', href: '/' },
      { label: 'Shop', href: '/shop-all' },
    ]
    if (collection?.slug) {
      crumbs.push({ label: collection.title, href: `/collections/${collection.slug}` })
    } else if (product.gender) {
      const label = product.gender.charAt(0).toUpperCase() + product.gender.slice(1)
      crumbs.push({ label, href: `/collections/${product.gender}` })
    }
    crumbs.push({ label: product.title, href: `/products/${product.slug}` })
    return crumbs
  },

  post: (title: string, slug: string, category?: { title: string; slug?: string | null } | null): Crumb[] => {
    const crumbs: Crumb[] = [
      { label: 'Home', href: '/' },
      { label: 'Journal', href: '/journal' },
    ]
    if (category?.slug) {
      crumbs.push({ label: category.title, href: `/journal/category/${category.slug}` })
    }
    crumbs.push({ label: title, href: `/journal/${slug}` })
    return crumbs
  },
}
