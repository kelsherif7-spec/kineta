import type { Metadata } from 'next'
import { absoluteUrl } from './links'
import { truncate } from './format'
import type { Media } from '@/payload-types'

/**
 * Metadata resolution.
 *
 * Order of precedence, most specific first:
 *   1. What the editor typed in the SEO tab
 *   2. A sensible value derived from the document (title, excerpt, first image)
 *   3. The site-wide defaults in the `seo-defaults` global
 *
 * The point of the ladder is that a page ships valid, non-duplicate metadata
 * even when nobody opened the SEO tab — the most common real-world case.
 */

type SeoInput = {
  title?: string | null
  description?: string | null
  canonicalUrl?: string | null
  noIndex?: boolean | null
  noFollow?: boolean | null
  robotsDirectives?: string[] | null
  ogTitle?: string | null
  ogDescription?: string | null
  ogImage?: unknown
  ogType?: string | null
  twitterTitle?: string | null
  twitterDescription?: string | null
  twitterImage?: unknown
  twitterCard?: string | null
} | null | undefined

type Defaults = {
  titleTemplate?: string | null
  defaultTitle?: string | null
  defaultDescription?: string | null
  defaultOgImage?: unknown
  searchEngineVisibility?: boolean | null
}

type BuildArgs = {
  seo: SeoInput
  defaults: Defaults
  /** Derived from the document when the SEO tab is empty. */
  fallbackTitle: string
  fallbackDescription?: string | null
  fallbackImage?: unknown
  path: string
  brandName?: string
  type?: 'website' | 'article' | 'product'
  publishedTime?: string | null
  modifiedTime?: string | null
}

const imageUrl = (value: unknown): string | null => {
  if (!value || typeof value !== 'object') return null
  const media = value as Media
  // Prefer the pre-generated 1200×630 crop over the original — social
  // scrapers reject images over ~5MB and crop anything not 1.91:1 badly.
  const sized = media.sizes?.og?.url ?? media.url
  return sized ? absoluteUrl(sized) : null
}

export const buildMetadata = ({
  seo,
  defaults,
  fallbackTitle,
  fallbackDescription,
  fallbackImage,
  path,
  brandName,
  type = 'website',
  publishedTime,
  modifiedTime,
}: BuildArgs): Metadata => {
  const rawTitle = seo?.title || fallbackTitle || defaults.defaultTitle || ''

  /**
   * The "%s | BRAND" suffix is applied ONCE, by `title.template` in the root
   * layout — Next composes it automatically for every nested page. Applying it
   * here as well produced "… | KINETA | KINETA".
   *
   * The one case that must opt out is a title that already contains the brand:
   * the home page, whose default title is the full brand statement, and any page
   * where an editor typed the brand into the SEO title themselves. `absolute`
   * is Next's escape hatch for exactly that.
   */
  const brand = brandName ?? 'KINETA'
  const alreadyBranded = rawTitle.toLowerCase().includes(brand.toLowerCase())
  const title: Metadata['title'] = alreadyBranded ? { absolute: rawTitle } : rawTitle

  const description = truncate(
    seo?.description || fallbackDescription || defaults.defaultDescription || '',
    170,
  )

  const ogImg =
    imageUrl(seo?.ogImage) ?? imageUrl(fallbackImage) ?? imageUrl(defaults.defaultOgImage)
  const twitterImg = imageUrl(seo?.twitterImage) ?? ogImg

  const canonical = seo?.canonicalUrl || absoluteUrl(path)

  // A staging environment sets searchEngineVisibility=false, which must win
  // over any per-page setting — that switch exists precisely to stop a staging
  // site being indexed.
  const siteHidden = defaults.searchEngineVisibility === false
  const index = !siteHidden && !seo?.noIndex
  const follow = !siteHidden && !seo?.noFollow

  const extraDirectives = (seo?.robotsDirectives ?? []).reduce<Record<string, unknown>>(
    (acc, directive) => {
      if (directive === 'noarchive') acc.noarchive = true
      if (directive === 'nosnippet') acc.nosnippet = true
      if (directive === 'noimageindex') acc.noimageindex = true
      if (directive === 'max-snippet:-1') acc['max-snippet'] = -1
      if (directive === 'max-image-preview:large') acc['max-image-preview'] = 'large'
      return acc
    },
    {},
  )

  /**
   * Next only accepts a fixed set of Open Graph types, and `product` is not
   * among them — the product namespace was deprecated by Meta and Next's typed
   * metadata API dropped it. Storefronts now use `website` for product pages;
   * the machine-readable product data comes from Product JSON-LD instead, which
   * is what Google actually reads.
   */
  const NEXT_OG_TYPES = ['website', 'article', 'profile', 'book'] as const
  const requestedOgType = seo?.ogType ?? (type === 'product' ? 'website' : type)
  const ogType = (NEXT_OG_TYPES as readonly string[]).includes(requestedOgType)
    ? (requestedOgType as 'website' | 'article' | 'profile' | 'book')
    : 'website'

  return {
    title,
    description,
    alternates: { canonical },
    robots: {
      index,
      follow,
      googleBot: { index, follow, ...extraDirectives },
    },
    openGraph: {
      title: seo?.ogTitle || rawTitle,
      description: seo?.ogDescription || description,
      url: canonical,
      siteName: 'KINETA',
      type: ogType,
      locale: 'en_GB',
      ...(ogImg
        ? { images: [{ url: ogImg, width: 1200, height: 630, alt: seo?.ogTitle || rawTitle }] }
        : {}),
      ...(type === 'article'
        ? {
            publishedTime: publishedTime ?? undefined,
            modifiedTime: modifiedTime ?? undefined,
          }
        : {}),
    },
    twitter: {
      card: (seo?.twitterCard as 'summary' | 'summary_large_image') ?? 'summary_large_image',
      title: seo?.twitterTitle || seo?.ogTitle || rawTitle,
      description: seo?.twitterDescription || seo?.ogDescription || description,
      ...(twitterImg ? { images: [twitterImg] } : {}),
    },
  }
}

/**
 * Character-count guidance mirrored from the admin descriptions, exposed so a
 * future SEO report page can flag pages outside these bounds.
 */
export const SEO_LIMITS = {
  title: { min: 30, ideal: 55, max: 60 },
  description: { min: 70, ideal: 150, max: 160 },
} as const
