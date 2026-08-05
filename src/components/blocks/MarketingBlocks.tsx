import React from 'react'
import Link from 'next/link'
import { BlockShell, SectionHeader } from './BlockShell'
import { Media, SIZES } from '@/components/ui/Media'
import { CmsLinkGroup } from '@/components/ui/CmsLink'
import { RichText, richTextToPlain } from '@/components/ui/RichText'
import { NewsletterForm } from '@/components/forms/NewsletterForm'
import { DynamicForm } from '@/components/forms/DynamicForm'
import { FaqAccordion } from '@/components/ui/FaqAccordion'
import { CountdownClock } from '@/components/ui/CountdownClock'
import { CopyCodeButton } from '@/components/ui/CopyCodeButton'
import { getPayloadClient } from '@/lib/payload'
import { formatDate } from '@/lib/format'
import { faqSchema, graph } from '@/lib/schema'
import type { Form, Post, Faq } from '@/payload-types'

export const NewsletterSignupBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const form = block.form as Form | number | null
  const formId = typeof form === 'object' && form ? String(form.id) : undefined
  const layout = String(block.layout ?? 'inline')
  const dark = ['ink', 'moss', 'signal', 'image'].includes(
    String((block.appearance as { background?: string })?.background),
  )

  const content = (
    <>
      <h2 className="text-[length:var(--text-3xl)]">{String(block.heading ?? '')}</h2>
      {block.incentive ? (
        <p className="mt-2 font-display text-[length:var(--text-xl)] text-[var(--colour-signal)]">
          {String(block.incentive)}
        </p>
      ) : null}
      {block.body ? <p className="mt-3 max-w-[48ch] opacity-80">{String(block.body)}</p> : null}
    </>
  )

  const form_ = (
    <NewsletterForm
      formId={formId}
      variant={dark ? 'dark' : 'light'}
      consentText={String(block.consentText ?? '')}
      className="max-w-md"
    />
  )

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      {layout === 'image' && block.image ? (
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
          <Media
            resource={block.image as never}
            className="aspect-[4/3] w-full"
            sizes={SIZES.half}
            preferSize="wide"
          />
          <div>
            {content}
            <div className="mt-6">{form_}</div>
          </div>
        </div>
      ) : layout === 'centered' ? (
        <div className="mx-auto max-w-[52ch] text-center">
          {content}
          <div className="mt-6 flex justify-center">
            <div className="w-full max-w-md text-left">{form_}</div>
          </div>
        </div>
      ) : (
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
          <div>{content}</div>
          {form_}
        </div>
      )}
    </BlockShell>
  )
}

/**
 * FAQ accordion.
 *
 * Emits FAQPage structured data only when the editor has enabled it *and* the
 * answers are genuinely rendered on the page — the schema is built from the
 * same `answerText` that the accordion displays, so the two cannot disagree.
 */
export const FaqAccordionBlock: React.FC<{ block: Record<string, unknown> }> = async ({ block }) => {
  let faqs: Faq[] = []

  if (block.source === 'manual') {
    faqs = ((block.faqs ?? []) as Array<Faq | number>).filter(
      (f): f is Faq => typeof f === 'object',
    )
  } else if (block.category) {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'faqs',
      where: { category: { equals: block.category } },
      sort: 'displayOrder',
      limit: 50,
      depth: 0,
    })
    faqs = result.docs as Faq[]
  }

  if (faqs.length === 0) return null

  const items = faqs.map((faq) => ({
    id: String(faq.id),
    question: faq.question,
    answer: <RichText data={faq.answer as never} />,
    answerText: richTextToPlain(faq.answer as never),
  }))

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      {block.emitSchema !== false ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: graph([faqSchema(items.map((i) => ({ question: i.question, answerText: i.answerText })))]),
          }}
        />
      ) : null}

      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
      />

      <div className="mt-8 max-w-[76ch]">
        <FaqAccordion items={items} />
      </div>

      <CmsLinkGroup links={block.cta as never} className="mt-8" />
    </BlockShell>
  )
}

export const CountdownTimerBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => (
  <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
    <div className="mx-auto max-w-[48ch] text-center">
      <h2 className="text-[length:var(--text-3xl)]">{String(block.heading ?? '')}</h2>
      {block.body ? <p className="mt-3 opacity-80">{String(block.body)}</p> : null}

      <CountdownClock
        endsAt={String(block.endsAt ?? '')}
        expiredMessage={String(block.expiredMessage ?? '')}
        hideWhenExpired={Boolean(block.hideWhenExpired)}
        className="mt-7"
      />

      <CmsLinkGroup links={block.cta as never} className="mt-7 justify-center" />
    </div>
  </BlockShell>
)

export const PromotionalOfferBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => (
  <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
    <div className={block.image ? 'grid items-center gap-8 md:grid-cols-2 md:gap-14' : 'mx-auto max-w-[52ch] text-center'}>
      <div>
        <h2 className="text-[length:var(--text-3xl)]">{String(block.heading ?? '')}</h2>
        {block.body ? <p className="mt-3 opacity-80">{String(block.body)}</p> : null}

        {block.code ? (
          <div className="mt-5">
            {block.showCopyButton !== false ? (
              <CopyCodeButton code={String(block.code)} />
            ) : (
              <p className="inline-block border-2 border-dashed border-current px-4 py-2 font-display text-xl tracking-widest">
                {String(block.code)}
              </p>
            )}
          </div>
        ) : null}

        <CmsLinkGroup links={block.cta as never} className={`mt-6 ${block.image ? '' : 'justify-center'}`} />

        {block.terms ? (
          <p className="mt-6 max-w-[60ch] text-[11px] leading-relaxed opacity-60">
            {String(block.terms)}
          </p>
        ) : null}
      </div>

      {block.image ? (
        <Media
          resource={block.image as never}
          className="aspect-[3/2] w-full"
          sizes={SIZES.half}
          preferSize="wide"
        />
      ) : null}
    </div>
  </BlockShell>
)

export const BlogPreviewBlock: React.FC<{ block: Record<string, unknown> }> = async ({ block }) => {
  let posts: Post[] = []

  if (block.source === 'manual') {
    posts = ((block.posts ?? []) as Array<Post | number>).filter(
      (p): p is Post => typeof p === 'object',
    )
  } else {
    const payload = await getPayloadClient()
    const category = block.category as { id?: number | string } | null
    const result = await payload.find({
      collection: 'posts',
      where: category?.id ? { category: { equals: category.id } } : {},
      sort: '-publishedAt',
      limit: Number(block.limit ?? 3),
      depth: 1,
    })
    posts = result.docs as Post[]
  }

  if (posts.length === 0) return null

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader
          eyebrow={block.eyebrow as string}
          heading={block.heading as string}
          headingLevel={block.headingLevel as string}
          intro={block.intro as string}
        />
        <CmsLinkGroup links={block.cta as never} className="shrink-0" />
      </div>

      <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <article key={post.id}>
            <Link href={`/journal/${post.slug}`} className="group block">
              <Media
                resource={post.featuredImage as never}
                className="aspect-[3/2] w-full"
                sizes={SIZES.thirdColumn}
                preferSize="wide"
              />
              <div className="mt-4">
                <p className="eyebrow">
                  {typeof post.category === 'object' && post.category
                    ? post.category.title
                    : 'Journal'}
                  {post.publishedAt ? ` · ${formatDate(post.publishedAt)}` : ''}
                </p>
                <h3 className="mt-2 font-display text-xl group-hover:underline underline-offset-4">
                  {post.title}
                </h3>
                <p className="mt-2 text-sm opacity-75">{post.excerpt}</p>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </BlockShell>
  )
}

export const ContactFormBlockView: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const form = block.form as Form | number | null
  if (!form || typeof form !== 'object') return null

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
      />

      <div className={`mt-8 ${block.sidebar ? 'grid gap-10 lg:grid-cols-[1.4fr_1fr]' : 'max-w-2xl'}`}>
        <DynamicForm form={form} />
        {block.sidebar ? (
          <aside className="border-t border-[var(--colour-line)] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <RichText data={block.sidebar as never} />
          </aside>
        ) : null}
      </div>
    </BlockShell>
  )
}

export const StoreLocatorBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const locations = (block.locations ?? []) as Array<Record<string, unknown>>

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
      />

      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {locations.map((location, i) => (
          <li key={i} className="border-t-2 border-current/20 pt-4">
            <h3 className="font-display text-lg">
              {String(location.name)}
              {location.isPlaceholder ? (
                <span className="ml-2 border border-current/30 px-1.5 py-0.5 align-middle text-[9px] font-bold uppercase tracking-widest opacity-60">
                  Example
                </span>
              ) : null}
            </h3>
            <address className="mt-2 text-sm not-italic opacity-75">
              {String(location.addressLine1)}
              {location.addressLine2 ? <><br />{String(location.addressLine2)}</> : null}
              <br />
              {String(location.city)} {location.postcode ? String(location.postcode) : ''}
              <br />
              {String(location.country)}
            </address>
            {location.hours ? (
              <p className="mt-2 whitespace-pre-line text-xs opacity-65">{String(location.hours)}</p>
            ) : null}
          </li>
        ))}
      </ul>

      <p className="mt-8 max-w-[68ch] text-xs opacity-55">
        Locations marked “Example” are placeholder entries for this demonstration site. A map
        integration is not implemented — see the developer documentation for how to add one.
      </p>
    </BlockShell>
  )
}
