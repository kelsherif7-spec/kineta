import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPage, getPayloadClient, getSeoDefaults, isDraftMode } from '@/lib/payload'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { buildMetadata } from '@/lib/seo'
import { buildBreadcrumbs } from '@/lib/links'
import { breadcrumbSchema, graph } from '@/lib/schema'

/**
 * Every standard page: About, Sustainability, policies, campaign landing pages.
 *
 * `generateStaticParams` pre-renders the published set at build time; anything
 * created afterwards is rendered on first request and then cached, because
 * `dynamicParams` defaults to true.
 */
export const revalidate = 3600

type Args = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'pages',
    where: { _status: { equals: 'published' } },
    limit: 200,
    depth: 0,
    pagination: false,
  })

  return result.docs
    .filter((page) => page.slug && page.slug !== 'home')
    .map((page) => ({ slug: page.slug as string }))
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const [page, defaults] = await Promise.all([getPage(slug), getSeoDefaults()])

  if (!page) return { title: 'Page not found' }

  return buildMetadata({
    seo: page.seo,
    defaults: defaults ?? {},
    fallbackTitle: page.title,
    fallbackDescription: defaults?.defaultDescription,
    path: `/${slug}`,
  })
}

export default async function StandardPage({ params }: Args) {
  const { slug } = await params
  const draft = await isDraftMode()
  const page = await getPage(slug, draft)

  if (!page) notFound()

  const crumbs = buildBreadcrumbs.page(page.title, slug)
  const isPolicy = page.pageType === 'policy'

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: graph([breadcrumbSchema(crumbs)]) }}
      />

      {page.showBreadcrumbs !== false ? (
        <div className="container-page max-w-[1280px] pt-6">
          <Breadcrumbs crumbs={crumbs} />
        </div>
      ) : null}

      {/* Policy pages get a plain readable header and a prominent notice when
          the text has not yet been through legal review. Publishing unreviewed
          terms as though they were binding is the risk this guards against. */}
      {isPolicy ? (
        <div className="container-page max-w-[72ch] pt-8">
          <h1 className="text-[length:var(--text-4xl)]">{page.title}</h1>
          {page.effectiveDate ? (
            <p className="mt-3 text-sm opacity-65">
              Effective from{' '}
              {new Date(page.effectiveDate).toLocaleDateString('en-US', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          ) : null}

          {page.placeholderLegal ? (
            <div
              role="note"
              className="mt-6 border-l-4 border-[var(--colour-warning)] bg-black/4 p-4 text-sm"
            >
              <strong className="block">Placeholder text — not legal advice</strong>
              This page contains illustrative wording for a demonstration site. It has not been
              reviewed by a qualified lawyer and must not be relied on. Before trading, have a
              solicitor draft or review this policy for every market you sell into.
            </div>
          ) : null}
        </div>
      ) : null}

      <RenderBlocks blocks={page.layout as never} />
    </>
  )
}
