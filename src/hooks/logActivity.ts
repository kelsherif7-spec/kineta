import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

/**
 * Append-only audit trail for consequential back-office changes.
 *
 * Only attached to collections where "who changed this, and when" is a question
 * someone will actually ask: users, products, pricing, tracking scripts, and
 * published content. Logging every media thumbnail regeneration would bury the
 * signal.
 *
 * Failures here are swallowed: an audit-log write must never be the reason an
 * editor loses their work. Errors are surfaced to the server logs instead.
 */
export const logActivity =
  (label: string): CollectionAfterChangeHook =>
  async ({ doc, previousDoc, operation, req, collection, context }) => {
    if (context?.skipActivityLog) return doc
    if (!req.user) return doc

    try {
      const changedFields =
        operation === 'update' && previousDoc
          ? Object.keys(doc).filter((key) => {
              if (['updatedAt', 'createdAt', 'id'].includes(key)) return false
              return JSON.stringify(doc[key]) !== JSON.stringify(previousDoc[key])
            })
          : []

      // A status transition is the single most useful thing to see at a glance.
      const statusChange =
        previousDoc && doc._status !== previousDoc._status
          ? `${previousDoc._status ?? 'draft'} → ${doc._status}`
          : undefined

      await req.payload.create({
        collection: 'activity-log',
        data: {
          action: operation === 'create' ? 'create' : 'update',
          collectionLabel: label,
          collectionSlug: collection.slug,
          documentId: String(doc.id),
          documentTitle:
            doc.title ?? doc.name ?? doc.question ?? doc.email ?? `#${doc.id}`,
          user: req.user.id,
          userName: req.user.name ?? req.user.email,
          statusChange,
          changedFields: changedFields.join(', ') || undefined,
          ip: req.headers?.get?.('x-forwarded-for') ?? undefined,
        },
        overrideAccess: true,
      })
    } catch (error) {
      req.payload.logger.error({ err: error }, `Activity log write failed for ${label}`)
    }

    return doc
  }

export const logDeletion =
  (label: string): CollectionAfterDeleteHook =>
  async ({ doc, req, collection }) => {
    if (!req.user) return doc
    try {
      await req.payload.create({
        collection: 'activity-log',
        data: {
          action: 'delete',
          collectionLabel: label,
          collectionSlug: collection.slug,
          documentId: String(doc.id),
          documentTitle: doc.title ?? doc.name ?? `#${doc.id}`,
          user: req.user.id,
          userName: req.user.name ?? req.user.email,
        },
        overrideAccess: true,
      })
    } catch (error) {
      req.payload.logger.error({ err: error }, `Activity log write failed for ${label} deletion`)
    }
    return doc
  }
