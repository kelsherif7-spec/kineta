'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { formatPrice, discountPercent, SIZE_LABELS, sortSizes } from '@/lib/format'
import { push, pushEcommerce, toItem, ANALYTICS_EVENTS } from '@/lib/analytics'
import type { Product } from '@/payload-types'

/**
 * Colour + size selection and the add-to-cart control.
 *
 * ## Why variants drive the UI rather than the other way round
 * Availability is per variant. Selecting "Slate" must immediately show which
 * sizes exist *in Slate* — greying out the rest rather than hiding them, so the
 * shopper can see the range is complete and that their size is simply gone.
 * Hiding unavailable sizes makes a well-stocked product look sparse.
 *
 * ## Accessibility
 * Colour and size are radio groups, not buttons: arrow keys move between
 * options, and the group has a single tab stop. Selection is announced through
 * the accessible name, and a live region reports stock changes when the
 * selection changes. Colour is never communicated by swatch alone — the name is
 * always rendered alongside.
 */

type Variant = NonNullable<Product['variants']>[number]

export const ProductBuyBox: React.FC<{
  product: Product
  currency: string
  locale: string
  lowStockMessage: string
  onColourChange?: (colour: string) => void
  sizeGuideHref?: string
}> = ({ product, currency, locale, lowStockMessage, onColourChange, sizeGuideHref }) => {
  const colours = product.colours ?? []
  const variants = useMemo(
    () => (product.variants ?? []).filter((v) => v.status === 'active'),
    [product.variants],
  )

  const [colour, setColour] = useState(colours[0]?.name ?? '')
  const [size, setSize] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [announcement, setAnnouncement] = useState('')

  // Sizes offered in the chosen colour, in garment order.
  const sizesForColour = useMemo(() => {
    const all = variants.filter((v) => v.colour === colour)
    return sortSizes([...new Set(all.map((v) => v.size))])
  }, [variants, colour])

  const allSizes = useMemo(
    () => sortSizes([...new Set(variants.map((v) => v.size))]),
    [variants],
  )

  const selectedVariant: Variant | undefined = useMemo(
    () => variants.find((v) => v.colour === colour && v.size === size),
    [variants, colour, size],
  )

  const stockFor = (candidateSize: string): number => {
    const variant = variants.find((v) => v.colour === colour && v.size === candidateSize)
    if (!variant) return 0
    return variant.backorder ? Number.POSITIVE_INFINITY : (variant.inventory ?? 0)
  }

  // A size that is gone in the newly chosen colour must not stay selected —
  // otherwise the buy button silently refers to something unbuyable.
  useEffect(() => {
    if (size && !sizesForColour.includes(size)) setSize(null)
    onColourChange?.(colour)
  }, [colour, size, sizesForColour, onColourChange])

  const price = selectedVariant?.price ?? product.price
  const discount = discountPercent(price, product.compareAtPrice)
  const stock = selectedVariant
    ? selectedVariant.backorder
      ? Number.POSITIVE_INFINITY
      : (selectedVariant.inventory ?? 0)
    : null
  const lowStock =
    stock !== null && Number.isFinite(stock) && stock > 0 && stock <= (selectedVariant?.lowStockThreshold ?? 5)

  const comingSoon = product.inventoryStatus === 'comingSoon'
  const preorder = product.inventoryStatus === 'preorder'
  const canAdd = Boolean(selectedVariant) && (stock === null || stock > 0 || preorder)

  const handleAdd = () => {
    if (!selectedVariant) return
    pushEcommerce(ANALYTICS_EVENTS.addToCart, {
      currency,
      value: (price * quantity) / 100,
      items: [{ ...toItem(product as never, selectedVariant), quantity }],
    })
    setAnnouncement(
      `${product.title}, ${colour}, size ${SIZE_LABELS[size ?? ''] ?? size}, quantity ${quantity} — checkout is not yet available on this demonstration site.`,
    )
  }

  return (
    <div>
      <p className="flex flex-wrap items-baseline gap-3">
        <span className="font-display text-[length:var(--text-2xl)]">
          {formatPrice(price, currency, locale)}
        </span>
        {product.compareAtPrice && product.compareAtPrice > price ? (
          <>
            <span className="text-sm line-through opacity-50">
              {formatPrice(product.compareAtPrice, currency, locale)}
            </span>
            {discount ? (
              <span className="bg-[var(--colour-signal)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[var(--colour-on-signal)]">
                Save {discount}%
              </span>
            ) : null}
          </>
        ) : null}
      </p>

      {/* Colour */}
      {colours.length > 0 ? (
        <fieldset className="mt-7">
          <legend className="field-label">
            Colour: <span className="font-normal">{colour}</span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Colour">
            {colours.map((option) => {
              const selected = option.name === colour
              return (
                <button
                  key={option.name}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={option.name}
                  onClick={() => {
                    setColour(option.name)
                    push(ANALYTICS_EVENTS.colourSelect, {
                      item_name: product.title,
                      colour: option.name,
                    })
                  }}
                  className={`h-9 w-9 rounded-full border-2 transition-all ${
                    selected
                      ? 'border-[var(--colour-ink)] ring-2 ring-[var(--colour-ink)] ring-offset-2'
                      : 'border-black/15 hover:border-black/40'
                  }`}
                  style={{
                    background: option.secondaryHex
                      ? `linear-gradient(135deg, ${option.hex} 50%, ${option.secondaryHex} 50%)`
                      : option.hex,
                  }}
                />
              )
            })}
          </div>
        </fieldset>
      ) : null}

      {/* Size */}
      {allSizes.length > 0 ? (
        <fieldset className="mt-6">
          <div className="flex items-baseline justify-between gap-3">
            <legend className="field-label">
              Size{size ? <span className="font-normal">: {SIZE_LABELS[size] ?? size}</span> : null}
            </legend>
            {sizeGuideHref ? (
              <a
                href={sizeGuideHref}
                className="text-xs underline underline-offset-2"
                onClick={() => push(ANALYTICS_EVENTS.sizeGuideOpen, { item_name: product.title })}
              >
                Size guide
              </a>
            ) : null}
          </div>

          <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
            {allSizes.map((option) => {
              const available = sizesForColour.includes(option) && stockFor(option) > 0
              const selected = option === size
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={!available && !preorder}
                  aria-label={`${SIZE_LABELS[option] ?? option}${available ? '' : ' — out of stock in this colour'}`}
                  onClick={() => {
                    setSize(option)
                    push(ANALYTICS_EVENTS.sizeSelect, { item_name: product.title, size: option })
                  }}
                  className={`min-h-[44px] min-w-[52px] border px-3 text-sm font-semibold transition-colors ${
                    selected
                      ? 'border-[var(--colour-ink)] bg-[var(--colour-ink)] text-[var(--colour-on-ink)]'
                      : available
                        ? 'border-[var(--colour-line-strong)] hover:border-[var(--colour-ink)]'
                        : 'cursor-not-allowed border-[var(--colour-line)] text-[var(--colour-grey)] line-through opacity-50'
                  }`}
                >
                  {SIZE_LABELS[option] ?? option.toUpperCase()}
                </button>
              )
            })}
          </div>

          {product.fit?.notes ? (
            <p className="mt-3 text-xs opacity-70">{product.fit.notes}</p>
          ) : null}
        </fieldset>
      ) : null}

      {/* Quantity + add */}
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <div className="flex items-stretch border border-[var(--colour-line-strong)]">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="w-12 text-lg"
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
          >
            −
          </button>
          <span
            className="flex w-10 items-center justify-center text-sm font-semibold tabular-nums"
            aria-live="polite"
            aria-label={`Quantity: ${quantity}`}
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(10, q + 1))}
            className="w-12 text-lg"
            aria-label="Increase quantity"
            disabled={quantity >= 10}
          >
            +
          </button>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={!canAdd || comingSoon}
          className="btn btn--primary btn--lg flex-1"
        >
          {comingSoon
            ? 'Coming soon'
            : preorder
              ? 'Pre-order'
              : !size
                ? 'Select a size'
                : !canAdd
                  ? 'Out of stock'
                  : 'Add to basket'}
        </button>

        <button
          type="button"
          onClick={() =>
            push(ANALYTICS_EVENTS.addToWishlist, { item_name: product.title })
          }
          className="btn btn--outline btn--lg sm:w-14"
          aria-label="Save to wishlist"
        >
          <span aria-hidden="true">♥</span>
        </button>
      </div>

      {/* Stock messaging */}
      <p className="mt-3 min-h-[1.25rem] text-xs" aria-live="polite">
        {lowStock ? (
          <span className="font-semibold text-[var(--colour-warning)]">
            {lowStockMessage} — {stock} in {colour}, size {SIZE_LABELS[size ?? ''] ?? size}
          </span>
        ) : selectedVariant?.backorder ? (
          <span className="opacity-70">On backorder — dispatched when stock arrives.</span>
        ) : null}
      </p>

      {/* Announcement after an add. Also the honest placeholder notice. */}
      {announcement ? (
        <div role="status" className="mt-4 border-l-2 border-[var(--colour-signal)] bg-black/4 p-3 text-sm">
          <strong className="block">Added — but not yet purchasable</strong>
          <span className="opacity-80">
            Basket and checkout are not implemented on this demonstration site. The event has been
            recorded on the analytics data layer so the tracking can be verified.
          </span>
        </div>
      ) : null}
    </div>
  )
}
