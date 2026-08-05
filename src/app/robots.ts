import type { MetadataRoute } from 'next'
import { getSeoDefaults } from '@/lib/payload'
import { absoluteUrl } from '@/lib/links'

/**
 * robots.txt.
 *
 * `Disallow` here controls *crawling*, not indexing — a blocked URL can still
 * appear in results if something links to it. Pages that must stay out of the
 * index carry a `noindex` meta tag instead (search, faceted listings); the
 * entries below are for URLs that would waste crawl budget or expose the back
 * office.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await getSeoDefaults()

  // The staging kill switch. Blocking everything AND emitting a site-wide
  // noindex (see the root layout) is belt and braces — either alone has a
  // known failure mode.
  if (seo?.searchEngineVisibility === false) {
    return {
      rules: [{ userAgent: '*', disallow: '/' }],
    }
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/api/',
          '/search', // Thin, infinite, and duplicates the listings.
          '/*?*sort=', // Sorted views are the same products in another order.
          '/*?*page=', // Handled via rel=next/prev and self-canonicals.
          '/*?*colour=',
          '/*?*size=',
          '/*?*gender=',
          '/*?*activity=',
          '/*?*fit=',
          '/*?*category=',
          '/*?*availability=',
          '/*?*minPrice=',
          '/*?*maxPrice=',
        ],
      },
      {
        // Common scrapers with no reciprocal value. Not a security control —
        // well-behaved crawlers honour this, others ignore it.
        userAgent: ['SemrushBot', 'AhrefsBot', 'MJ12bot', 'DotBot'],
        disallow: '/',
      },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: absoluteUrl('/').replace(/\/$/, ''),
  }
}
