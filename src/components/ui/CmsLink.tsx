import React from 'react'
import Link from 'next/link'
import { resolveLinkHref, type StoredLink } from '@/lib/links'

const APPEARANCE_CLASSES: Record<string, string> = {
  primary: 'btn btn--primary',
  secondary: 'btn btn--secondary',
  outline: 'btn btn--outline',
  link: 'btn btn--link',
}

const SIZE_CLASSES: Record<string, string> = {
  sm: 'btn--sm',
  md: '',
  lg: 'btn--lg',
}

/**
 * Renders a CMS-authored link.
 *
 * Handles three things components should not each reinvent:
 *  - Resolving the stored reference to a real path.
 *  - `rel="noopener"` on new-tab links, which prevents the opened page from
 *    reaching back through `window.opener`.
 *  - Telling assistive technology that a link opens in a new tab, since the
 *    visual cue (a new window appearing) is not available to everyone.
 */
export const CmsLink: React.FC<{
  link?: StoredLink | null
  className?: string
  children?: React.ReactNode
  /** Overrides the stored appearance — used where the layout dictates the style. */
  appearance?: string
  onClick?: () => void
}> = ({ link, className = '', children, appearance, onClick }) => {
  if (!link) return null

  const href = resolveLinkHref(link)
  const label = children ?? link.label
  if (!label) return null

  const style = appearance ?? link.appearance ?? undefined
  const classes = [
    style ? APPEARANCE_CLASSES[style] ?? '' : '',
    style && link.size ? SIZE_CLASSES[link.size] ?? '' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const external = /^https?:\/\//i.test(href)
  const newTab = Boolean(link.newTab)

  if (external || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
    return (
      <a
        href={href}
        className={classes}
        onClick={onClick}
        {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {label}
        {newTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
      </a>
    )
  }

  return (
    <Link
      href={href}
      className={classes}
      onClick={onClick}
      {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {label}
      {newTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </Link>
  )
}

/** A row of CTA buttons from a `links` array. */
export const CmsLinkGroup: React.FC<{
  links?: Array<{ link?: StoredLink | null }> | null
  className?: string
}> = ({ links, className = '' }) => {
  if (!links?.length) return null
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      {links.map((row, i) => (
        <CmsLink key={i} link={row.link} />
      ))}
    </div>
  )
}
