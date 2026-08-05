import type { MetadataRoute } from 'next'
import { getPayloadClient, getSeoDefaults } from '@/lib/payload'
import { absoluteUrl } from '@/lib/links'

/**
 * XML sitemap.
 *
 * Only published, indexable URLs are listed. Two exclusions matter:
 *  - Anything the editor marked `noIndex` — listing a noindexed URL sends
 *    Google contradictory signals and wastes crawl budget.
 *  - Everything, when `searchEngineVisibility` is off (staging).
 *
 * `lastModified` comes from the document's own `updatedAt`, so a crawler can
 * tell what has genuinely changed rather than re-fetching the whole catalogue.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const seo = await getSeoDefaults()

  if (seo?.searchEngineVisibility === false) return []

  const payload = await getPayloadClient()
  const excluded = new Set(seo?.sitemapExclusions ?? [])

  const [pages, products, collections, posts, categories] = await Promise.all([
    payload.find({
      collection: 'pages',
      where: { _status: { equals: 'published' } },
      limit: 500,
      depth: 0,
      pagination: false,
    }),
    payload.find({
      collection: 'products',
      where: { _status: { equals: 'published' } },
      limit: 2000,
      depth: 0,
      pagination: false,
    }),
    payload.find({
      collection: 'collections',
      where: { _status: { equals: 'published' } },
      limit: 200,
      depth: 0,
      pagination: false,
    }),
    payload.find({
      collection: 'posts',
      where: { _status: { equals: 'published' } },
      limit: 1000,
      depth: 0,
      pagination: false,
    }),
    payload.find({ collection: 'categories', limit: 50, depth: 0, pagination: false }),
  ])

  const entries: MetadataRoute.Sitemap = []

  const add = (
    path: string,
    updatedAt: string | null | undefined,
    priority: number,
    changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly',
  ) => {
    if (excluded.has(path)) return
    entries.push({
      url: absoluteUrl(path),
      lastModified: updatedAt ? new Date(updatedAt) : new Date(),
      changeFrequency,
      priority,
    })
  }

  // Static routes that are not CMS documents.
  add('/', null, 1, 'daily')
  add('/shop-all', null, 0.9, 'daily')
  add('/journal', null, 0.7, 'weekly')

  for (const page of pages.docs) {
    if (page.slug === 'home' || page.seo?.noIndex) continue
    add(`/${page.slug}`, page.updatedAt, page.pageType === 'policy' ? 0.3 : 0.7, 'monthly')
  }

  for (const collection of collections.docs) {
    if (collection.seo?.noIndex) continue
    add(`/collections/${collection.slug}`, collection.updatedAt, 0.9, 'daily')
  }

  for (const product of products.docs) {
    if (product.seo?.noIndex) continue
    add(`/products/${product.slug}`, product.updatedAt, 0.8, 'weekly')
  }

  for (const post of posts.docs) {
    if (post.seo?.noIndex) continue
    add(`/journal/${post.slug}`, post.updatedAt, 0.6, 'monthly')
  }

  for (const category of categories.docs) {
    add(`/journal/category/${category.slug}`, category.updatedAt, 0.5, 'weekly')
  }

  return entries
}
