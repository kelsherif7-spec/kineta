'use client'

import React from 'react'
import Script from 'next/script'
import { useConsent } from '@/components/consent/ConsentProvider'
import type { TrackingScript } from '@/payload-types'
import { buildSnippet } from './snippets'

/**
 * Renders enabled tracking scripts, gated on consent.
 *
 * The server has already filtered on enabled/schedule/scope (see
 * `getActiveTrackingScripts`). What remains is the per-visitor decision, which
 * can only happen in the browser.
 *
 * Two properties matter:
 *
 *  - A script whose category is not consented is **never rendered**, not merely
 *    hidden. `next/script` only injects the tag when the component mounts, so a
 *    denied vendor makes no network request at all.
 *  - Snippets for known vendors are generated from a template in `snippets.ts`
 *    using only a validated ID. The ID is escaped before interpolation, so even
 *    a malformed value cannot break out of the string it sits in.
 *
 * Raw `customCode` is the one exception: it is Super-Admin-only by field access
 * and is injected verbatim, because a sanitiser that left it functional would
 * not be a meaningful boundary.
 */
export const TrackingScripts: React.FC<{
  scripts: TrackingScript[]
  position: 'head' | 'bodyStart' | 'bodyEnd'
}> = ({ scripts, position }) => {
  const { consent, ready } = useConsent()

  // Nothing renders until consent has been read from storage. This prevents a
  // one-frame window where an analytics tag fires before a stored "reject" is
  // known.
  if (!ready) return null

  const eligible = scripts.filter((script) => {
    if (script.placement !== position) return false

    const category = script.consentCategory ?? 'analytics'
    if (category === 'essential') return true
    return consent[category as keyof typeof consent] === true
  })

  if (eligible.length === 0) return null

  return (
    <>
      {eligible.map((script) => {
        const snippet = buildSnippet(script)
        if (!snippet) return null

        // GTM's <noscript> iframe must be plain markup, not a Script tag.
        if (position === 'bodyStart') {
          return (
            <div
              key={script.id}
              data-tracking={script.name}
              dangerouslySetInnerHTML={{ __html: snippet }}
            />
          )
        }

        return (
          <Script
            key={script.id}
            id={`tracking-${script.id}`}
            strategy={
              (script.loadStrategy as 'afterInteractive' | 'lazyOnload' | 'beforeInteractive') ??
              'afterInteractive'
            }
            dangerouslySetInnerHTML={{ __html: snippet }}
          />
        )
      })}
    </>
  )
}

/**
 * Custom meta tags, rendered into <head> by the page that needs them.
 * Separate from the script loader because meta tags are not consent-gated —
 * a verification tag sets no cookie and identifies nobody.
 */
export const TrackingMetaTags: React.FC<{ scripts: TrackingScript[] }> = ({ scripts }) => (
  <>
    {scripts.flatMap((script) =>
      (script.customMetaTags ?? []).map((tag, i) => (
        <meta key={`${script.id}-${i}`} name={tag.name} content={tag.content} />
      )),
    )}
  </>
)
