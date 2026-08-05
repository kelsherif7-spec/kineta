import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  getProductCollection,
  getPayloadClient,
  getSeoDefaults,
  getSiteSettings,
  isDraftMode,
} from '@/lib/payload'
import { ProductCard, EmptyProductGrid } from '@/components/product/ProductCard'
import { ProductFilters, ActiveFilterChips } from '@/components/product/ProductFilters'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Media, SIZES } from '@/components/ui/Media'
import { RichText } from '@/components/ui/RichText'
import { buildMetadata } from '@/lib/seo'
import { buildBreadcrumbs, absoluteUrl } from '@/lib/links'
import { isPopulated } from '@/lib/format'
import { breadcrumbSchema, collectionPageSchema, graph } from '@/lib/schema'
import {
  parseFilters,
  queryProducts,
  buildFacets,
  countActiveFilters,
  type SearchParams,
} from '@/lib/productQuery'
import type { Product } from '@/payload-types'

export const revalidate = 900

type Args = {
  params: Promise<{ slug: string }>
  searchParams: Promise<SearchParams>
}

export async function generateStaticParams() {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'collections',
    where: { _status: { equals: 'published' } },
    limit: 100,
    depth: 0,
    pagination: false,
  })
  return result.docs.filter((c) => c.slug).map((c) => ({ slug: c.slug as string }))
}

export async function generateMetadata({ params, searchParams }: Args): Promise<Metadata> {
  const [{ slug }, search] = await Promise.all([params, searchParams])
  const [collection, defaults] = await Promise.all([getProductCollection(slug), getSeoDefaults()])
  if (!collection) return { title: 'Collection not found' }

  const filters = parseFilters(search)
  const hasFilters = countActiveFilters(filters) > 0
  const isPaged = filters.page > 1

  const meta = buildMetadata({
    seo: collection.seo,
    defaults: defaults ?? {},
    fallbackTitle: isPaged ? `${collection.title} — page ${filters.page}` : collection.title,
    fallbackDescription: collection.shortDescription,
    fallbackImage: collection.image,
    path: `/collections/${slug}`,
  })

  // Faceted URLs are near-duplicates of the unfiltered collection. Marking them
  // noindex,follow keeps crawl budget on the canonical listing while still
  // letting link equity flow to the products.
  if (hasFilters) {
    meta.robots = { index: false, follow: true }
  }

  // Paginated pages self-canonicalise; pointing page 2 at page 1 hides its
  // products from the index entirely.
  meta.alternates = {
    canonical: isPaged
      ? absoluteUrl(`/collections/${slug}?page=${filters.page}`)
      : absoluteUrl(`/collections/${slug}`),
  }

  return meta
}

export default async function CollectionPage({ params, searchParams }: Args) {
  const [{ slug }, search] = await Promise.all([params, searchParams])
  const draft = await isDraftMode()

  const [collection, settings] = await Promise.all([
    getProductCollection(slug, draft),
    getSiteSettings(),
  ])
  if (!collection) notFound()

  const filters = parseFilters(search, collection.defaultSort ?? 'popular')
  const [results, facets] = await Promise.all([
    queryProducts({ filters, collection }),
    buildFacets(collection),
  ])

  const activeCount = countActiveFilters(filters)
  const crumbs = buildBreadcrumbs.collection(collection.title, slug)
  const currency = settings?.commerce?.currency ?? 'USD'
  const locale = settings?.commerce?.locale ?? 'en-US'

  // Pinned products lead the grid, then the query results with pins removed.
  const pinned = (collection.featuredProducts ?? []).filter(isPopulated<Product>)
  const pinnedIds = new Set(pinned.map((p) => p.id))
  const products =
    filters.page === 1 && activeCount === 0
      ? [...pinned, ...results.docs.filter((p) => !pinnedIds.has(p.id))]
      : results.docs

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: graph([
            collectionPageSchema({
              name: collection.title,
              description: collection.shortDescription,
              path: `/collections/${slug}`,
              itemCount: results.totalDocs,
            }),
            breadcrumbSchema(crumbs),
          ]),
        }}
      />

      {/* Banner */}
      {collection.heroImage ? (
        <div className="relative flex min-h-[38svh] items-end text-white on-dark">
          <Media
            resource={collection.heroImage as never}
            className="absolute inset-0 h-full w-full"
            sizes={SIZES.full}
            preferSize="hero"
            priority
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"
            aria-hidden="true"
          />
          <div className="container-page relative max-w-[1440px] pb-8 pt-20">
            <Breadcrumbs crumbs={crumbs} className="mb-3" />
            <h1 className="text-[length:var(--text-4xl)]">{collection.title}</h1>
            {collection.shortDescription ? (
              <p className="mt-2 max-w-[56ch] opacity-90">{collection.shortDescription}</p>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="container-page max-w-[1440px] pt-6">
          <Breadcrumbs crumbs={crumbs} className="mb-4" />
          <h1 className="text-[length:var(--text-4xl)]">{collection.title}</h1>
          {collection.shortDescription ? (
            <p className="mt-2 max-w-[56ch] opacity-75">{collection.shortDescription}</p>
          ) : null}
        </div>
      )}

      <div className="container-page max-w-[1440px] py-8">
        {collection.description ? (
          <RichText data={collection.description as never} className="mb-8 max-w-[68ch]" />
        ) : null}

        <div className="grid gap-8 lg:grid-cols-[228px_1fr] lg:gap-10">
          {/* Suspense is required because the filters read useSearchParams. */}
          <Suspense fallback={<div className="h-12" />}>
            <div className="lg:order-1 lg:col-start-1 lg:row-span-2">
              <ProductFilters
                facets={facets}
                resultCount={results.totalDocs}
                activeCount={activeCount}
              />
            </div>
          </Suspense>

          <div className="lg:col-start-2">
            <Suspense fallback={null}>
              <ActiveFilterChips />
            </Suspense>

            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
              {products.length === 0 ? (
                <EmptyProductGrid
                  title={activeCount > 0 ? 'Nothing matches those filters' : 'Nothing here yet'}
                  body={
                    activeCount > 0
                      ? 'Try widening your selection — or clear the filters to see the full collection.'
                      : 'This collection has no published products. Add some in the CMS.'
                  }
                  action={
                    activeCount > 0 ? (
                      <Link href={`/collections/${slug}`} className="btn btn--outline btn--sm">
                        Clear filters
                      </Link>
                    ) : null
                  }
                />
              ) : (
                products.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    currency={currency}
                    locale={locale}
                    index={index}
                    priority={index < 4}
                  />
                ))
              )}
            </div>

            {/* Pagination. Real <a> elements so crawlers can follow them. */}
            {results.totalPages > 1 ? (
              <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-2">
                {results.hasPrevPage ? (
                  <Link
                    href={`/collections/${slug}?${new URLSearchParams({ ...(search as Record<string, string>), page: String(filters.page - 1) })}`}
                    rel="prev"
                    className="btn btn--outline btn--sm"
                  >
                    Previous
                  </Link>
                ) : null}

                <span className="px-4 text-sm opacity-70">
                  Page {results.page} of {results.totalPages}
                </span>

                {results.hasNextPage ? (
                  <Link
                    href={`/collections/${slug}?${new URLSearchParams({ ...(search as Record<string, string>), page: String(filters.page + 1) })}`}
                    rel="next"
                    className="btn btn--outline btn--sm"
                  >
                    Next
                  </Link>
                ) : null}
              </nav>
            ) : null}
          </div>
        </div>
      </div>

      <RenderBlocks blocks={collection.layout as never} />
    </>
  )
}
