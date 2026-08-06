import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  Payload,
} from 'payload'

/**
 * On-demand cache invalidation.
 *
 * Every storefront route is statically rendered with a time-based
 * `revalidate`, which is what keeps the site fast. Without this hook that
 * window is also the *only* way a change reaches visitors — an editor would
 * publish a headline and then watch the old one sit there for up to an hour
 * with no indication anything had worked.
 *
 * These hooks purge the affected paths the moment a document is published, so
 * the `revalidate` values become a backstop rather than the mechanism.
 *
 * `next/cache` is imported dynamically on purpose. `payload.config.ts` is
 * loaded by the Payload CLI for `migrate` and `generate:importmap`, which run
 * outside Next entirely — a top-level import would break both.
 */

type Doc = Record<string, unknown>
type PathsFor = (doc: Doc) => string[]

const purge = async (paths: string[], payload: Payload): Promise<void> => {
  const unique = [...new Set(paths)].filter(Boolean)
  if (unique.length === 0) return

  try {
    const { revalidatePath } = await import('next/cache')
    for (const path of unique) revalidatePath(path)
    payload.logger.info(`Revalidated: ${unique.join(', ')}`)
  } catch (error) {
    // Seeding and migrations run outside a Next request, where this is a no-op
    // rather than a failure. Never let a cache purge break the write itself.
    payload.logger.warn({ err: error }, 'Cache revalidation skipped')
  }
}

/**
 * Whether a change is visible to the public.
 *
 * Drafts autosave — on Pages every 800ms — and purging the cache on each
 * keystroke would be pointless work against content nobody can see. The
 * exception is unpublishing, where the *previous* state was live and the page
 * must be dropped from the cache.
 */
const affectsPublic = (doc: Doc, previousDoc?: Doc): boolean => {
  if (doc._status === undefined) return true // collection has no drafts
  return doc._status === 'published' || previousDoc?._status === 'published'
}

export const revalidateAfterChange =
  (pathsFor: PathsFor): CollectionAfterChangeHook =>
  async ({ doc, previousDoc, req }) => {
    if (!affectsPublic(doc, previousDoc)) return doc

    // The previous doc's paths matter too: renaming a slug has to clear the
    // page that used to live at the old URL.
    const paths = [...pathsFor(doc), ...(previousDoc ? pathsFor(previousDoc) : [])]
    await purge(paths, req.payload)

    return doc
  }

export const revalidateAfterDelete =
  (pathsFor: PathsFor): CollectionAfterDeleteHook =>
  async ({ doc, req }) => {
    await purge(pathsFor(doc as Doc), req.payload)
    return doc
  }

/**
 * Globals drive the header, footer, announcement bar, and theme, so a change
 * to one can alter every page. `'layout'` purges the whole tree beneath `/`,
 * which is the honest scope here — anything narrower would leave stale copy in
 * the chrome of pages we failed to predict.
 */
export const revalidateGlobal = (): GlobalAfterChangeHook => async ({ doc, req }) => {
  try {
    const { revalidatePath } = await import('next/cache')
    revalidatePath('/', 'layout')
    req.payload.logger.info('Revalidated: / (layout)')
  } catch (error) {
    req.payload.logger.warn({ err: error }, 'Cache revalidation skipped')
  }
  return doc
}

// --- Path maps, one per collection ------------------------------------------
// The home page is stored as a normal page with slug `home` but serves at `/`.

export const pagePaths: PathsFor = (doc) =>
  doc.slug === 'home' ? ['/'] : [`/${String(doc.slug)}`]

export const productPaths: PathsFor = (doc) => [
  `/products/${String(doc.slug)}`,
  '/shop-all',
  '/', // best sellers
]

export const collectionPaths: PathsFor = (doc) => [
  `/collections/${String(doc.slug)}`,
  '/shop-all',
  '/',
]

export const postPaths: PathsFor = (doc) => [`/journal/${String(doc.slug)}`, '/journal']
