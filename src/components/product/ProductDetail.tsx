'use client'

import React, { useState } from 'react'
import { ProductGallery } from './ProductGallery'
import { ProductBuyBox } from './ProductBuyBox'
import { StickyAddToCart } from './StickyAddToCart'
import type { Product } from '@/payload-types'

/**
 * Client shell that keeps the gallery and the buy box in step.
 *
 * Colour selection lives here rather than in either child because both need it:
 * choosing "Ember" should swap the photography *and* recalculate which sizes
 * are in stock. Lifting it one level is the smallest place that owns both.
 *
 * Everything below the fold on the product page stays server-rendered — only
 * this interactive pair is a client component.
 */
export const ProductDetail: React.FC<{
  product: Product
  currency: string
  locale: string
  lowStockMessage: string
  sizeGuideHref?: string
}> = ({ product, currency, locale, lowStockMessage, sizeGuideHref }) => {
  const [activeColour, setActiveColour] = useState(product.colours?.[0]?.name ?? '')

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <ProductGallery product={product} activeColour={activeColour} />

        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductBuyBox
            product={product}
            currency={currency}
            locale={locale}
            lowStockMessage={lowStockMessage}
            sizeGuideHref={sizeGuideHref}
            onColourChange={setActiveColour}
          />
        </div>
      </div>

      <StickyAddToCart product={product} currency={currency} locale={locale} />
    </>
  )
}
