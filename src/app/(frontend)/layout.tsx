import React from 'react'
import type { Metadata, Viewport } from 'next'
import { Archivo, Instrument_Sans } from 'next/font/google'
import { getSiteSettings, getSeoDefaults } from '@/lib/payload'
import { themeStyle } from '@/lib/theme'
import { absoluteUrl } from '@/lib/links'
import { graph, organisationSchema, websiteSchema } from '@/lib/schema'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { AnnouncementBarUI } from '@/components/layout/AnnouncementBar'
import { ConsentProvider } from '@/components/consent/ConsentProvider'
import { CookieBanner } from '@/components/consent/CookieBanner'
import { TrackingScripts } from '@/components/tracking/TrackingScripts'
import { getActiveTrackingScripts } from '@/lib/payload'

import './globals.css'

/**
 * Fonts are self-hosted by next/font: it downloads them at build time, emits a
 * preload link, and sets `font-display: swap`, which removes the render-blocking
 * request to Google's CDN and the layout shift that comes with it.
 */
const archivo = Archivo({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
})

const instrument = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
  weight: ['400', '500', '600'],
})

export const generateMetadata = async (): Promise<Metadata> => {
  const [settings, seo] = await Promise.all([getSiteSettings(), getSeoDefaults()])

  return {
    metadataBase: new URL(absoluteUrl('/')),
    title: {
      default: seo?.defaultTitle ?? 'KINETA',
      template: seo?.titleTemplate ?? '%s | KINETA',
    },
    description: seo?.defaultDescription ?? undefined,
    applicationName: settings?.brandName ?? 'KINETA',
    // Staging safety net — one switch takes the whole site out of the index.
    robots: seo?.searchEngineVisibility === false ? { index: false, follow: false } : undefined,
    icons: {
      icon:
        settings?.favicon && typeof settings.favicon === 'object'
          ? settings.favicon.url ?? '/favicon.ico'
          : '/favicon.ico',
    },
    formatDetection: { telephone: false },
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Never set maximumScale or userScalable:false — it blocks pinch-zoom, which
  // fails WCAG 1.4.4 and hurts anyone with low vision.
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F6F4F0' },
    { media: '(prefers-color-scheme: dark)', color: '#111318' },
  ],
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const [settings, seoDefaults, scripts] = await Promise.all([
    getSiteSettings(),
    getSeoDefaults(),
    getActiveTrackingScripts({ pageType: 'page' }),
  ])

  const structuredData = graph([
    organisationSchema({
      name: settings?.brandName ?? 'KINETA',
      logo: settings?.logo,
      legalName: seoDefaults?.organisation?.legalName,
      foundingYear: seoDefaults?.organisation?.foundingYear,
      sameAs: seoDefaults?.organisation?.sameAs ?? undefined,
      supportEmail: settings?.contact?.supportEmail,
      address: settings?.contact?.address,
      addressIsPlaceholder: settings?.contact?.addressIsPlaceholder,
    }),
    websiteSchema(settings?.brandName ?? 'KINETA'),
  ])

  return (
    <html
      lang="en-GB"
      className={`${archivo.variable} ${instrument.variable}`}
      style={themeStyle(settings)}
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          // Serialised from our own data, never from user input.
          dangerouslySetInnerHTML={{ __html: structuredData }}
        />
      </head>
      <body>
        <ConsentProvider>
          {/* Head/bodyStart scripts. Consent-gated inside the component. */}
          <TrackingScripts scripts={scripts} position="head" />

          <a href="#main" className="skip-link">
            Skip to content
          </a>

          <AnnouncementBarUI />
          <SiteHeader />

          <main id="main" tabIndex={-1}>
            {children}
          </main>

          <SiteFooter />
          <CookieBanner />

          <TrackingScripts scripts={scripts} position="bodyEnd" />
        </ConsentProvider>
      </body>
    </html>
  )
}
