import React from 'react'
import Link from 'next/link'
import { BlockShell, SectionHeader } from './BlockShell'
import { Media, SIZES } from '@/components/ui/Media'
import { CmsLinkGroup } from '@/components/ui/CmsLink'
import { ProductReviews } from '@/components/product/ProductReviews'
import { getPayloadClient } from '@/lib/payload'
import { resolveLinkHref } from '@/lib/links'
import { contentGridColumns } from '@/lib/blocks'
import type { Testimonial } from '@/payload-types'

/**
 * Testimonials.
 *
 * Anything flagged `isPlaceholder` renders with a visible "illustrative" label.
 * That is a product decision, not a stylistic one: presenting invented quotes as
 * genuine customer feedback is a misleading commercial practice, and the label
 * is the thing that keeps the seeded demo content honest.
 */
export const TestimonialsBlock: React.FC<{ block: Record<string, unknown> }> = async ({ block }) => {
  let testimonials: Testimonial[] = []

  if (block.source === 'auto') {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'testimonials',
      limit: Number(block.limit ?? 3),
      sort: '-updatedAt',
      depth: 1,
    })
    testimonials = result.docs as Testimonial[]
  } else {
    testimonials = ((block.testimonials ?? []) as Array<Testimonial | number>).filter(
      (t): t is Testimonial => typeof t === 'object',
    )
  }

  if (testimonials.length === 0) return null

  const layout = String(block.layout ?? 'grid')
  const anyPlaceholder = testimonials.some((t) => t.isPlaceholder)

  const Quote: React.FC<{ testimonial: Testimonial; large?: boolean }> = ({
    testimonial,
    large,
  }) => (
    <figure className={large ? 'mx-auto max-w-[46ch] text-center' : ''}>
      <blockquote
        className={`font-display leading-tight ${
          large ? 'text-[length:var(--text-3xl)]' : 'text-[length:var(--text-lg)]'
        }`}
      >
        <p>“{testimonial.quote}”</p>
      </blockquote>
      <figcaption
        className={`mt-4 flex items-center gap-3 text-sm ${large ? 'justify-center' : ''}`}
      >
        {testimonial.image ? (
          <Media
            resource={testimonial.image as never}
            className="h-10 w-10 shrink-0 rounded-full"
            sizes={SIZES.avatar}
            preferSize="thumbnail"
          />
        ) : null}
        <span>
          <span className="block font-semibold">{testimonial.name}</span>
          {testimonial.context ? (
            <span className="block text-xs opacity-65">{testimonial.context}</span>
          ) : null}
        </span>
        {testimonial.isPlaceholder ? (
          <span className="ml-1 border border-current/30 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest opacity-60">
            Illustrative
          </span>
        ) : null}
      </figcaption>
    </figure>
  )

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
        align={(block.appearance as { align?: string })?.align}
      />

      {layout === 'feature' ? (
        <div className="mt-8">
          <Quote testimonial={testimonials[0]} large />
        </div>
      ) : layout === 'carousel' ? (
        <ul className="scroll-row mt-8 -mx-5 px-5 md:-mx-8 md:px-8" tabIndex={0} aria-label="Testimonials">
          {testimonials.map((testimonial) => (
            <li key={testimonial.id} className="w-[78vw] sm:w-[44vw] lg:w-[30vw]">
              <Quote testimonial={testimonial} />
            </li>
          ))}
        </ul>
      ) : (
        <div className={`mt-8 grid gap-8 ${contentGridColumns(String(testimonials.length))}`}>
          {testimonials.map((testimonial) => (
            <Quote key={testimonial.id} testimonial={testimonial} />
          ))}
        </div>
      )}

      {anyPlaceholder ? (
        <p className="mt-8 text-xs opacity-55">
          Quotes marked “Illustrative” are placeholder copy for this demonstration site, not
          statements from real customers.
        </p>
      ) : null}
    </BlockShell>
  )
}

/** Reviews section. Delegates to the shared component so the empty state matches the product page. */
export const ReviewsBlockView: React.FC<{
  block: Record<string, unknown>
  productId?: string | number
}> = ({ block, productId }) => (
  <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
    <SectionHeader
      eyebrow={block.eyebrow as string}
      heading={(block.heading as string) ?? 'Reviews'}
      headingLevel={block.headingLevel as string}
      intro={block.intro as string}
    />
    <div className="mt-6">
      <ProductReviews
        productId={productId}
        limit={Number(block.limit ?? 6)}
        emptyState={String(block.emptyState ?? 'No reviews yet.')}
      />
    </div>
  </BlockShell>
)

export const LifestyleGalleryBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const images = (block.images ?? []) as Array<Record<string, unknown>>
  const layout = String(block.layout ?? 'masonry')
  const cols = contentGridColumns(String(block.columns ?? '3'))

  const Figure: React.FC<{ row: Record<string, unknown>; tall?: boolean }> = ({ row, tall }) => {
    const href = row.link ? resolveLinkHref(row.link as never) : null
    const content = (
      <>
        <Media
          resource={row.image as never}
          className={`w-full ${tall ? 'aspect-[3/4]' : 'aspect-square'}`}
          sizes={SIZES.thirdColumn}
          preferSize="portrait"
        />
        {row.caption ? (
          <figcaption className="mt-1.5 text-xs opacity-65">{String(row.caption)}</figcaption>
        ) : null}
      </>
    )
    return (
      <figure>
        {href && href !== '#' ? (
          <Link href={href} className="group block">
            {content}
          </Link>
        ) : (
          content
        )}
      </figure>
    )
  }

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
      />

      {layout === 'scroll' ? (
        <ul className="scroll-row mt-8 -mx-5 px-5 md:-mx-8 md:px-8" tabIndex={0} aria-label="Gallery">
          {images.map((row, i) => (
            <li key={i} className="w-[62vw] sm:w-[34vw] md:w-[24vw]">
              <Figure row={row} />
            </li>
          ))}
        </ul>
      ) : (
        <div className={`mt-8 grid gap-3 md:gap-4 ${cols}`}>
          {images.map((row, i) => (
            // Masonry rhythm without a layout library: every third image is
            // taller, which breaks the grid enough to feel editorial.
            <Figure key={i} row={row} tall={layout === 'masonry' && i % 3 === 1} />
          ))}
        </div>
      )}
    </BlockShell>
  )
}

export const UgcGalleryBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const items = (block.items ?? []) as Array<Record<string, unknown>>

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
        align={(block.appearance as { align?: string })?.align}
      />

      {block.hashtag ? (
        <p className="mt-3 font-display text-[length:var(--text-2xl)] text-[var(--colour-signal)]">
          {String(block.hashtag)}
        </p>
      ) : null}

      <ul className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((item, i) => (
          <li key={i} className="group relative">
            <Media
              resource={item.image as never}
              className="aspect-square w-full"
              sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
              preferSize="square"
            />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 text-[11px] text-white">
              {String(item.handle)}
            </span>
          </li>
        ))}
      </ul>

      <CmsLinkGroup links={block.cta as never} className="mt-8" />

      {block.sourceNote ? (
        <p className="mt-5 text-xs opacity-55">{String(block.sourceNote)}</p>
      ) : null}
    </BlockShell>
  )
}

const KIND_LABELS: Record<string, string> = {
  ambassador: 'Ambassadors',
  instructor: 'Instructors',
  athlete: 'Athletes',
  team: 'The team',
}

export const PeopleSectionBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const people = (block.people ?? []) as Array<Record<string, unknown>>
  const anyFictional = people.some((p) => p.isFictional)

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={(block.eyebrow as string) ?? KIND_LABELS[String(block.kind ?? 'ambassador')]}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
      />

      <div className={`mt-8 grid gap-8 ${contentGridColumns(String(block.columns ?? '3'))}`}>
        {people.map((person, i) => (
          <article key={i}>
            <Media
              resource={person.image as never}
              className="aspect-[4/5] w-full"
              sizes={SIZES.thirdColumn}
              preferSize="portrait"
            />
            <div className="mt-4">
              <h3 className="font-display text-xl">
                {String(person.name)}
                {person.isFictional ? (
                  <span className="ml-2 border border-current/30 px-1.5 py-0.5 align-middle text-[9px] font-bold uppercase tracking-widest opacity-60">
                    Illustrative
                  </span>
                ) : null}
              </h3>
              <p className="text-sm font-semibold opacity-70">
                {String(person.role)}
                {person.location ? ` · ${String(person.location)}` : ''}
              </p>
              {person.quote ? (
                <blockquote className="mt-3 border-l-2 border-[var(--colour-signal)] pl-3 text-sm italic opacity-85">
                  “{String(person.quote)}”
                </blockquote>
              ) : null}
              {person.bio ? <p className="mt-3 text-sm opacity-75">{String(person.bio)}</p> : null}
            </div>
          </article>
        ))}
      </div>

      {anyFictional ? (
        <p className="mt-8 text-xs opacity-55">
          Profiles marked “Illustrative” are placeholder content. Publishing a real person’s name or
          likeness requires their written consent.
        </p>
      ) : null}
    </BlockShell>
  )
}

export const PressLogosBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const logos = (block.logos ?? []) as Array<Record<string, unknown>>

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        align="center"
      />

      <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
        {logos.map((logo, i) => (
          <li key={i} className={block.grayscale !== false ? 'opacity-55 grayscale' : ''}>
            <Media
              resource={logo.image as never}
              className="h-7 w-auto"
              fill={false}
              sizes="140px"
              alt={String(logo.name)}
            />
          </li>
        ))}
      </ul>
    </BlockShell>
  )
}

/**
 * Social feed.
 *
 * Renders fallback images only. A live embed sets marketing cookies and pulls
 * ~200kB of third-party JavaScript, so wiring one up is a deliberate decision
 * that belongs behind consent — the placeholder architecture is here, the
 * embed is not. See docs/INTEGRATIONS.md.
 */
export const SocialFeedBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const fallbacks = (block.fallbackImages ?? []) as Array<{ image?: unknown }>

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
        align="center"
      />

      <ul className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {fallbacks.map((row, i) => (
          <li key={i}>
            <Media
              resource={row.image as never}
              className="aspect-square w-full"
              sizes="(min-width: 640px) 25vw, 50vw"
              preferSize="square"
            />
          </li>
        ))}
      </ul>

      {block.profileUrl ? (
        <p className="mt-6 text-center">
          <a
            href={String(block.profileUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--outline btn--sm"
          >
            Follow us
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      ) : null}
    </BlockShell>
  )
}
