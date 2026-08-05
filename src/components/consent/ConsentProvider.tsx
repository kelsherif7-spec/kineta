'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

/**
 * Consent state.
 *
 * Stored in localStorage rather than a cookie, deliberately: the record of
 * consent is not needed server-side (script gating happens in the browser), and
 * keeping it out of the cookie header avoids sending it on every request.
 *
 * The state is mirrored onto `window.__kinetaConsent` so non-React code — the
 * analytics helper, and any vendor snippet that checks before firing — can read
 * it synchronously without subscribing to React.
 */

export type ConsentCategory = 'essential' | 'functional' | 'analytics' | 'advertising'

export type ConsentState = Record<ConsentCategory, boolean>

const STORAGE_KEY = 'kineta.consent.v1'

const DENIED: ConsentState = {
  essential: true, // Always on — the site cannot function without it.
  functional: false,
  analytics: false,
  advertising: false,
}

type ConsentContextValue = {
  consent: ConsentState
  /** Null until the visitor has made a choice — drives whether the banner shows. */
  hasChosen: boolean
  /** False during the first paint, before localStorage has been read. */
  ready: boolean
  acceptAll: () => void
  rejectAll: () => void
  save: (next: Partial<ConsentState>) => void
  reopen: () => void
  bannerOpen: boolean
  setBannerOpen: (open: boolean) => void
}

const ConsentContext = createContext<ConsentContextValue | null>(null)

type StoredConsent = { state: ConsentState; timestamp: number }

const readStored = (maxAgeDays: number): StoredConsent | null => {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredConsent
    if (!parsed?.state || typeof parsed.timestamp !== 'number') return null

    // Consent expires. Six months is the common regulatory guidance, and a
    // stale "accept" from a year ago is not informed consent.
    const ageDays = (Date.now() - parsed.timestamp) / 86_400_000
    if (ageDays > maxAgeDays) return null

    return parsed
  } catch {
    return null
  }
}

export const ConsentProvider: React.FC<{
  children: React.ReactNode
  reconsentDays?: number
}> = ({ children, reconsentDays = 182 }) => {
  const [consent, setConsent] = useState<ConsentState>(DENIED)
  const [hasChosen, setHasChosen] = useState(false)
  const [ready, setReady] = useState(false)
  const [bannerOpen, setBannerOpen] = useState(false)

  // Read once on mount. Until this runs, everything is denied — which is the
  // correct default, and means no non-essential script can fire on first paint.
  useEffect(() => {
    const stored = readStored(reconsentDays)
    if (stored) {
      setConsent(stored.state)
      setHasChosen(true)
    }
    setReady(true)
  }, [reconsentDays])

  // Mirror to window for non-React consumers.
  useEffect(() => {
    if (typeof window === 'undefined') return
    window.__kinetaConsent = consent

    // Google Consent Mode v2. Sent whether or not GA is installed — harmless
    // if it is not, and essential if it is, because gtag buffers these.
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({
      event: 'consent_update',
      analytics_storage: consent.analytics ? 'granted' : 'denied',
      ad_storage: consent.advertising ? 'granted' : 'denied',
      ad_user_data: consent.advertising ? 'granted' : 'denied',
      ad_personalization: consent.advertising ? 'granted' : 'denied',
      functionality_storage: consent.functional ? 'granted' : 'denied',
      personalization_storage: consent.functional ? 'granted' : 'denied',
      security_storage: 'granted',
    })
  }, [consent])

  const persist = useCallback((next: ConsentState) => {
    setConsent(next)
    setHasChosen(true)
    setBannerOpen(false)
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ state: next, timestamp: Date.now() } satisfies StoredConsent),
      )
    } catch {
      // Private browsing with storage disabled. Consent then lasts for the
      // session only, which is the safe failure mode.
    }
  }, [])

  const value = useMemo<ConsentContextValue>(
    () => ({
      consent,
      hasChosen,
      ready,
      bannerOpen,
      setBannerOpen,
      acceptAll: () =>
        persist({ essential: true, functional: true, analytics: true, advertising: true }),
      rejectAll: () => persist({ ...DENIED }),
      save: (partial) => persist({ ...consent, ...partial, essential: true }),
      reopen: () => setBannerOpen(true),
    }),
    [consent, hasChosen, ready, bannerOpen, persist],
  )

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>
}

export const useConsent = (): ConsentContextValue => {
  const ctx = useContext(ConsentContext)
  if (!ctx) {
    throw new Error('useConsent must be used inside <ConsentProvider>')
  }
  return ctx
}
