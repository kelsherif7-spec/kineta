import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayloadClient, getSeoDefaults } from '@/lib/payload'
import { Media, SIZES } from '@/components/ui/Media'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { buildMetadata } from '@/lib/seo'
import { formatDate } from '@/lib/format'
import { breadcrumbSchema, graph } from '@/lib/schema'
import type { Category } from '@/payload-types'

export const revalidate = 1800

type Args = { params: Promise<{ slug: string }> }

const getCategory = async (slug: string): Promise<Category | null> => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  })
  return (result.docs[0] as Category) ?? null
}

export async function generateStaticParams() {
  const payload = await getPayloadClient()
  const result = await payload.find({ collection: 'categories', limit: 50, depth: 0, pagination: false })
  return result.docs.filter((c) => c.slug).map((c) => ({ slug: c.slug as string }))
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const [category, defaults] = await Promise.all([getCategory(slug), getSeoDefaults()])
  if (!category) return { title: 'Category not found' }

  return buildMetadata({
    seo: category.seo,
    defaults: defaults ?? {},
    fallbackTitle: `${category.title} — The Journal`,
    fallbackDescription: category.description,
    fallbackImage: category.image,
    path: `/journal/category/${slug}`,
  })
}

export default async function CategoryPage({ params }: Args) {
  const { slug } = await params
  const category = await getCategory(slug)
  if (!category) notFound()

  const payload = await getPayloadClient()
  const posts = await payload.find({
    collection: 'posts',
    where: { category: { equals: category.id } },
    sort: '-publishedAt',
    limit: 24,
    depth: 1,
  })

  const crumbs = [
    { label: 'Home', href: '/' },
    { label: 'Journal', href: '/journal' },
    { label: category.title, href: `/journal/category/${slug}` },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: graph([breadcrumbSchema(crumbs)]) }}
      />

      <div className="container-page max-w-[1440px] py-8">
        <Breadcrumbs crumbs={crumbs} className="mb-4" />
        <h1 className="text-[length:var(--text-4xl)]">{category.title}</h1>
        {category.description ? (
          <p className="mt-2 max-w-[60ch] opacity-75">{category.description}</p>
        ) : null}

        {posts.docs.length === 0 ? (
          <div className="mt-12 border border-dashed border-[var(--colour-line-strong)] p-16 text-center">
            <p className="font-display text-2xl">Nothing in this category yet</p>
            <Link href="/journal" className="btn btn--outline btn--sm mt-5">
              Back to the Journal
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {posts.docs.map((post, index) => (
              <article key={post.id}>
                <Link href={`/journal/${post.slug}`} className="group block">
                  <Media
                    resource={post.featuredImage as never}
                    className="aspect-[3/2] w-full"
                    sizes={SIZES.thirdColumn}
                    preferSize="wide"
                    priority={index < 3}
                  />
                  <p className="eyebrow mt-4">{formatDate(post.publishedAt)}</p>
                  <h2 className="mt-2 font-display text-xl group-hover:underline underline-offset-4">
                    {post.title}
                  </h2>
                  <p className="mt-2 text-sm opacity-75">{post.excerpt}</p>
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
