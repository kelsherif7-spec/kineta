import React from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'

/**
 * Replaces Payload's default "here are your collections" dashboard with a
 * task-oriented one.
 *
 * The three counts shown are the ones that actually cost money if ignored:
 * variants that have sold out, reviews waiting on moderation, and unread
 * enquiries. Placeholder content is surfaced too, because the single biggest
 * risk with a seeded site is publishing the illustrative copy by accident.
 */
export const DashboardWelcome: React.FC = async () => {
  const payload = await getPayload({ config })

  const [outOfStock, pendingReviews, newSubmissions, placeholderMedia, draftPages] =
    await Promise.all([
      payload
        .count({ collection: 'products', where: { inventoryStatus: { equals: 'outOfStock' } }, overrideAccess: true })
        .catch(() => ({ totalDocs: 0 })),
      payload
        .count({ collection: 'reviews', where: { status: { equals: 'pending' } }, overrideAccess: true })
        .catch(() => ({ totalDocs: 0 })),
      payload
        .count({ collection: 'form-submissions', where: { status: { equals: 'new' } }, overrideAccess: true })
        .catch(() => ({ totalDocs: 0 })),
      payload
        .count({ collection: 'media', where: { licence: { equals: 'placeholder' } }, overrideAccess: true })
        .catch(() => ({ totalDocs: 0 })),
      payload
        .count({ collection: 'pages', where: { _status: { equals: 'draft' } }, overrideAccess: true })
        .catch(() => ({ totalDocs: 0 })),
    ])

  const cards = [
    { label: 'Products out of stock', value: outOfStock.totalDocs, href: '/admin/collections/products?where[inventoryStatus][equals]=outOfStock' },
    { label: 'Reviews awaiting approval', value: pendingReviews.totalDocs, href: '/admin/collections/reviews?where[status][equals]=pending' },
    { label: 'New enquiries', value: newSubmissions.totalDocs, href: '/admin/collections/form-submissions?where[status][equals]=new' },
    { label: 'Pages in draft', value: draftPages.totalDocs, href: '/admin/collections/pages?where[_status][equals]=draft' },
  ]

  return (
    <div style={{ marginBottom: '2rem' }}>
      <h2 style={{ marginBottom: '0.25rem' }}>Today</h2>
      <p style={{ opacity: 0.7, marginTop: 0, fontSize: '0.9rem' }}>
        Everything below links straight to the filtered list.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '0.75rem',
          marginTop: '1rem',
        }}
      >
        {cards.map((card) => (
          <a
            key={card.label}
            href={card.href}
            style={{
              display: 'block',
              padding: '1rem',
              background: 'var(--theme-elevation-50)',
              borderRadius: 4,
              textDecoration: 'none',
              color: 'inherit',
              border: '1px solid var(--theme-elevation-100)',
            }}
          >
            <div style={{ fontSize: '2rem', fontWeight: 700, lineHeight: 1 }}>{card.value}</div>
            <div style={{ fontSize: '0.85rem', opacity: 0.75, marginTop: '0.35rem' }}>
              {card.label}
            </div>
          </a>
        ))}
      </div>

      {placeholderMedia.totalDocs > 0 ? (
        <div className="kineta-notice" style={{ marginTop: '1.25rem' }} role="note">
          <strong>Before you go live</strong>
          {placeholderMedia.totalDocs} media file{placeholderMedia.totalDocs === 1 ? ' is' : 's are'}{' '}
          still marked as placeholder, and the seeded copy contains illustrative testimonials,
          example addresses, and unverified material claims. Work through{' '}
          <code>docs/PRE-LAUNCH-CHECKLIST.md</code> before taking a real order.
        </div>
      ) : null}
    </div>
  )
}
