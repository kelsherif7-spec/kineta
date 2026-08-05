import React from 'react'
import { getPayloadClient } from '@/lib/payload'
import { formatDate } from '@/lib/format'

/**
 * Approved customer reviews.
 *
 * Only rows with `status: 'approved'` are ever queried, and the empty state is
 * a genuine empty state — there is no seeded placeholder rating anywhere in
 * this component. That is what allows the product page to emit AggregateRating
 * honestly: if this renders nothing, the schema omits the rating too.
 */
export const StarRating: React.FC<{ rating: number; className?: string }> = ({
  rating,
  className = '',
}) => (
  <span className={`inline-flex items-center gap-0.5 ${className}`}>
    <span className="sr-only">{rating} out of 5 stars</span>
    {[1, 2, 3, 4, 5].map((star) => (
      <svg
        key={star}
        width="14"
        height="14"
        viewBox="0 0 20 20"
        aria-hidden="true"
        className={star <= Math.round(rating) ? 'fill-current' : 'fill-current opacity-25'}
      >
        <path d="M10 1.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8L1.5 7.7l5.9-.9z" />
      </svg>
    ))}
  </span>
)

export const ProductReviews: React.FC<{
  productId?: string | number
  limit?: number
  emptyState?: string
}> = async ({ productId, limit = 6, emptyState = 'No reviews yet.' }) => {
  if (!productId) return null

  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'reviews',
    where: {
      and: [{ product: { equals: productId } }, { status: { equals: 'approved' } }],
    },
    sort: '-createdAt',
    limit,
    depth: 0,
  })

  const reviews = result.docs

  if (reviews.length === 0) {
    return (
      <div className="border border-dashed border-[var(--colour-line-strong)] p-8 text-center">
        <p className="text-sm opacity-75">{emptyState}</p>
        <p className="mt-2 text-xs opacity-55">
          Reviews appear here once verified customers have submitted them. We do not display
          placeholder ratings.
        </p>
      </div>
    )
  }

  const average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 border-b border-[var(--colour-line)] pb-4">
        <StarRating rating={average} className="text-[var(--colour-signal)]" />
        <p className="text-sm">
          <strong>{average.toFixed(1)}</strong> out of 5 · {result.totalDocs}{' '}
          {result.totalDocs === 1 ? 'review' : 'reviews'}
        </p>
      </div>

      <ul className="divide-y divide-[var(--colour-line)]">
        {reviews.map((review) => (
          <li key={review.id} className="py-6">
            <div className="flex flex-wrap items-center gap-3">
              <StarRating rating={review.rating} className="text-[var(--colour-signal)]" />
              <h3 className="font-semibold">{review.title}</h3>
              {review.verifiedPurchase ? (
                <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--colour-success)]">
                  Verified purchase
                </span>
              ) : null}
            </div>

            <p className="mt-2 text-sm opacity-85">{review.body}</p>

            <p className="mt-3 text-xs opacity-60">
              {review.authorName} · {formatDate(review.createdAt)}
              {review.sizePurchased ? ` · Size ${review.sizePurchased}` : ''}
              {review.fitFeedback
                ? ` · ${
                    review.fitFeedback === 'true'
                      ? 'True to size'
                      : review.fitFeedback === 'small'
                        ? 'Runs small'
                        : 'Runs large'
                  }`
                : ''}
            </p>

            {review.response ? (
              <div className="mt-3 border-l-2 border-[var(--colour-line-strong)] pl-3">
                <p className="text-xs font-semibold">KINETA replied</p>
                <p className="mt-1 text-sm opacity-80">{review.response}</p>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Fetch approved reviews for structured data. Kept separate so schema and UI cannot diverge. */
export const getApprovedReviews = async (productId: string | number) => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'reviews',
    where: {
      and: [{ product: { equals: productId } }, { status: { equals: 'approved' } }],
    },
    limit: 50,
    depth: 0,
  })

  return result.docs.map((review) => ({
    rating: review.rating,
    title: review.title,
    body: review.body,
    authorName: review.authorName,
    createdAt: review.createdAt,
  }))
}
