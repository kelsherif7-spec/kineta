import React from 'react'
import Link from 'next/link'
import type { Crumb } from '@/lib/links'

/**
 * Breadcrumb trail.
 *
 * The last crumb is the current page: rendered as text with `aria-current`
 * rather than a link, because linking a page to itself is a known screen-reader
 * annoyance and gives a keyboard user a tab stop that does nothing.
 *
 * BreadcrumbList structured data is emitted by the page, not here — the page
 * already builds a JSON-LD `@graph`, and two separate scripts would compete.
 */
export const Breadcrumbs: React.FC<{ crumbs: Crumb[]; className?: string }> = ({
  crumbs,
  className = '',
}) => {
  if (crumbs.length < 2) return null

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-xs opacity-70">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1
          return (
            <li key={crumb.href} className="flex items-center gap-1.5">
              {isLast ? (
                <span aria-current="page" className="font-medium">
                  {crumb.label}
                </span>
              ) : (
                <>
                  <Link href={crumb.href} className="hover:underline underline-offset-2">
                    {crumb.label}
                  </Link>
                  <span aria-hidden="true" className="opacity-50">
                    /
                  </span>
                </>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
