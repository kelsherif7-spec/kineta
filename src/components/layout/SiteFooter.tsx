import React from 'react'
import Link from 'next/link'
import { getNavigation, getSiteSettings } from '@/lib/payload'
import { CmsLink } from '@/components/ui/CmsLink'
import { CookiePreferencesLink } from '@/components/consent/CookieBanner'
import { NewsletterForm } from '@/components/forms/NewsletterForm'

const SOCIAL_LABELS: Record<string, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  x: 'X',
  youtube: 'YouTube',
  pinterest: 'Pinterest',
  facebook: 'Facebook',
  strava: 'Strava',
  linkedin: 'LinkedIn',
}

export const SiteFooter: React.FC = async () => {
  const [nav, settings] = await Promise.all([getNavigation(), getSiteSettings()])

  const year = new Date().getFullYear()
  const copyright = (settings?.footer?.copyrightText ?? '© {year} KINETA.').replace(
    '{year}',
    String(year),
  )

  return (
    <footer className="mt-auto bg-[var(--colour-ink)] text-[var(--colour-on-ink)] on-dark">
      <div className="container-page max-w-[1600px] py-14 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <p className="font-display text-3xl tracking-[-0.04em]">
              {settings?.brandName ?? 'KINETA'}
            </p>
            {settings?.tagline ? (
              <p className="mt-1 text-sm opacity-70">{settings.tagline}</p>
            ) : null}
            {settings?.footer?.blurb ? (
              <p className="mt-4 max-w-[46ch] text-sm opacity-75">{settings.footer.blurb}</p>
            ) : null}

            {settings?.footer?.showNewsletter !== false ? (
              <div className="mt-8 max-w-md">
                <p className="text-sm font-semibold">Join the list</p>
                <p className="mt-1 text-xs opacity-70">
                  New drops, training notes, and 10% off your first order.
                </p>
                <NewsletterForm className="mt-3" variant="dark" />
              </div>
            ) : null}
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {(nav?.footerColumns ?? []).map((column, i) => (
              <nav key={i} aria-label={column.heading}>
                <h2 className="eyebrow mb-3">{column.heading}</h2>
                <ul className="space-y-2">
                  {(column.links ?? []).map((row, li) => (
                    <li key={li}>
                      <CmsLink
                        link={row.link}
                        className="text-sm opacity-80 transition-opacity hover:opacity-100 hover:underline underline-offset-4"
                      />
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* Contact + social */}
        <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/12 pt-8 text-sm">
          {settings?.contact?.supportEmail ? (
            <a
              href={`mailto:${settings.contact.supportEmail}`}
              className="opacity-80 hover:opacity-100"
            >
              {settings.contact.supportEmail}
            </a>
          ) : null}
          {settings?.contact?.supportHours ? (
            <span className="opacity-60">{settings.contact.supportHours}</span>
          ) : null}

          {(settings?.social ?? []).length > 0 ? (
            <ul className="ml-auto flex flex-wrap gap-4">
              {(settings?.social ?? []).map((profile, i) => (
                <li key={i}>
                  <a
                    href={profile.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="text-xs uppercase tracking-widest opacity-70 hover:opacity-100"
                  >
                    {SOCIAL_LABELS[profile.platform] ?? profile.platform}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {/* Legal */}
        <div className="mt-8 flex flex-col gap-4 border-t border-white/12 pt-8 text-xs opacity-70 md:flex-row md:items-center">
          <p className="m-0">{copyright}</p>

          <ul className="flex flex-wrap gap-x-5 gap-y-2 md:ml-auto">
            {(nav?.legalLinks ?? []).map((row, i) => (
              <li key={i}>
                <CmsLink link={row.link} className="hover:underline underline-offset-4" />
              </li>
            ))}
            <li>
              <CookiePreferencesLink className="hover:underline underline-offset-4" />
            </li>
          </ul>
        </div>

        {settings?.footer?.legalNote ? (
          <p className="mt-6 max-w-[80ch] text-[11px] leading-relaxed opacity-50">
            {settings.footer.legalNote}
          </p>
        ) : null}

        {/* Honest labelling of the demo state. Remove once real details are in. */}
        {settings?.contact?.addressIsPlaceholder ? (
          <p className="mt-4 max-w-[80ch] border-l-2 border-[var(--colour-signal)] pl-3 text-[11px] leading-relaxed opacity-60">
            <strong>Demonstration site.</strong> KINETA is a fictional brand. Products, prices,
            testimonials, material claims, and contact details on this site are illustrative
            placeholders and must be replaced and verified before any real trading.{' '}
            <Link href="/about" className="underline underline-offset-2">
              More about this
            </Link>
          </p>
        ) : null}
      </div>
    </footer>
  )
}
