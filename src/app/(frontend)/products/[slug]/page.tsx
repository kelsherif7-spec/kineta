import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import {
  getProduct,
  getPayloadClient,
  getSeoDefaults,
  getSiteSettings,
  isDraftMode,
} from '@/lib/payload'
import { ProductDetail } from '@/components/product/ProductDetail'
import { ProductCard } from '@/components/product/ProductCard'
import { ProductReviews, getApprovedReviews } from '@/components/product/ProductReviews'
import { SizeGuideTable } from '@/components/product/SizeGuideTable'
import { FaqAccordion } from '@/components/ui/FaqAccordion'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { RichText, richTextToPlain } from '@/components/ui/RichText'
import { Icon } from '@/components/ui/Icon'
import { buildMetadata } from '@/lib/seo'
import { buildBreadcrumbs } from '@/lib/links'
import { breadcrumbSchema, graph, productSchema, faqSchema } from '@/lib/schema'
import { isPopulated } from '@/lib/format'
import type { Product, Collection, Faq, SizeGuide } from '@/payload-types'

export const revalidate = 900

type Args = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'products',
    where: { _status: { equals: 'published' } },
    limit: 500,
    depth: 0,
    pagination: false,
  })
  return result.docs.filter((p) => p.slug).map((p) => ({ slug: p.slug as string }))
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const [product, defaults] = await Promise.all([getProduct(slug), getSeoDefaults()])
  if (!product) return { title: 'Product not found' }

  return buildMetadata({
    seo: product.seo,
    defaults: defaults ?? {},
    fallbackTitle: product.title,
    fallbackDescription: product.shortDescription,
    fallbackImage: product.images?.[0]?.image,
    path: `/products/${slug}`,
    type: 'product',
  })
}

export default async function ProductPage({ params }: Args) {
  const { slug } = await params
  const draft = await isDraftMode()
  const [product, settings] = await Promise.all([getProduct(slug, draft), getSiteSettings()])

  if (!product) notFound()

  const payload = await getPayloadClient()
  const [approvedReviews, productFaqs] = await Promise.all([
    getApprovedReviews(product.id),
    payload
      .find({
        collection: 'faqs',
        where: {
          or: [{ relatedProducts: { in: [product.id] } }, { category: { equals: 'sizing' } }],
        },
        limit: 6,
        sort: 'displayOrder',
        depth: 0,
      })
      .then((r) => r.docs as Faq[])
      .catch(() => [] as Faq[]),
  ])

  const currency = settings?.commerce?.currency ?? 'USD'
  const locale = settings?.commerce?.locale ?? 'en-US'

  const firstCollection = (product.collections ?? []).find(
    (c): c is Collection => typeof c === 'object' && c !== null,
  )
  const crumbs = buildBreadcrumbs.product(product, firstCollection)

  const sizeGuide =
    product.fit?.sizeGuide && typeof product.fit.sizeGuide === 'object'
      ? (product.fit.sizeGuide as SizeGuide)
      : null

  const related = (product.relatedProducts ?? []).filter(isPopulated<Product>)
  const crossSell = (product.crossSellProducts ?? []).filter(isPopulated<Product>)

  const faqItems = productFaqs.map((faq) => ({
    id: String(faq.id),
    question: faq.question,
    answer: <RichText data={faq.answer as never} />,
    answerText: richTextToPlain(faq.answer as never),
  }))

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: graph([
            // AggregateRating is included only when approvedReviews is non-empty.
            productSchema(product, { currency, reviews: approvedReviews }),
            breadcrumbSchema(crumbs),
            faqItems.length > 0
              ? faqSchema(faqItems.map((f) => ({ question: f.question, answerText: f.answerText })))
              : null,
          ]),
        }}
      />

      <div className="container-page max-w-[1440px] pb-20 pt-6">
        <Breadcrumbs crumbs={crumbs} className="mb-6" />

        <h1 className="sr-only">{product.title}</h1>

        {/* Visible title sits inside the buy column on desktop; on mobile it
            reads above the gallery. The sr-only H1 above keeps one canonical
            page heading regardless of which is shown. */}
        <div className="mb-5 lg:hidden">
          <p className="font-display text-[length:var(--text-3xl)]">{product.title}</p>
          <p className="mt-1 text-sm opacity-70">{product.shortDescription}</p>
        </div>

        <div className="hidden lg:block">
          <div className="grid gap-14 lg:grid-cols-2">
            <div />
            <div>
              <p className="font-display text-[length:var(--text-3xl)]">{product.title}</p>
              <p className="mt-1 text-sm opacity-70">{product.shortDescription}</p>
            </div>
          </div>
        </div>

        <ProductDetail
          product={product}
          currency={currency}
          locale={locale}
          lowStockMessage={settings?.commerce?.lowStockMessage ?? 'Only a few left'}
          sizeGuideHref={sizeGuide ? '#size-guide' : undefined}
        />

        {/* Shipping and returns — the two questions that block a purchase. */}
        <div className="mt-10 grid gap-4 border-y border-[var(--colour-line)] py-5 sm:grid-cols-2 lg:max-w-[50%] lg:ml-auto">
          <p className="flex items-start gap-2.5 text-xs">
            <Icon name="delivery" className="mt-0.5 h-4 w-4 shrink-0 opacity-60" />
            <span>{settings?.commerce?.shippingMessage}</span>
          </p>
          <p className="flex items-start gap-2.5 text-xs">
            <Icon name="returns" className="mt-0.5 h-4 w-4 shrink-0 opacity-60" />
            <span>{settings?.commerce?.returnsMessage}</span>
          </p>
        </div>

        {/* Detail */}
        <div className="mt-16 grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
          <div>
            <h2 className="font-display text-[length:var(--text-2xl)]">The detail</h2>
            <RichText data={product.description as never} className="mt-4" />

            {(product.fabric?.features ?? []).length > 0 ? (
              <ul className="mt-8 grid gap-5 sm:grid-cols-2">
                {(product.fabric?.features ?? []).map((feature, i) => (
                  <li key={i}>
                    {feature.icon ? (
                      <Icon name={feature.icon} className="mb-2 h-5 w-5 text-[var(--colour-signal)]" />
                    ) : null}
                    <p className="text-sm font-semibold">{feature.label}</p>
                    {feature.detail ? (
                      <p className="mt-0.5 text-sm opacity-70">{feature.detail}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <aside className="space-y-8">
            {/* Fabric */}
            {product.fabric?.composition?.length ? (
              <div>
                <h2 className="eyebrow mb-3">Fabric</h2>
                {product.fabric.name ? (
                  <p className="font-display text-lg">{product.fabric.name}</p>
                ) : null}
                <ul className="mt-2 space-y-1 text-sm opacity-80">
                  {product.fabric.composition.map((row, i) => (
                    <li key={i}>
                      {row.percentage}% {row.material}
                      {row.isRecycled ? (
                        <span className="ml-1.5 text-[10px] font-bold uppercase tracking-widest text-[var(--colour-success)]">
                          Recycled
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
                {product.fabric.weight ? (
                  <p className="mt-2 text-xs opacity-65">Weight: {product.fabric.weight}</p>
                ) : null}
              </div>
            ) : null}

            {/* Fit */}
            {product.fit?.notes || product.fit?.modelNote ? (
              <div>
                <h2 className="eyebrow mb-3">Fit</h2>
                {product.fit.type ? (
                  <p className="text-sm font-semibold capitalize">
                    {product.fit.type.replace('-', ' ')}
                    {product.fit.rise && product.fit.rise !== 'na' ? ` · ${product.fit.rise} rise` : ''}
                  </p>
                ) : null}
                {product.fit.notes ? (
                  <p className="mt-1.5 text-sm opacity-80">{product.fit.notes}</p>
                ) : null}
                {product.fit.modelNote ? (
                  <p className="mt-1.5 text-xs opacity-65">{product.fit.modelNote}</p>
                ) : null}
              </div>
            ) : null}

            {/* Care */}
            {product.care?.instructions?.length ? (
              <div>
                <h2 className="eyebrow mb-3">Care</h2>
                <ul className="space-y-1 text-sm opacity-80">
                  {product.care.instructions.map((row, i) => (
                    <li key={i}>{row.instruction}</li>
                  ))}
                </ul>
                {product.care.note ? (
                  <p className="mt-2 text-xs opacity-65">{product.care.note}</p>
                ) : null}
              </div>
            ) : null}

            {/* Materials */}
            {product.sustainability?.points?.length ? (
              <div>
                <h2 className="eyebrow mb-3">Responsible materials</h2>
                <ul className="space-y-2 text-sm opacity-80">
                  {product.sustainability.points.map((row, i) => (
                    <li key={i}>
                      {row.claim}
                      {!row.substantiated ? (
                        <span className="mt-0.5 block text-[10px] uppercase tracking-widest opacity-60">
                          Pending verification
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[11px] leading-relaxed opacity-55">
                  Claims marked “pending verification” are illustrative placeholders and require
                  supplier documentation before publication.
                </p>
              </div>
            ) : null}
          </aside>
        </div>

        {/* Size guide */}
        {sizeGuide ? (
          <section id="size-guide" className="mt-16 scroll-mt-24">
            <h2 className="font-display text-[length:var(--text-2xl)]">Size guide</h2>
            <div className="mt-5 max-w-3xl">
              <SizeGuideTable
                guide={sizeGuide}
                defaultUnit={settings?.commerce?.measurementSystem === 'imperial' ? 'in' : 'cm'}
              />
            </div>
          </section>
        ) : null}

        {/* Questions */}
        {faqItems.length > 0 ? (
          <section className="mt-16">
            <h2 className="font-display text-[length:var(--text-2xl)]">Questions</h2>
            <div className="mt-5 max-w-[76ch]">
              <FaqAccordion items={faqItems} />
            </div>
          </section>
        ) : null}

        {/* Reviews */}
        <section className="mt-16">
          <h2 className="font-display text-[length:var(--text-2xl)]">Reviews</h2>
          <div className="mt-5 max-w-3xl">
            <ProductReviews productId={product.id} />
          </div>
        </section>

        {/* Cross-sell */}
        {crossSell.length > 0 ? (
          <section className="mt-16">
            <h2 className="font-display text-[length:var(--text-2xl)]">Wears well with</h2>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4 md:gap-x-6">
              {crossSell.map((item) => (
                <ProductCard key={item.id} product={item} currency={currency} locale={locale} />
              ))}
            </div>
          </section>
        ) : null}

        {related.length > 0 ? (
          <section className="mt-16">
            <h2 className="font-display text-[length:var(--text-2xl)]">You may also like</h2>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4 md:gap-x-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} currency={currency} locale={locale} />
              ))}
            </div>
          </section>
        ) : null}

        <p className="mt-16 text-center text-sm">
          <Link href="/shop-all" className="btn btn--outline">
            Browse everything
          </Link>
        </p>
      </div>
    </>
  )
}
