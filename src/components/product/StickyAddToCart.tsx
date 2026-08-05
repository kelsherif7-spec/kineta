'use client'

import React, { useEffect, useState } from 'react'
import { formatPrice } from '@/lib/format'
import type { Product } from '@/payload-types'

/**
 * Mobile sticky buy bar.
 *
 * Appears only once the real buy box has scrolled out of view, so it never
 * duplicates a control the shopper can already see. Detected with
 * IntersectionObserver against the main add-to-cart button rather than a scroll
 * threshold — a fixed pixel offset breaks the moment the description length
 * changes.
 *
 * `aria-hidden` while off-screen keeps a duplicate "Add to basket" out of the
 * screen-reader order, and the bar reserves safe-area padding so it clears the
 * iOS home indicator.
 */
export const StickyAddToCart: React.FC<{
  product: Product
  currency: string
  locale: string
}> = ({ product, currency, locale }) => {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // The primary CTA is the last .btn--lg inside the buy box.
    const target = document.querySelector('.btn--primary.btn--lg')
    if (!target) return

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  const scrollToBuyBox = () => {
    const target = document.querySelector('.btn--primary.btn--lg') as HTMLElement | null
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    // Focus lands on the control, so a keyboard user is taken there too.
    window.setTimeout(() => target?.focus(), 400)
  }

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-[var(--colour-line)] bg-[var(--colour-chalk)] transition-transform duration-200 lg:hidden ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="container-page flex items-center gap-3 py-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{product.title}</p>
          <p className="text-xs opacity-70">{formatPrice(product.price, currency, locale)}</p>
        </div>
        <button
          type="button"
          onClick={scrollToBuyBox}
          className="btn btn--primary shrink-0"
          tabIndex={visible ? 0 : -1}
        >
          Choose size
        </button>
      </div>
    </div>
  )
}
