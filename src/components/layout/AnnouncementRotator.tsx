'use client'

import React, { useEffect, useState } from 'react'
import { CmsLink } from '@/components/ui/CmsLink'
import type { StoredLink } from '@/lib/links'

const BACKGROUNDS: Record<string, string> = {
  ink: 'bg-[var(--colour-ink)] text-[var(--colour-on-ink)] on-dark',
  signal: 'bg-[var(--colour-signal)] text-[var(--colour-on-signal)]',
  moss: 'bg-[var(--colour-moss)] text-[var(--colour-on-moss)] on-dark',
  chalk: 'bg-[var(--colour-ink)]/5 text-[var(--colour-ink)]',
}

/**
 * Rotating announcement strip.
 *
 * Accessibility decisions worth stating:
 *  - Rotation stops entirely when the visitor prefers reduced motion, and
 *    pauses on hover and on keyboard focus. WCAG 2.2 (2.2.2) requires
 *    auto-updating content to be pausable.
 *  - All messages are in the DOM; inactive ones are `hidden`, so a screen
 *    reader is not interrupted by content swapping under it.
 *  - Dismissal is remembered per session only. A permanent dismissal would
 *    mean a shopper never sees a genuinely new offer.
 */
export const AnnouncementRotator: React.FC<{
  messages: Array<{ text: string; link: StoredLink | null }>
  background: string
  rotationSeconds: number
  dismissible: boolean
}> = ({ messages, background, rotationSeconds, dismissible }) => {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    try {
      if (sessionStorage.getItem('kineta.announcement.dismissed') === '1') setDismissed(true)
    } catch {
      /* storage unavailable — show the bar */
    }
  }, [])

  useEffect(() => {
    if (messages.length < 2 || paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % messages.length),
      Math.max(3, rotationSeconds) * 1000,
    )
    return () => window.clearInterval(timer)
  }, [messages.length, paused, rotationSeconds])

  if (dismissed || messages.length === 0) return null

  const dismiss = () => {
    setDismissed(true)
    try {
      sessionStorage.setItem('kineta.announcement.dismissed', '1')
    } catch {
      /* no-op */
    }
  }

  return (
    <div
      className={`${BACKGROUNDS[background] ?? BACKGROUNDS.ink} relative text-center`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="container-page max-w-[1280px] py-2.5 text-xs font-medium tracking-wide">
        {messages.map((message, i) => (
          <p key={i} hidden={i !== index} className="m-0">
            {message.link?.label || message.link?.url || message.link?.reference ? (
              <CmsLink link={{ ...message.link, label: message.text }} className="underline-offset-4 hover:underline" />
            ) : (
              message.text
            )}
          </p>
        ))}
      </div>

      {dismissible ? (
        <button
          type="button"
          onClick={dismiss}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-lg leading-none opacity-70 transition-opacity hover:opacity-100"
          aria-label="Dismiss announcement"
        >
          <span aria-hidden="true">×</span>
        </button>
      ) : null}
    </div>
  )
}
