import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayloadClient, getSiteSettings } from '@/lib/payload'
import { ProductCard } from '@/components/product/ProductCard'
import { Media, SIZES } from '@/components/ui/Media'
import { SearchBox } from '@/components/search/SearchBox'
import { richTextToPlain } from '@/components/ui/RichText'
import { formatDate, truncate } from '@/lib/format'
import { matchCategoryValues } from '@/lib/categories'

/**
 * Site search.
 *
 * Runs across products, collections, journal posts, and FAQs so that a shopper
 * typing "how do I wash my leggings" lands on the care FAQ rather than an empty
 * product grid.
 *
 * `like` matching is adequate at this catalogue size. Beyond a few thousand
 * documents this wants a real index — see docs/INTEGRATIONS.md § Search.
 *
 * Note that `like` is only safe on text columns. Payload `select` fields become
 * enums under Postgres, which reject `ilike` outright, so `category` is resolved
 * to concrete values first — see `matchCategoryValues`.
 *
 * The page is `noindex`: search result pages are thin, infinite, and duplicate
 * the listing pages that should rank instead.
 */
export const metadata: Metadata = {
  title: 'Search',
  robots: { index: false, follow: true },
}

export const dynamic = 'force-dynamic'

type Args = { searchParams: Promise<{ q?: string }> }

export default async function SearchPage({ searchParams }: Args) {
  const { q } = await searchParams
  const term = (q ?? '').trim().slice(0, 100)

  if (!term) {
    return (
      <div className="container-page max-w-[820px] py-16">
        <h1 className="text-[length:var(--text-4xl)]">Search</h1>
        <p className="mt-2 opacity-75">Find a product, a collection, or an answer.</p>
        <Suspense fallback={null}>
          <SearchBox className="mt-6" />
        </Suspense>

        <div className="mt-10">
          <p className="eyebrow mb-3">Popular</p>
          <ul className="flex flex-wrap gap-2">
            {['Leggings', 'Sports bras', 'Running', 'Joggers', 'Matching sets', 'Sale'].map(
              (suggestion) => (
                <li key={suggestion}>
                  <Link
                    href={`/search?q=${encodeURIComponent(suggestion)}`}
                    className="btn btn--outline btn--sm"
                  >
                    {suggestion}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </div>
      </div>
    )
  }

  const payload = await getPayloadClient()
  const settings = await getSiteSettings()

  // `category` is a select, stored as an enum in Postgres — see matchCategoryValues.
  const categoryValues = matchCategoryValues(term)

  const [products, collections, posts, faqs] = await Promise.all([
    payload.find({
      collection: 'products',
      where: {
        or: [
          { title: { like: term } },
          { shortDescription: { like: term } },
          { tags: { like: term } },
          ...(categoryValues.length > 0 ? [{ category: { in: categoryValues } }] : []),
        ],
      },
      limit: 24,
      depth: 1,
    }),
    payload.find({
      collection: 'collections',
      where: { or: [{ title: { like: term } }, { shortDescription: { like: term } }] },
      limit: 6,
      depth: 1,
    }),
    payload.find({
      collection: 'posts',
      where: { or: [{ title: { like: term } }, { excerpt: { like: term } }] },
      limit: 6,
      depth: 1,
    }),
    payload.find({
      collection: 'faqs',
      where: { question: { like: term } },
      limit: 6,
      depth: 0,
    }),
  ])

  const total =
    products.totalDocs + collections.totalDocs + posts.totalDocs + faqs.totalDocs

  return (
    <div className="container-page max-w-[1440px] py-10">
      <h1 className="text-[length:var(--text-3xl)]">
        Results for <span className="text-[var(--colour-signal)]">“{term}”</span>
      </h1>
      <p className="mt-1 text-sm opacity-70" role="status">
        {total} {total === 1 ? 'result' : 'results'}
      </p>

      <Suspense fallback={null}>
        <SearchBox className="mt-6 max-w-xl" initialValue={term} />
      </Suspense>

      {total === 0 ? (
        <div className="mt-12 border border-dashed border-[var(--colour-line-strong)] p-14 text-center">
          <p className="font-display text-2xl">Nothing found</p>
          <p className="mx-auto mt-2 max-w-[46ch] text-sm opacity-70">
            Try a shorter phrase, or a different word — “bra” rather than “sports bra size 12”.
          </p>
          <Link href="/shop-all" className="btn btn--primary mt-6">
            Browse everything
          </Link>
        </div>
      ) : null}

      {collections.docs.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-display text-[length:var(--text-2xl)]">Collections</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {collections.docs.map((collection) => (
              <Link
                key={collection.id}
                href={`/collections/${collection.slug}`}
                className="group relative block overflow-hidden text-white on-dark"
              >
                <Media
                  resource={(collection.image ?? collection.heroImage) as never}
                  className="aspect-[3/2] w-full"
                  sizes={SIZES.thirdColumn}
                  preferSize="wide"
                />
                <div className="absolute inset-0 bg-black/40" aria-hidden="true" />
                <span className="absolute inset-x-0 bottom-0 p-4 font-display text-xl">
                  {collection.title}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {products.docs.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-display text-[length:var(--text-2xl)]">Products</h2>
          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
            {products.docs.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                currency={settings?.commerce?.currency ?? 'USD'}
                locale={settings?.commerce?.locale ?? 'en-US'}
                index={index}
              />
            ))}
          </div>
        </section>
      ) : null}

      {posts.docs.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-display text-[length:var(--text-2xl)]">From the Journal</h2>
          <ul className="mt-5 divide-y divide-[var(--colour-line)]">
            {posts.docs.map((post) => (
              <li key={post.id} className="py-4">
                <Link href={`/journal/${post.slug}`} className="group block">
                  <p className="font-display text-lg group-hover:underline underline-offset-4">
                    {post.title}
                  </p>
                  <p className="mt-1 text-sm opacity-70">{post.excerpt}</p>
                  <p className="mt-1 text-xs opacity-55">{formatDate(post.publishedAt)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {faqs.docs.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-display text-[length:var(--text-2xl)]">Help</h2>
          <ul className="mt-5 divide-y divide-[var(--colour-line)]">
            {faqs.docs.map((faq) => (
              <li key={faq.id} className="py-4">
                <p className="font-semibold">{faq.question}</p>
                <p className="mt-1 text-sm opacity-75">
                  {truncate(richTextToPlain(faq.answer as never), 220)}
                </p>
                <Link
                  href="/faq"
                  className="mt-2 inline-block text-xs underline underline-offset-2"
                >
                  See all FAQs
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
