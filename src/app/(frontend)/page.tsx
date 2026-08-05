import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPage, getSeoDefaults, isDraftMode } from '@/lib/payload'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { buildMetadata } from '@/lib/seo'

/**
 * The home page.
 *
 * Served from the `pages` document with slug `home`, so the homepage is edited
 * with exactly the same section builder as every other page — there is no
 * special-case homepage template to keep in sync.
 */

// Sections can be scheduled to appear at a specific time, so the page must not
// be cached indefinitely. An hour is a reasonable compromise between freshness
// and origin load; on-demand revalidation handles editor saves immediately.
export const revalidate = 3600

export const generateMetadata = async (): Promise<Metadata> => {
  const [page, defaults] = await Promise.all([getPage('home'), getSeoDefaults()])

  return buildMetadata({
    seo: page?.seo,
    defaults: defaults ?? {},
    fallbackTitle: defaults?.defaultTitle ?? 'KINETA',
    fallbackDescription: defaults?.defaultDescription,
    path: '/',
    // The home page must not get the "%s | KINETA" treatment — its title is
    // already the full brand statement.
    ...({} as Record<string, never>),
  })
}

export default async function HomePage() {
  const draft = await isDraftMode()
  const page = await getPage('home', draft)

  if (!page) {
    notFound()
  }

  return <RenderBlocks blocks={page.layout as never} />
}
