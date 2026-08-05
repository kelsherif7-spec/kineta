import React from 'react'
import Link from 'next/link'
import { Media, SIZES } from '@/components/ui/Media'
import { formatPrice, discountPercent, priceRange } from '@/lib/format'
import type { Product } from '@/payload-types'

/**
 * Shown when a product has no usable image.
 *
 * A card with no image at all collapses to a price floating in white space,
 * which looks like a broken page rather than missing data. This keeps the grid
 * intact and names the problem for whoever is looking at the CMS.
 */
const ImagePlaceholder: React.FC = () => (
  <div className="flex aspect-[4/5] w-full items-center justify-center bg-black/5">
    <span className="px-4 text-center text-[11px] uppercase tracking-widest opacity-40">
      Image coming soon
    </span>
  </div>
)

const BADGE_LABELS: Record<string, string> = {
  new: 'New',
  bestSeller: 'Best seller',
  restock: 'Back in stock',
  limited: 'Limited',
  sale: 'Sale',
}

/**
 * Product card.
 *
 * The whole card is one link rather than several — a card with separate links
 * on the image, the title, and each swatch produces five tab stops per product
 * and forty on a listing page, which makes the grid unusable by keyboard.
 * Swatches are therefore presentational here; colour choice happens on the
 * product page.
 *
 * The hover image swap is CSS-only and the second image is lazy — on a 24-item
 * grid, eagerly loading two images each would double the page weight for an
 * interaction most visitors never make.
 */
export const ProductCard: React.FC<{
  product: Product
  currency?: string
  locale?: string
  showPrice?: boolean
  showSwatches?: boolean
  priority?: boolean
  /** Position in the list, for analytics. */
  index?: number
  sizes?: string
}> = ({
  product,
  currency = 'USD',
  locale = 'en-US',
  showPrice = true,
  showSwatches = true,
  priority = false,
  sizes = SIZES.productCard,
}) => {
  const images = product.images ?? []
  const primary = images[0]?.image
  const secondary = images[1]?.image

  const { min, varies } = priceRange(product)
  const discount = discountPercent(product.price, product.compareAtPrice)
  const soldOut = product.inventoryStatus === 'outOfStock'
  const badge = product.badge && product.badge !== 'none' ? BADGE_LABELS[product.badge] : null

  return (
    <article className="group">
      <Link
        href={`/products/${product.slug}`}
        className="block focus-visible:outline-offset-4"
        aria-label={`${product.title}${soldOut ? ' — sold out' : ''}`}
      >
        <div className="relative overflow-hidden bg-black/4">
          <Media
            resource={primary as never}
            className="aspect-[4/5] w-full transition-transform duration-500 group-hover:scale-[1.03]"
            sizes={sizes}
            preferSize="card"
            priority={priority}
            fallback={<ImagePlaceholder />}
          />

          {secondary ? (
            <Media
              resource={secondary as never}
              className="absolute inset-0 aspect-[4/5] w-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              sizes={sizes}
              preferSize="card"
              alt=""
            />
          ) : null}

          {(badge || discount || soldOut) && (
            <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1">
              {soldOut ? (
                <span className="bg-[var(--colour-ink)] px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-[var(--colour-on-ink)]">
                  Sold out
                </span>
              ) : null}
              {discount ? (
                <span className="bg-[var(--colour-signal)] px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-[var(--colour-on-signal)]">
                  −{discount}%
                </span>
              ) : badge ? (
                <span className="bg-white/95 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-[var(--colour-ink)]">
                  {badge}
                </span>
              ) : null}
            </div>
          )}
        </div>

        <div className="mt-3">
          <h3 className="font-body text-sm font-semibold leading-snug tracking-normal group-hover:underline underline-offset-4">
            {product.title}
          </h3>
          <p className="mt-0.5 text-xs opacity-60">{product.shortDescription}</p>

          {showPrice ? (
            <p className="mt-1.5 flex flex-wrap items-baseline gap-2 text-sm">
              <span className="font-semibold">
                {varies ? `From ${formatPrice(min, currency, locale)}` : formatPrice(product.price, currency, locale)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price ? (
                <>
                  <span className="text-xs line-through opacity-50">
                    {formatPrice(product.compareAtPrice, currency, locale)}
                  </span>
                  <span className="sr-only">reduced from</span>
                </>
              ) : null}
            </p>
          ) : null}
        </div>
      </Link>

      {showSwatches && (product.colours ?? []).length > 1 ? (
        <ul className="mt-2 flex items-center gap-1.5" aria-label={`${(product.colours ?? []).length} colours available`}>
          {(product.colours ?? []).slice(0, 6).map((colour, i) => (
            <li key={i}>
              <span
                className="block h-3.5 w-3.5 rounded-full border border-black/15"
                style={{
                  background: colour.secondaryHex
                    ? `linear-gradient(135deg, ${colour.hex} 50%, ${colour.secondaryHex} 50%)`
                    : colour.hex,
                }}
                title={colour.name}
              />
              <span className="sr-only">{colour.name}</span>
            </li>
          ))}
          {(product.colours ?? []).length > 6 ? (
            <li className="text-[10px] opacity-60">+{(product.colours ?? []).length - 6}</li>
          ) : null}
        </ul>
      ) : null}
    </article>
  )
}

/** Empty state for any product grid. */
export const EmptyProductGrid: React.FC<{
  title?: string
  body?: string
  action?: React.ReactNode
}> = ({
  title = 'Nothing here yet',
  body = 'Try removing a filter, or browse everything we make.',
  action,
}) => (
  <div className="col-span-full border border-dashed border-[var(--colour-line-strong)] px-6 py-16 text-center">
    <p className="font-display text-2xl">{title}</p>
    <p className="mx-auto mt-2 max-w-[44ch] text-sm opacity-70">{body}</p>
    {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
  </div>
)
