import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayloadClient, getSeoDefaults } from '@/lib/payload'
import { Media, SIZES } from '@/components/ui/Media'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { buildMetadata } from '@/lib/seo'
import { formatDate } from '@/lib/format'
import { breadcrumbSchema, graph } from '@/lib/schema'
import type { Category } from '@/payload-types'

export const revalidate = 1800

export async function generateMetadata(): Promise<Metadata> {
  const defaults = await getSeoDefaults()
  return buildMetadata({
    seo: null,
    defaults: defaults ?? {},
    fallbackTitle: 'The Journal — training, running, and recovery',
    fallbackDescription:
      'Practical guidance on training, running, yoga, recovery, and how to get the most out of your kit. Written by the KINETA team.',
    path: '/journal',
  })
}

export default async function JournalIndex() {
  const payload = await getPayloadClient()

  const [posts, categories] = await Promise.all([
    payload.find({
      collection: 'posts',
      sort: '-publishedAt',
      limit: 24,
      depth: 1,
    }),
    payload.find({ collection: 'categories', limit: 20, depth: 0 }),
  ])

  const crumbs = [
    { label: 'Home', href: '/' },
    { label: 'Journal', href: '/journal' },
  ]

  const featured = posts.docs.find((p) => p.featured) ?? posts.docs[0]
  const rest = posts.docs.filter((p) => p.id !== featured?.id)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: graph([breadcrumbSchema(crumbs)]) }}
      />

      <div className="container-page max-w-[1440px] py-8">
        <Breadcrumbs crumbs={crumbs} className="mb-4" />
        <h1 className="text-[length:var(--text-4xl)]">The Journal</h1>
        <p className="mt-2 max-w-[60ch] opacity-75">
          Training, running, recovery, and the thinking behind what we make.
        </p>

        {categories.docs.length > 0 ? (
          <nav aria-label="Journal categories" className="mt-6">
            <ul className="scroll-row" tabIndex={0}>
              <li>
                <Link href="/journal" className="btn btn--secondary btn--sm">
                  All
                </Link>
              </li>
              {(categories.docs as Category[]).map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/journal/category/${category.slug}`}
                    className="btn btn--outline btn--sm"
                  >
                    {category.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        {posts.docs.length === 0 ? (
          <div className="mt-12 border border-dashed border-[var(--colour-line-strong)] p-16 text-center">
            <p className="font-display text-2xl">No posts yet</p>
            <p className="mt-2 text-sm opacity-70">
              Write the first one in the CMS under Content → Journal.
            </p>
          </div>
        ) : (
          <>
            {featured ? (
              <article className="mt-10">
                <Link href={`/journal/${featured.slug}`} className="group grid gap-6 md:grid-cols-2 md:gap-10">
                  <Media
                    resource={featured.featuredImage as never}
                    className="aspect-[3/2] w-full"
                    sizes={SIZES.half}
                    preferSize="wide"
                    priority
                  />
                  <div className="self-center">
                    <p className="eyebrow">
                      {typeof featured.category === 'object' && featured.category
                        ? featured.category.title
                        : 'Journal'}
                      {' · '}
                      {formatDate(featured.publishedAt)}
                      {featured.readingMinutes ? ` · ${featured.readingMinutes} min read` : ''}
                    </p>
                    <h2 className="mt-3 text-[length:var(--text-3xl)] group-hover:underline underline-offset-4">
                      {featured.title}
                    </h2>
                    <p className="mt-3 max-w-[52ch] opacity-80">{featured.excerpt}</p>
                    <span className="mt-5 inline-block border-b border-current pb-0.5 text-xs font-semibold uppercase tracking-widest">
                      Read
                    </span>
                  </div>
                </Link>
              </article>
            ) : null}

            <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((post) => (
                <article key={post.id}>
                  <Link href={`/journal/${post.slug}`} className="group block">
                    <Media
                      resource={post.featuredImage as never}
                      className="aspect-[3/2] w-full"
                      sizes={SIZES.thirdColumn}
                      preferSize="wide"
                    />
                    <p className="eyebrow mt-4">
                      {typeof post.category === 'object' && post.category
                        ? post.category.title
                        : 'Journal'}
                      {' · '}
                      {formatDate(post.publishedAt)}
                    </p>
                    <h2 className="mt-2 font-display text-xl group-hover:underline underline-offset-4">
                      {post.title}
                    </h2>
                    <p className="mt-2 text-sm opacity-75">{post.excerpt}</p>
                  </Link>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  )
}
