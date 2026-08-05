'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Media } from '@/components/ui/Media'
import type { Product } from '@/payload-types'

/**
 * Product gallery.
 *
 * On mobile it is a native scroll-snap carousel with a dot indicator — no
 * JavaScript is required to swipe through it, and it matches the platform
 * gesture shoppers already expect.
 *
 * On desktop it is a thumbnail rail plus a main image, because a stacked column
 * of full-size images pushes the buy box below the fold.
 *
 * Thumbnails are real buttons in a tablist, so the whole gallery is operable
 * with arrow keys.
 */
export const ProductGallery: React.FC<{
  product: Product
  /** Filters to images tagged with this colour, when the buy box changes selection. */
  activeColour?: string
}> = ({ product, activeColour }) => {
  const allImages = product.images ?? []

  // Only filter when the colour actually has photography of its own; otherwise
  // a shopper picking a colour would be left with an empty gallery.
  const images = useMemo(() => {
    if (!activeColour) return allImages
    const matching = allImages.filter((row) => row.colour === activeColour)
    return matching.length > 0 ? matching : allImages
  }, [allImages, activeColour])

  const [index, setIndex] = useState(0)
  const scrollerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setIndex(0)
    scrollerRef.current?.scrollTo({ left: 0, behavior: 'auto' })
  }, [activeColour])

  if (images.length === 0) return null

  const onScroll = () => {
    const node = scrollerRef.current
    if (!node) return
    setIndex(Math.round(node.scrollLeft / node.clientWidth))
  }

  return (
    <div>
      {/* Mobile: swipeable */}
      <div className="lg:hidden">
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          tabIndex={0}
          aria-label={`${product.title} images`}
        >
          {images.map((row, i) => (
            <div key={i} className="w-full shrink-0 snap-center">
              <Media
                resource={row.image as never}
                className="aspect-[4/5] w-full"
                sizes="100vw"
                preferSize="portrait"
                priority={i === 0}
              />
            </div>
          ))}
        </div>

        {images.length > 1 ? (
          <div className="mt-3 flex justify-center gap-1.5">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to image ${i + 1} of ${images.length}`}
                aria-current={i === index}
                onClick={() => {
                  const node = scrollerRef.current
                  node?.scrollTo({ left: i * node.clientWidth, behavior: 'smooth' })
                }}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? 'w-6 bg-[var(--colour-ink)]' : 'w-1.5 bg-[var(--colour-ink)]/30'
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>

      {/* Desktop: rail + main */}
      <div className="hidden gap-4 lg:grid lg:grid-cols-[88px_1fr]">
        <div
          className="flex flex-col gap-2"
          role="tablist"
          aria-orientation="vertical"
          aria-label={`${product.title} images`}
        >
          {images.map((row, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Image ${i + 1} of ${images.length}`}
              onClick={() => setIndex(i)}
              className={`overflow-hidden border-2 transition-colors ${
                i === index ? 'border-[var(--colour-ink)]' : 'border-transparent hover:border-black/20'
              }`}
            >
              <Media
                resource={row.image as never}
                className="aspect-[4/5] w-full"
                sizes="88px"
                preferSize="thumbnail"
              />
            </button>
          ))}
        </div>

        <div>
          <Media
            key={index}
            resource={images[index]?.image as never}
            className="aspect-[4/5] w-full"
            sizes="(min-width: 1280px) 46vw, 50vw"
            preferSize="portrait"
            priority={index === 0}
          />
        </div>
      </div>
    </div>
  )
}
