'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import { useConsent, type ConsentCategory } from './ConsentProvider'

/**
 * Cookie banner and preferences panel.
 *
 * Accessibility notes, since a consent banner is the first thing a screen
 * reader meets on the site:
 *  - The panel is a real `role="dialog"` with `aria-modal`, focus is moved into
 *    it, Escape closes it, and Tab is trapped inside while it is open.
 *  - Accept and Reject are the same element type, size, and visual weight.
 *    Making Reject harder to reach invalidates consent under UK/EU guidance —
 *    the CMS exposes this as a setting, and this component honours it.
 *  - The banner is rendered after main content in the DOM but is reachable
 *    immediately by keyboard, so it does not block access to the page.
 */

const CATEGORY_COPY: Record<
  ConsentCategory,
  { label: string; description: string; locked?: boolean }
> = {
  essential: {
    label: 'Strictly necessary',
    description:
      'Needed for the site to work — your basket, your sign-in, and security. These cannot be switched off.',
    locked: true,
  },
  functional: {
    label: 'Functional',
    description: 'Remembers preferences like your size and currency, and powers live chat.',
  },
  analytics: {
    label: 'Analytics',
    description: 'Helps us understand which pages work and which do not.',
  },
  advertising: {
    label: 'Advertising',
    description: 'Lets us measure our advertising and show you relevant ads elsewhere.',
  },
}

export const CookieBanner: React.FC = () => {
  const { consent, hasChosen, ready, acceptAll, rejectAll, save, bannerOpen, setBannerOpen } =
    useConsent()
  const [showDetail, setShowDetail] = useState(false)
  const [draft, setDraft] = useState(consent)
  const panelRef = useRef<HTMLDivElement>(null)
  const headingId = useId()

  const visible = ready && (!hasChosen || bannerOpen)

  useEffect(() => {
    setDraft(consent)
  }, [consent])

  // Move focus into the banner when it appears, and trap Tab inside the
  // preferences panel while it is open.
  useEffect(() => {
    if (!visible) return
    const node = panelRef.current
    if (!node) return

    const previouslyFocused = document.activeElement as HTMLElement | null
    node.querySelector<HTMLElement>('button, [href], input')?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && hasChosen) {
        setBannerOpen(false)
        return
      }
      if (event.key !== 'Tab' || !showDetail) return

      const focusable = node.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled])',
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      previouslyFocused?.focus?.()
    }
  }, [visible, showDetail, hasChosen, setBannerOpen])

  if (!visible) return null

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal={showDetail ? 'true' : 'false'}
      aria-labelledby={headingId}
      className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-[var(--colour-signal)] bg-[var(--colour-ink)] text-[var(--colour-on-ink)] on-dark"
    >
      <div className="container-page max-w-[1280px] py-5">
        <h2 id={headingId} className="font-display text-lg">
          Cookies
        </h2>
        <p className="mt-2 max-w-[70ch] text-sm opacity-85">
          We use cookies to run the shop, understand how it is used, and — with your permission — to
          measure our advertising. You can change your mind at any time from the link in the footer.{' '}
          <a href="/cookie-policy" className="underline underline-offset-2">
            Cookie policy
          </a>
        </p>

        {showDetail ? (
          <fieldset className="mt-5 grid gap-3 sm:grid-cols-2">
            <legend className="sr-only">Choose which cookies to allow</legend>
            {(Object.keys(CATEGORY_COPY) as ConsentCategory[]).map((key) => {
              const copy = CATEGORY_COPY[key]
              return (
                <label
                  key={key}
                  className="flex cursor-pointer gap-3 border border-white/15 p-3"
                  htmlFor={`consent-${key}`}
                >
                  <input
                    id={`consent-${key}`}
                    type="checkbox"
                    className="mt-1 h-4 w-4 shrink-0 accent-[var(--colour-signal)]"
                    checked={copy.locked ? true : draft[key]}
                    disabled={copy.locked}
                    onChange={(e) => setDraft({ ...draft, [key]: e.target.checked })}
                  />
                  <span>
                    <span className="block text-sm font-semibold">
                      {copy.label}
                      {copy.locked ? (
                        <span className="ml-2 text-xs font-normal opacity-70">Always on</span>
                      ) : null}
                    </span>
                    <span className="mt-1 block text-xs opacity-75">{copy.description}</span>
                  </span>
                </label>
              )
            })}
          </fieldset>
        ) : null}

        {/* Equal prominence: same element, same classes, same size. */}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button type="button" className="btn btn--primary sm:min-w-[160px]" onClick={acceptAll}>
            Accept all
          </button>
          <button type="button" className="btn btn--primary sm:min-w-[160px]" onClick={rejectAll}>
            Reject all
          </button>
          {showDetail ? (
            <button
              type="button"
              className="btn btn--outline sm:min-w-[160px]"
              onClick={() => save(draft)}
            >
              Save choices
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--outline sm:min-w-[160px]"
              onClick={() => setShowDetail(true)}
              aria-expanded={showDetail}
            >
              Choose
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/** Footer link that reopens the banner. Required so consent stays withdrawable. */
export const CookiePreferencesLink: React.FC<{ className?: string }> = ({ className }) => {
  const { reopen } = useConsent()
  return (
    <button type="button" onClick={reopen} className={className}>
      Cookie preferences
    </button>
  )
}
