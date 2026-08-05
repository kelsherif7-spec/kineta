import React from 'react'
import { getNavigation, getSiteSettings } from '@/lib/payload'
import { HeaderClient } from './HeaderClient'
import type { Media } from '@/payload-types'

/**
 * Header data loader.
 *
 * Navigation and settings are fetched on the server and passed down as plain
 * props. The interactive parts — mega-menu open state, the mobile drawer, the
 * scroll-based transparency — live in HeaderClient, which keeps the menu
 * *content* out of the client bundle.
 */
export const SiteHeader: React.FC = async () => {
  const [nav, settings] = await Promise.all([getNavigation(), getSiteSettings()])

  // Same absolute-URL issue as <Media>: keep logos root-relative.
  const logoUrl = (value: unknown): string | null => {
    if (!value || typeof value !== 'object') return null
    const url = (value as Media).url
    if (!url) return null
    const origin = process.env.NEXT_PUBLIC_SERVER_URL
    return origin && url.startsWith(origin) ? url.slice(origin.length) : url
  }

  return (
    <HeaderClient
      brandName={settings?.brandName ?? 'KINETA'}
      logo={logoUrl(settings?.logo)}
      logoAlt={logoUrl(settings?.logoAlt)}
      logoHeight={settings?.logoHeight ?? 22}
      layout={settings?.header?.layout ?? 'logoLeft'}
      sticky={settings?.header?.sticky ?? true}
      transparentOverHero={settings?.header?.transparentOverHero ?? true}
      showSearch={settings?.header?.showSearch ?? true}
      mainMenu={(nav?.main ?? []) as never}
      utilityLinks={(nav?.utility ?? []) as never}
      mobileFooterLinks={(nav?.mobileFooterLinks ?? []) as never}
    />
  )
}
