import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPost, getPayloadClient, getSeoDefaults, getSiteSettings, isDraftMode } from '@/lib/payload'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { ProductCard } from '@/components/product/ProductCard'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Media, SIZES } from '@/components/ui/Media'
import { buildMetadata } from '@/lib/seo'
import { buildBreadcrumbs } from '@/lib/links'
import { articleSchema, breadcrumbSchema, graph } from '@/lib/schema'
import { formatDate } from '@/lib/format'
import { isPopulated } from '@/lib/format'
import type { Category, Post, Product, User } from '@/payload-types'

export const revalidate = 3600

type Args = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    where: { _status: { equals: 'published' } },
    limit: 200,
    depth: 0,
    pagination: false,
  })
  return result.docs.filter((p) => p.slug).map((p) => ({ slug: p.slug as string }))
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const [post, defaults] = await Promise.all([getPost(slug), getSeoDefaults()])
  if (!post) return { title: 'Post not found' }

  return buildMetadata({
    seo: post.seo,
    defaults: defaults ?? {},
    fallbackTitle: post.title,
    fallbackDescription: post.excerpt,
    fallbackImage: post.featuredImage,
    path: `/journal/${slug}`,
    type: 'article',
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
  })
}

export default async function JournalPost({ params }: Args) {
  const { slug } = await params
  const draft = await isDraftMode()
  const [post, settings] = await Promise.all([getPost(slug, draft), getSiteSettings()])

  if (!post) notFound()

  const category = typeof post.category === 'object' ? (post.category as Category) : null
  const author = typeof post.author === 'object' ? (post.author as User) : null
  const crumbs = buildBreadcrumbs.post(post.title, slug, category)

  const relatedProducts = (post.relatedProducts ?? []).filter(isPopulated<Product>)
  const relatedPosts = (post.relatedPosts ?? []).filter(isPopulated<Post>)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: graph([articleSchema(post, author?.name), breadcrumbSchema(crumbs)]),
        }}
      />

      <article>
        <header className="container-page max-w-[72ch] pt-8">
          <Breadcrumbs crumbs={crumbs} className="mb-5" />
          <p className="eyebrow">
            {category?.title ?? 'Journal'}
            {' · '}
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            {post.readingMinutes ? ` · ${post.readingMinutes} min read` : ''}
          </p>
          <h1 className="mt-3 text-[length:var(--text-4xl)]">{post.title}</h1>
          <p className="mt-4 text-[length:var(--text-lg)] opacity-75">{post.excerpt}</p>
          {author ? (
            <p className="mt-5 text-sm opacity-70">
              By {author.name}
              {author.jobTitle ? `, ${author.jobTitle}` : ''}
            </p>
          ) : null}
        </header>

        <div className="container-page mt-8 max-w-[1100px]">
          <Media
            resource={post.featuredImage as never}
            className="aspect-[3/2] w-full"
            sizes="(min-width: 1100px) 1100px, 100vw"
            preferSize="hero"
            priority
          />
        </div>

        <div className="mt-10">
          <RenderBlocks blocks={post.content as never} />
        </div>

        {/* Shoppable strip */}
        {relatedProducts.length > 0 ? (
          <section className="container-page max-w-[1280px] py-14">
            <h2 className="font-display text-[length:var(--text-2xl)]">
              {post.ctaOverride ?? 'Mentioned in this piece'}
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4 md:gap-x-6">
              {relatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currency={settings?.commerce?.currency ?? 'USD'}
                  locale={settings?.commerce?.locale ?? 'en-US'}
                />
              ))}
            </div>
          </section>
        ) : null}

        {relatedPosts.length > 0 ? (
          <section className="container-page max-w-[1280px] border-t border-[var(--colour-line)] py-14">
            <h2 className="font-display text-[length:var(--text-2xl)]">Keep reading</h2>
            <div className="mt-6 grid gap-8 sm:grid-cols-3">
              {relatedPosts.map((related) => (
                <Link key={related.id} href={`/journal/${related.slug}`} className="group block">
                  <Media
                    resource={related.featuredImage as never}
                    className="aspect-[3/2] w-full"
                    sizes={SIZES.thirdColumn}
                    preferSize="wide"
                  />
                  <h3 className="mt-3 font-display text-lg group-hover:underline underline-offset-4">
                    {related.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </>
  )
}
