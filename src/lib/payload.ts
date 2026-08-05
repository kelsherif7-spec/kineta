import { getPayload } from 'payload'
import { cache } from 'react'
import { draftMode } from 'next/headers'
import config from '@payload-config'
import type { Config } from '@/payload-types'

/**
 * Data access for the storefront.
 *
 * Everything goes through Payload's Local API rather than HTTP: it runs
 * in-process, skips serialisation, and keeps access control applied. Each
 * getter is wrapped in React's `cache()` so a value fetched by the layout, the
 * page, and a block during one render costs a single query.
 */

export const getPayloadClient = cache(async () => getPayload({ config }))

/** True when an editor is previewing unpublished content. */
export const isDraftMode = async (): Promise<boolean> => {
  try {
    const { isEnabled } = await draftMode()
    return isEnabled
  } catch {
    return false
  }
}

type GlobalSlug = keyof Config['globals']

export const getGlobal = cache(async <T extends GlobalSlug>(slug: T, depth = 2) => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug, depth, overrideAccess: false }) as Promise<Config['globals'][T]>
})

export const getSiteSettings = cache(async () => getGlobal('site-settings'))
export const getNavigation = cache(async () => getGlobal('navigation'))
export const getAnnouncement = cache(async () => getGlobal('announcement-bar'))
export const getSeoDefaults = cache(async () => getGlobal('seo-defaults'))
export const getCookieConsent = cache(async () => getGlobal('cookie-consent', 1))

/** A page by slug. Returns null rather than throwing so callers can 404 cleanly. */
export const getPage = cache(async (slug: string, draft = false) => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    depth: 3,
    limit: 1,
    draft,
    overrideAccess: draft,
  })
  return result.docs[0] ?? null
})

export const getProduct = cache(async (slug: string, draft = false) => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'products',
    where: { slug: { equals: slug } },
    depth: 2,
    limit: 1,
    draft,
    overrideAccess: draft,
  })
  return result.docs[0] ?? null
})

export const getProductCollection = cache(async (slug: string, draft = false) => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'collections',
    where: { slug: { equals: slug } },
    depth: 2,
    limit: 1,
    draft,
    overrideAccess: draft,
  })
  return result.docs[0] ?? null
})

export const getPost = cache(async (slug: string, draft = false) => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    where: { slug: { equals: slug } },
    depth: 2,
    limit: 1,
    draft,
    overrideAccess: draft,
  })
  return result.docs[0] ?? null
})

/**
 * Scripts eligible to render for a given page.
 *
 * Filters on enabled + schedule + scope here, server-side, so a disabled or
 * expired tag never reaches the browser at all. Consent filtering happens
 * client-side afterwards, because consent is per-visitor.
 */
export const getActiveTrackingScripts = cache(
  async (opts: { pageType?: string; pageId?: string | number }) => {
    const payload = await getPayloadClient()
    const now = new Date().toISOString()

    const result = await payload.find({
      collection: 'tracking-scripts',
      where: {
        and: [
          { enabled: { equals: true } },
          {
            or: [
              { 'schedule.startDate': { exists: false } },
              { 'schedule.startDate': { less_than_equal: now } },
            ],
          },
          {
            or: [
              { 'schedule.endDate': { exists: false } },
              { 'schedule.endDate': { greater_than: now } },
            ],
          },
        ],
      },
      depth: 0,
      limit: 100,
      pagination: false,
    })

    return result.docs.filter((script) => {
      const scope = script.scope
      if (!scope || scope.mode === 'global') return true

      if (scope.mode === 'types') {
        return Boolean(opts.pageType && scope.pageTypes?.includes(opts.pageType as never))
      }

      if (scope.mode === 'pages') {
        if (!opts.pageId) return false
        const ids = (scope.pages ?? []).map((p) => (typeof p === 'object' ? p.id : p))
        return ids.some((id) => String(id) === String(opts.pageId))
      }

      return false
    })
  },
)

/** Resolve a redirect for an incoming path. Used by middleware. */
export const findRedirect = async (path: string) => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'redirects',
    where: { from: { equals: path } },
    limit: 1,
    depth: 0,
  })
  return result.docs[0] ?? null
}
