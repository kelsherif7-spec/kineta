/**
 * Shared logic for rendering page-builder blocks.
 */

type Visibility = {
  hidden?: boolean | null
  devices?: string | null
  startDate?: string | null
  endDate?: string | null
} | null | undefined

/**
 * Whether a section should render right now.
 *
 * Scheduling is evaluated at request time on the server, not by a cron job, so
 * a sale banner appears and disappears at exactly the configured moment with no
 * moving parts. The cost is that pages carrying scheduled sections must not be
 * cached indefinitely — see `revalidate` in the page routes.
 */
export const isBlockVisible = (visibility: Visibility, now = new Date()): boolean => {
  if (!visibility) return true
  if (visibility.hidden) return false

  if (visibility.startDate) {
    const start = new Date(visibility.startDate)
    if (!Number.isNaN(start.getTime()) && now < start) return false
  }

  if (visibility.endDate) {
    const end = new Date(visibility.endDate)
    if (!Number.isNaN(end.getTime()) && now > end) return false
  }

  return true
}

/**
 * Device targeting is applied with CSS rather than by omitting the markup.
 * Rendering server-side and hiding with a media query keeps the HTML identical
 * for every visitor, which is what makes the page cacheable at the CDN.
 */
export const deviceClass = (devices?: string | null): string => {
  if (devices === 'mobile') return 'md:hidden'
  if (devices === 'desktop') return 'hidden md:block'
  return ''
}

type Appearance = {
  background?: string | null
  width?: string | null
  align?: string | null
  paddingTop?: string | null
  paddingBottom?: string | null
  anchorId?: string | null
  className?: string | null
} | null | undefined

const WIDTHS: Record<string, string> = {
  narrow: 'max-w-[68ch]',
  contained: 'max-w-[1280px]',
  wide: 'max-w-[1600px]',
  full: 'max-w-none',
}

const PADDING_TOP: Record<string, string> = {
  none: 'pt-0',
  sm: 'pt-8 md:pt-12',
  md: 'pt-14 md:pt-20',
  lg: 'pt-20 md:pt-28',
  xl: 'pt-28 md:pt-40',
}

const PADDING_BOTTOM: Record<string, string> = {
  none: 'pb-0',
  sm: 'pb-8 md:pb-12',
  md: 'pb-14 md:pb-20',
  lg: 'pb-20 md:pb-28',
  xl: 'pb-28 md:pb-40',
}

const ALIGN: Record<string, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

export const appearanceClasses = (appearance: Appearance) => ({
  width: WIDTHS[appearance?.width ?? 'contained'] ?? WIDTHS.contained,
  paddingTop: PADDING_TOP[appearance?.paddingTop ?? 'md'] ?? PADDING_TOP.md,
  paddingBottom: PADDING_BOTTOM[appearance?.paddingBottom ?? 'md'] ?? PADDING_BOTTOM.md,
  align: ALIGN[appearance?.align ?? 'left'] ?? ALIGN.left,
  custom: appearance?.className ?? '',
  anchorId: appearance?.anchorId ?? undefined,
  background: appearance?.background ?? 'none',
})

/** Grid column classes. Mobile is always 2-up for products — 1-up wastes the screen. */
export const productGridColumns = (desktop: string | null | undefined): string => {
  switch (desktop) {
    case '2':
      return 'grid-cols-2'
    case '3':
      return 'grid-cols-2 md:grid-cols-3'
    default:
      return 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
  }
}

export const contentGridColumns = (desktop: string | null | undefined): string => {
  switch (desktop) {
    case '2':
      return 'grid-cols-1 sm:grid-cols-2'
    case '4':
      return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
    default:
      return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
  }
}

export const ASPECT_RATIOS: Record<string, string> = {
  portrait: 'aspect-[4/5]',
  square: 'aspect-square',
  landscape: 'aspect-[3/2]',
}
