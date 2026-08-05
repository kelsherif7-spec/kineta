import React from 'react'
import NextImage from 'next/image'
import type { Media as MediaDoc } from '@/payload-types'

/**
 * Image wrapper around next/image.
 *
 * Two things it exists to get right everywhere, rather than per-component:
 *
 *  - **`sizes`.** Without it, the browser assumes an image is full-viewport
 *    width and downloads the largest candidate. On a 4-across product grid
 *    that is roughly a 4× waste of bandwidth on mobile, and it is the single
 *    most common cause of a poor LCP score on an image-heavy storefront.
 *
 *  - **Focal point.** Editors set one in the media library; it becomes
 *    `object-position` so a portrait crop of a landscape hero keeps the
 *    subject in frame instead of centring blindly.
 */

type Props = {
  resource?: MediaDoc | number | string | null
  alt?: string
  sizes?: string
  className?: string
  imgClassName?: string
  priority?: boolean
  fill?: boolean
  width?: number
  height?: number
  /** Which generated size to prefer as the src. */
  preferSize?: 'thumbnail' | 'card' | 'portrait' | 'square' | 'wide' | 'hero' | 'og'
  /**
   * Rendered when there is no usable image.
   *
   * `<Media>` returns null for a missing resource, which is right for genuinely
   * optional images (a column icon, a caption photo) but wrong where the image
   * is load-bearing — an unpopulated relationship or a deleted file would leave
   * a product card as an empty box with a price under it, indistinguishable
   * from a broken page. Opt in where the image matters.
   */
  fallback?: React.ReactNode
}

const isMediaDoc = (value: unknown): value is MediaDoc =>
  Boolean(value) && typeof value === 'object' && 'url' in (value as Record<string, unknown>)

/**
 * Payload returns absolute URLs for uploads (it prefixes `serverURL`), but
 * `next/image` treats any absolute URL as *remote* and refuses to optimise it
 * unless its host is listed in `images.remotePatterns` — returning a 400 and a
 * broken image.
 *
 * Our own uploads are not remote. Stripping our origin turns them back into
 * root-relative paths, which the optimiser handles directly. Genuinely remote
 * URLs (a CDN, S3 with a custom domain) pass through untouched and are governed
 * by `remotePatterns` as intended.
 */
const toOptimisablePath = (url: string): string => {
  const origin = process.env.NEXT_PUBLIC_SERVER_URL
  if (origin && url.startsWith(origin)) return url.slice(origin.length) || '/'
  return url
}

export const Media: React.FC<Props> = ({
  resource,
  alt,
  sizes = '100vw',
  className = '',
  imgClassName = '',
  priority = false,
  fill = true,
  width,
  height,
  preferSize,
  fallback,
}) => {
  if (!isMediaDoc(resource)) return <>{fallback ?? null}</>

  const sized = preferSize ? resource.sizes?.[preferSize] : undefined
  const rawSrc = sized?.url ?? resource.url
  if (!rawSrc) return <>{fallback ?? null}</>
  const src = toOptimisablePath(rawSrc)

  // `alt` is required on the Media collection, so an empty string here is an
  // explicit "decorative" signal rather than an oversight.
  const altText = alt ?? resource.alt ?? ''

  const focal =
    typeof resource.focalX === 'number' && typeof resource.focalY === 'number'
      ? `${resource.focalX}% ${resource.focalY}%`
      : '50% 50%'

  if (fill) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <NextImage
          src={src}
          alt={altText}
          fill
          sizes={sizes}
          priority={priority}
          loading={priority ? undefined : 'lazy'}
          className={`object-cover ${imgClassName}`}
          style={{ objectPosition: focal }}
        />
      </div>
    )
  }

  return (
    <NextImage
      src={src}
      alt={altText}
      width={width ?? sized?.width ?? resource.width ?? 1200}
      height={height ?? sized?.height ?? resource.height ?? 1500}
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : 'lazy'}
      className={`${className} ${imgClassName}`}
      style={{ objectPosition: focal }}
    />
  )
}

/**
 * Common `sizes` values, named so call sites read as intent.
 * Each string describes the rendered width of the image at each breakpoint.
 */
export const SIZES = {
  full: '100vw',
  /** 4-up on desktop, 3-up tablet, 2-up phone. */
  productCard: '(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw',
  /** 3-up on desktop. */
  thirdColumn: '(min-width: 768px) 33vw, 100vw',
  half: '(min-width: 768px) 50vw, 100vw',
  /** Small square thumbnails in the gallery strip. */
  thumb: '96px',
  avatar: '64px',
} as const

/**
 * Background video lives in its own client component — it needs to read
 * `prefers-reduced-motion` and drive playback, neither of which the server can do.
 */
export { CmsVideo } from './CmsVideo'
