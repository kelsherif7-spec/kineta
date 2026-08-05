import { absoluteUrl } from './links'
import type { Crumb } from './links'
import type { Media, Product, Post, Faq } from '@/payload-types'

/**
 * JSON-LD structured data.
 *
 * ## The one rule that matters
 * `AggregateRating` and `Review` are emitted **only** from approved rows in the
 * `reviews` collection. Testimonials never contribute. If there are no
 * approved reviews, the property is omitted entirely rather than defaulted —
 * inventing a rating is a Google policy violation that earns a manual action,
 * and in the UK/EU it is a banned practice under consumer protection law.
 *
 * The same reasoning applies to `Organization.address`: a placeholder trading
 * address is not published at all.
 */

type Json = Record<string, unknown>

const imageUrls = (images: unknown[]): string[] =>
  images
    .map((entry) => {
      const media = (entry && typeof entry === 'object' ? entry : null) as Media | null
      return media?.url ? absoluteUrl(media.url) : null
    })
    .filter((url): url is string => Boolean(url))

export const organisationSchema = (args: {
  name: string
  logo?: unknown
  sameAs?: string[]
  legalName?: string | null
  foundingYear?: number | null
  supportEmail?: string | null
  address?: string | null
  addressIsPlaceholder?: boolean | null
}): Json => {
  const logo = args.logo && typeof args.logo === 'object' ? (args.logo as Media).url : null

  return {
    '@type': 'Organization',
    '@id': `${absoluteUrl('/')}#organisation`,
    name: args.name,
    url: absoluteUrl('/'),
    ...(args.legalName ? { legalName: args.legalName } : {}),
    ...(logo ? { logo: absoluteUrl(logo) } : {}),
    ...(args.foundingYear ? { foundingDate: String(args.foundingYear) } : {}),
    ...(args.sameAs?.length ? { sameAs: args.sameAs } : {}),
    ...(args.supportEmail
      ? {
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer support',
            email: args.supportEmail,
            availableLanguage: ['English'],
          },
        }
      : {}),
    // Deliberately omitted when the address is a placeholder.
    ...(args.address && !args.addressIsPlaceholder
      ? { address: { '@type': 'PostalAddress', streetAddress: args.address } }
      : {}),
  }
}

export const websiteSchema = (name: string): Json => ({
  '@type': 'WebSite',
  '@id': `${absoluteUrl('/')}#website`,
  url: absoluteUrl('/'),
  name,
  publisher: { '@id': `${absoluteUrl('/')}#organisation` },
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${absoluteUrl('/search')}?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
})

export const breadcrumbSchema = (crumbs: Crumb[]): Json => ({
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((crumb, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: crumb.label,
    item: absoluteUrl(crumb.href),
  })),
})

type ApprovedReview = {
  rating: number
  title: string
  body: string
  authorName: string
  createdAt: string
}

export const productSchema = (
  product: Product,
  opts: {
    currency: string
    reviews?: ApprovedReview[]
  },
): Json => {
  const activeVariants = (product.variants ?? []).filter((v) => v.status === 'active')
  const prices = activeVariants.map((v) => v.price).filter((p): p is number => typeof p === 'number')
  const low = prices.length ? Math.min(...prices) : product.price
  const high = prices.length ? Math.max(...prices) : product.price

  const inStock = activeVariants.some((v) => (v.inventory ?? 0) > 0 || v.backorder)
  const availability =
    product.inventoryStatus === 'preorder'
      ? 'https://schema.org/PreOrder'
      : product.inventoryStatus === 'comingSoon'
        ? 'https://schema.org/PreOrder'
        : inStock
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock'

  const images = imageUrls((product.images ?? []).map((row) => row.image))

  const composition = (product.fabric?.composition ?? [])
    .map((c) => `${c.percentage}% ${c.material}`)
    .join(', ')

  const approved = opts.reviews ?? []
  const ratingSum = approved.reduce((sum, r) => sum + r.rating, 0)

  return {
    '@type': 'Product',
    '@id': absoluteUrl(`/products/${product.slug}#product`),
    name: product.title,
    description: product.shortDescription,
    ...(images.length ? { image: images } : {}),
    ...(composition ? { material: composition } : {}),
    ...(product.colours?.length
      ? { color: product.colours.map((c) => c.name).join(', ') }
      : {}),
    brand: { '@type': 'Brand', name: 'KINETA' },
    ...(activeVariants[0]?.sku ? { sku: activeVariants[0].sku } : {}),
    ...(activeVariants[0]?.barcode ? { gtin: activeVariants[0].barcode } : {}),
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: opts.currency,
      lowPrice: (low / 100).toFixed(2),
      highPrice: (high / 100).toFixed(2),
      offerCount: activeVariants.length || 1,
      availability,
      url: absoluteUrl(`/products/${product.slug}`),
      seller: { '@id': `${absoluteUrl('/')}#organisation` },
    },
    // Only present when genuine approved reviews exist.
    ...(approved.length > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: (ratingSum / approved.length).toFixed(1),
            reviewCount: approved.length,
            bestRating: 5,
            worstRating: 1,
          },
          review: approved.slice(0, 10).map((r) => ({
            '@type': 'Review',
            reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 1 },
            author: { '@type': 'Person', name: r.authorName },
            name: r.title,
            reviewBody: r.body,
            datePublished: r.createdAt,
          })),
        }
      : {}),
  }
}

export const articleSchema = (post: Post, authorName?: string | null): Json => {
  const image =
    post.featuredImage && typeof post.featuredImage === 'object'
      ? (post.featuredImage as Media).url
      : null

  return {
    '@type': 'BlogPosting',
    '@id': absoluteUrl(`/journal/${post.slug}#article`),
    headline: post.title,
    description: post.excerpt,
    ...(image ? { image: absoluteUrl(image) } : {}),
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: { '@type': authorName ? 'Person' : 'Organization', name: authorName ?? 'KINETA' },
    publisher: { '@id': `${absoluteUrl('/')}#organisation` },
    mainEntityOfPage: { '@type': 'WebPage', '@id': absoluteUrl(`/journal/${post.slug}`) },
    ...(post.readingMinutes ? { timeRequired: `PT${post.readingMinutes}M` } : {}),
  }
}

/**
 * FAQPage. Google requires the answer text to be visibly present on the page,
 * so this is only ever called from the FAQ accordion renderer — never
 * speculatively from page metadata.
 */
export const faqSchema = (faqs: Array<Pick<Faq, 'question'> & { answerText: string }>): Json => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: { '@type': 'Answer', text: faq.answerText },
  })),
})

export const collectionPageSchema = (args: {
  name: string
  description?: string | null
  path: string
  itemCount: number
}): Json => ({
  '@type': 'CollectionPage',
  name: args.name,
  ...(args.description ? { description: args.description } : {}),
  url: absoluteUrl(args.path),
  mainEntity: { '@type': 'ItemList', numberOfItems: args.itemCount },
})

export const contactPageSchema = (email?: string | null): Json => ({
  '@type': 'ContactPage',
  name: 'Contact KINETA',
  url: absoluteUrl('/contact'),
  ...(email
    ? { mainEntity: { '@type': 'Organization', '@id': `${absoluteUrl('/')}#organisation`, email } }
    : {}),
})

/** Wrap one or more nodes into a single @graph document. */
export const graph = (nodes: Array<Json | null | undefined>): string =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': nodes.filter(Boolean),
  })
