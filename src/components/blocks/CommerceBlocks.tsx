import React from 'react'
import Link from 'next/link'
import { BlockShell, SectionHeader } from './BlockShell'
import { Media, SIZES } from '@/components/ui/Media'
import { CmsLinkGroup, CmsLink } from '@/components/ui/CmsLink'
import { ProductCard, EmptyProductGrid } from '@/components/product/ProductCard'
import { SizeGuideTable } from '@/components/product/SizeGuideTable'
import { getPayloadClient, getSiteSettings } from '@/lib/payload'
import { productGridColumns, ASPECT_RATIOS } from '@/lib/blocks'
import { resolveLinkHref } from '@/lib/links'
import type { Product } from '@/payload-types'

/**
 * Resolve the products a block should show.
 *
 * Hand-picked lists come back already populated by the relationship depth;
 * rule-based ones are queried here. Either way the block component receives a
 * plain array, so it never has to know which mode the editor chose.
 */
const resolveProducts = async (block: Record<string, unknown>): Promise<Product[]> => {
  if (block.source !== 'auto') {
    const picked = (block.products ?? []) as Array<Product | number>
    return picked.filter((p): p is Product => typeof p === 'object' && p !== null)
  }

  const collection = block.sourceCollection as { id?: number | string } | null
  if (!collection?.id) return []

  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'products',
    where: { collections: { in: [collection.id] } },
    sort: String(block.sortBy ?? '-publishedAt'),
    limit: Number(block.limit ?? 8),
    depth: 1,
  })
  return result.docs as Product[]
}

export const FeaturedProductsBlock: React.FC<{ block: Record<string, unknown> }> = async ({
  block,
}) => {
  const [products, settings] = await Promise.all([resolveProducts(block), getSiteSettings()])
  const currency = settings?.commerce?.currency ?? 'USD'
  const locale = settings?.commerce?.locale ?? 'en-US'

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

      <div
        className={`mt-8 grid gap-x-4 gap-y-9 md:gap-x-6 ${productGridColumns(
          block.columns as string,
        )}`}
      >
        {products.length === 0 ? (
          <EmptyProductGrid
            title="No products selected"
            body="Choose products for this section in the CMS, or point it at a collection."
          />
        ) : (
          products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              currency={currency}
              locale={locale}
              index={index}
              showPrice={block.showPrice !== false}
              showSwatches={block.showColourSwatches !== false}
            />
          ))
        )}
      </div>
    </BlockShell>
  )
}

/**
 * Horizontal product carousel.
 *
 * A native scroll container with scroll-snap rather than a JS carousel: it is
 * keyboard scrollable, works without JavaScript, respects the platform's own
 * momentum scrolling, and ships no client bundle.
 */
export const ProductCarouselBlock: React.FC<{ block: Record<string, unknown> }> = async ({
  block,
}) => {
  const [products, settings] = await Promise.all([resolveProducts(block), getSiteSettings()])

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

      {products.length === 0 ? (
        <div className="mt-8">
          <EmptyProductGrid title="No products selected" />
        </div>
      ) : (
        <ul
          className="scroll-row mt-8 -mx-5 px-5 md:-mx-8 md:px-8"
          // A scrollable region needs to be focusable and labelled, or keyboard
          // users cannot reach the content that is scrolled out of view.
          tabIndex={0}
          role="list"
          aria-label={String(block.heading ?? 'Products')}
        >
          {products.map((product, index) => (
            <li key={product.id} className="w-[46vw] sm:w-[36vw] md:w-[26vw] lg:w-[20vw]">
              <ProductCard
                product={product}
                currency={settings?.commerce?.currency ?? 'USD'}
                locale={settings?.commerce?.locale ?? 'en-US'}
                index={index}
                showSwatches={block.showColourSwatches !== false}
                sizes="(min-width: 1024px) 20vw, (min-width: 640px) 36vw, 46vw"
              />
            </li>
          ))}
        </ul>
      )}
    </BlockShell>
  )
}

export const CollectionGridBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const collections = ((block.collections ?? []) as Array<Record<string, unknown>>).filter(
    (c) => typeof c === 'object',
  )
  const ratio = ASPECT_RATIOS[String(block.aspectRatio ?? 'portrait')] ?? ASPECT_RATIOS.portrait
  const cols =
    block.columns === '2'
      ? 'grid-cols-1 sm:grid-cols-2'
      : block.columns === '4'
        ? 'grid-cols-2 lg:grid-cols-4'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
      />

      <div className={`mt-8 grid gap-4 md:gap-6 ${cols}`}>
        {collections.map((collection) => (
          <Link
            key={String(collection.id)}
            href={`/collections/${collection.slug}`}
            className="group relative block overflow-hidden text-white on-dark"
          >
            <Media
              resource={(collection.image ?? collection.heroImage) as never}
              className={`w-full ${ratio} transition-transform duration-500 group-hover:scale-[1.04]`}
              sizes={SIZES.thirdColumn}
              preferSize="portrait"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <h3 className="text-[length:var(--text-2xl)]">{String(collection.title)}</h3>
              {collection.shortDescription ? (
                <p className="mt-1 max-w-[36ch] text-sm opacity-85">
                  {String(collection.shortDescription)}
                </p>
              ) : null}
              <span className="mt-3 inline-block border-b border-current pb-0.5 text-xs font-semibold uppercase tracking-widest">
                Shop now
              </span>
            </div>
          </Link>
        ))}
      </div>
    </BlockShell>
  )
}

export const CategoryTilesBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const tiles = (block.tiles ?? []) as Array<Record<string, unknown>>
  const isScroll = block.layout === 'scroll'

  const Tile: React.FC<{ tile: Record<string, unknown> }> = ({ tile }) => (
    <Link
      href={resolveLinkHref(tile.link as never)}
      className="group relative block overflow-hidden text-white on-dark"
    >
      <Media
        resource={tile.image as never}
        className="aspect-[3/4] w-full transition-transform duration-500 group-hover:scale-[1.05]"
        sizes="(min-width: 768px) 22vw, 60vw"
        preferSize="card"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        <h3 className="font-display text-lg">{String(tile.title)}</h3>
        {tile.caption ? <p className="text-xs opacity-80">{String(tile.caption)}</p> : null}
      </div>
    </Link>
  )

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
      />

      {isScroll ? (
        <ul className="scroll-row mt-8 -mx-5 px-5 md:-mx-8 md:px-8" tabIndex={0} aria-label="Categories">
          {tiles.map((tile, i) => (
            <li key={i} className="w-[52vw] sm:w-[32vw] md:w-[22vw]">
              <Tile tile={tile} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {tiles.map((tile, i) => (
            <Tile key={i} tile={tile} />
          ))}
        </div>
      )}
    </BlockShell>
  )
}

export const ShopTheLookBlock: React.FC<{ block: Record<string, unknown> }> = async ({ block }) => {
  const settings = await getSiteSettings()
  const looks = (block.looks ?? []) as Array<Record<string, unknown>>

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
      />

      <div className="mt-8 space-y-14">
        {looks.map((look, i) => {
          const products = ((look.products ?? []) as Array<Product | number>).filter(
            (p): p is Product => typeof p === 'object',
          )
          return (
            <div key={i} className="grid gap-6 md:grid-cols-[1fr_1.2fr] md:gap-10">
              <Media
                resource={look.image as never}
                className="aspect-[4/5] w-full"
                sizes={SIZES.half}
                preferSize="portrait"
              />
              <div>
                <h3 className="text-[length:var(--text-2xl)]">{String(look.name)}</h3>
                {look.note ? <p className="mt-2 text-sm opacity-70">{String(look.note)}</p> : null}
                <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      currency={settings?.commerce?.currency ?? 'USD'}
                      locale={settings?.commerce?.locale ?? 'en-US'}
                      showSwatches={false}
                      sizes="(min-width: 768px) 18vw, 40vw"
                    />
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </BlockShell>
  )
}

export const LookbookBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const slides = (block.slides ?? []) as Array<Record<string, unknown>>

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
      />

      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {slides.map((slide, i) => {
          const span =
            slide.size === 'wide'
              ? 'col-span-2 aspect-[3/2]'
              : slide.size === 'tall'
                ? 'row-span-2 aspect-[3/4] md:aspect-[3/5]'
                : 'aspect-[4/5]'
          return (
            <figure key={i} className={span}>
              <Media
                resource={slide.image as never}
                className="h-full w-full"
                sizes="(min-width: 768px) 25vw, 50vw"
                preferSize="portrait"
              />
              {slide.caption ? (
                <figcaption className="mt-1.5 text-xs opacity-65">{String(slide.caption)}</figcaption>
              ) : null}
            </figure>
          )
        })}
      </div>

      <CmsLinkGroup links={block.cta as never} className="mt-8" />
    </BlockShell>
  )
}

/**
 * Comparison table.
 *
 * On phones the table becomes a stack of definition lists — a horizontally
 * scrolling table with five columns is technically responsive and practically
 * unreadable. The `<table>` is preserved for wider screens because that is what
 * the data actually is, and what screen readers navigate best.
 */
export const ComparisonTableBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const headings = ((block.columnHeadings ?? []) as Array<{ label: string }>).map((h) => h.label)
  const rows = (block.rows ?? []) as Array<{ label: string; cells?: Array<{ value?: string }> }>

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
      />

      <div className="mt-8 hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[520px] border-collapse text-sm">
          <thead>
            <tr className="border-b-2 border-[var(--colour-ink)]">
              {headings.map((heading, i) => (
                <th key={i} scope="col" className="px-3 py-3 text-left font-semibold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-[var(--colour-line)]">
                <th scope="row" className="px-3 py-3 text-left font-semibold">
                  {row.label}
                </th>
                {(row.cells ?? []).map((cell, ci) => (
                  <td key={ci} className="px-3 py-3 opacity-80">
                    {cell.value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: one card per compared item. */}
      <div className="mt-8 space-y-5 sm:hidden">
        {headings.slice(1).map((heading, columnIndex) => (
          <div key={columnIndex} className="border border-[var(--colour-line)] p-4">
            <h3 className="font-display text-lg">{heading}</h3>
            <dl className="mt-3 space-y-2 text-sm">
              {rows.map((row, i) => (
                <div key={i} className="flex justify-between gap-4">
                  <dt className="font-semibold opacity-70">{row.label}</dt>
                  <dd className="text-right">{row.cells?.[columnIndex]?.value ?? '—'}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </BlockShell>
  )
}

export const SizeGuideBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const guide = block.guide as Record<string, unknown> | null
  if (!guide || typeof guide !== 'object') return null

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={(block.heading as string) ?? String(guide.title)}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
      />
      <div className="mt-8">
        <SizeGuideTable guide={guide as never} showUnitToggle={block.showUnitToggle !== false} />
      </div>
    </BlockShell>
  )
}

export const FitGuideBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const fits = (block.fits ?? []) as Array<Record<string, unknown>>

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
      />

      <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {fits.map((fit, i) => (
          <div key={i}>
            {fit.image ? (
              <Media
                resource={fit.image as never}
                className="aspect-[4/5] w-full"
                sizes={SIZES.thirdColumn}
                preferSize="card"
              />
            ) : null}
            <h3 className="mt-4 font-display text-xl">{String(fit.name)}</h3>
            <p className="mt-1.5 text-sm opacity-80">{String(fit.description)}</p>
            {fit.bestFor ? (
              <p className="mt-2 text-xs">
                <span className="eyebrow">Best for</span>{' '}
                <span className="opacity-75">{String(fit.bestFor)}</span>
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </BlockShell>
  )
}
