import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayloadClient } from '@/lib/payload'
import { ProductCard } from '@/components/product/ProductCard'

/**
 * Custom 404.
 *
 * Treated as a navigation opportunity rather than a dead end: it offers the
 * main routes and a row of best sellers, because a shopper who mistypes a URL
 * is still a shopper. Returns a genuine 404 status — Next handles that — so it
 * is never indexed as a soft 404.
 */
export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
}

export default async function NotFound() {
  let products: Awaited<ReturnType<typeof fetchBestSellers>> = []
  try {
    products = await fetchBestSellers()
  } catch {
    // The 404 must render even if the database is unreachable.
  }

  return (
    <div className="container-page max-w-[1280px] py-20 md:py-28">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-3 text-[length:var(--text-5xl)]">This one got away.</h1>
      <p className="mt-4 max-w-[52ch] text-[length:var(--text-lg)] opacity-75">
        The page you were after has moved, sold out, or never existed. Here is the way back.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn--primary">
          Home
        </Link>
        <Link href="/shop-all" className="btn btn--outline">
          Shop all
        </Link>
        <Link href="/search" className="btn btn--outline">
          Search
        </Link>
        <Link href="/contact" className="btn btn--outline">
          Contact us
        </Link>
      </div>

      {products.length > 0 ? (
        <section className="mt-20">
          <h2 className="font-display text-[length:var(--text-2xl)]">While you are here</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4 md:gap-x-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}

const fetchBestSellers = async () => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'products',
    sort: '-salesRank',
    limit: 4,
    depth: 1,
  })
  return result.docs
}
