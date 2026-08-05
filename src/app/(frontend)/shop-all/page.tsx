import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getSeoDefaults, getSiteSettings } from '@/lib/payload'
import { ProductCard, EmptyProductGrid } from '@/components/product/ProductCard'
import { ProductFilters, ActiveFilterChips } from '@/components/product/ProductFilters'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { buildMetadata } from '@/lib/seo'
import { absoluteUrl } from '@/lib/links'
import { breadcrumbSchema, collectionPageSchema, graph } from '@/lib/schema'
import {
  parseFilters,
  queryProducts,
  buildFacets,
  countActiveFilters,
  type SearchParams,
} from '@/lib/productQuery'

/**
 * The full catalogue.
 *
 * Shares every piece of listing machinery with the collection page — the only
 * difference is that no collection scopes the query.
 */
export const revalidate = 900

type Args = { searchParams: Promise<SearchParams> }

export async function generateMetadata({ searchParams }: Args): Promise<Metadata> {
  const [search, defaults] = await Promise.all([searchParams, getSeoDefaults()])
  const filters = parseFilters(search)

  const meta = buildMetadata({
    seo: null,
    defaults: defaults ?? {},
    fallbackTitle:
      filters.page > 1 ? `Shop all activewear — page ${filters.page}` : 'Shop all activewear',
    fallbackDescription:
      'Every piece we make — leggings, sports bras, training tops, shorts, joggers, and outerwear, in an inclusive XXS–4XL range.',
    path: '/shop-all',
  })

  if (countActiveFilters(filters) > 0) meta.robots = { index: false, follow: true }
  meta.alternates = {
    canonical:
      filters.page > 1 ? absoluteUrl(`/shop-all?page=${filters.page}`) : absoluteUrl('/shop-all'),
  }

  return meta
}

export default async function ShopAllPage({ searchParams }: Args) {
  const search = await searchParams
  const filters = parseFilters(search)

  const [results, facets, settings] = await Promise.all([
    queryProducts({ filters }),
    buildFacets(),
    getSiteSettings(),
  ])

  const activeCount = countActiveFilters(filters)
  const crumbs = [
    { label: 'Home', href: '/' },
    { label: 'Shop', href: '/shop-all' },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: graph([
            collectionPageSchema({
              name: 'Shop all',
              description: 'The full KINETA catalogue.',
              path: '/shop-all',
              itemCount: results.totalDocs,
            }),
            breadcrumbSchema(crumbs),
          ]),
        }}
      />

      <div className="container-page max-w-[1440px] py-8">
        <Breadcrumbs crumbs={crumbs} className="mb-4" />
        <h1 className="text-[length:var(--text-4xl)]">Shop all</h1>
        <p className="mt-2 max-w-[56ch] opacity-75">
          Everything we make, in one place. Filter by what you are training for, or by the fit you
          want.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[228px_1fr] lg:gap-10">
          <Suspense fallback={<div className="h-12" />}>
            <div className="lg:row-span-2">
              <ProductFilters
                facets={facets}
                resultCount={results.totalDocs}
                activeCount={activeCount}
              />
            </div>
          </Suspense>

          <div>
            <Suspense fallback={null}>
              <ActiveFilterChips />
            </Suspense>

            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
              {results.docs.length === 0 ? (
                <EmptyProductGrid
                  title="Nothing matches those filters"
                  body="Try widening your selection."
                  action={
                    <Link href="/shop-all" className="btn btn--outline btn--sm">
                      Clear filters
                    </Link>
                  }
                />
              ) : (
                results.docs.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    currency={settings?.commerce?.currency ?? 'USD'}
                    locale={settings?.commerce?.locale ?? 'en-US'}
                    index={index}
                    priority={index < 4}
                  />
                ))
              )}
            </div>

            {results.totalPages > 1 ? (
              <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-2">
                {results.hasPrevPage ? (
                  <Link
                    href={`/shop-all?${new URLSearchParams({ ...(search as Record<string, string>), page: String(filters.page - 1) })}`}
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
                    href={`/shop-all?${new URLSearchParams({ ...(search as Record<string, string>), page: String(filters.page + 1) })}`}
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
    </>
  )
}
