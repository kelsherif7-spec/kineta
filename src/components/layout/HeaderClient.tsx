'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CmsLink } from '@/components/ui/CmsLink'
import { Media, SIZES } from '@/components/ui/Media'
import { resolveLinkHref, type StoredLink } from '@/lib/links'

type NavColumn = { heading?: string | null; links?: Array<{ link?: StoredLink; badge?: string }> }
type FeaturedPanel = { image?: unknown; heading?: string; caption?: string; link?: StoredLink }
type MenuItem = {
  label: string
  style?: string | null
  badge?: string | null
  link?: { link?: StoredLink }
  columns?: NavColumn[]
  featured?: FeaturedPanel[]
}

type Props = {
  brandName: string
  logo: string | null
  logoAlt: string | null
  logoHeight: number
  layout: string
  sticky: boolean
  transparentOverHero: boolean
  showSearch: boolean
  mainMenu: MenuItem[]
  utilityLinks: Array<{ link?: StoredLink; icon?: string }>
  mobileFooterLinks: Array<{ link?: StoredLink }>
}

/**
 * Whether a badge would only repeat the label it sits next to.
 *
 * An item labelled "Sale" carrying the `sale` badge renders as "Sale SALE",
 * and "New" with `new` as "New NEW". The badge exists to mark an item whose
 * label does *not* already say so — "Leggings NEW" — so when it echoes the
 * label there is nothing left for it to communicate.
 */
const badgeEchoesLabel = (kind?: string | null, label?: string | null): boolean =>
  Boolean(kind) &&
  kind !== 'none' &&
  Boolean(label) &&
  kind!.trim().toLowerCase() === label!.trim().toLowerCase()

/**
 * The signal colour for any item flagged new or on sale, whether that flag is
 * shown as a badge or folded into the label. `--colour-signal` is set from the
 * CMS, so this follows the brand rather than hard-coding a red.
 */
const badgeTint = (kind?: string | null): string =>
  kind && kind !== 'none' ? 'text-[var(--colour-signal)]' : ''

const Badge: React.FC<{ kind?: string | null; label?: string | null }> = ({ kind, label }) => {
  if (!kind || kind === 'none') return null
  if (badgeEchoesLabel(kind, label)) return null
  return (
    <span
      className={`ml-1.5 align-middle text-[9px] font-bold uppercase tracking-widest ${badgeTint(kind)}`}
    >
      {kind}
    </span>
  )
}

export const HeaderClient: React.FC<Props> = ({
  brandName,
  logo,
  logoAlt,
  logoHeight,
  layout,
  sticky,
  transparentOverHero,
  showSearch,
  mainMenu,
  utilityLinks,
  mobileFooterLinks,
}) => {
  const pathname = usePathname()
  const [openMenu, setOpenMenu] = useState<number | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navRef = useRef<HTMLElement>(null)

  /**
   * Whether this page actually opens with a full-bleed hero.
   *
   * Detected from the DOM rather than guessed from the pathname. The previous
   * `pathname === '/' || startsWith('/collections/')` assumed every collection
   * has a hero image and that the home page always starts with one — neither is
   * true, because both are editable in the CMS. Reading the marker means
   * removing a hero makes the header go solid on its own.
   *
   * Starts false so the server render and the first client render agree.
   */
  const [hasHero, setHasHero] = useState(false)

  useEffect(() => {
    const first = document.getElementById('main')?.firstElementChild as HTMLElement | null
    setHasHero(first?.dataset.fullBleedHero === 'true')
  }, [pathname])

  const canBeTransparent = transparentOverHero && hasHero
  const transparent = canBeTransparent && !scrolled && !drawerOpen && openMenu === null

  useEffect(() => {
    if (!canBeTransparent) {
      setScrolled(true)
      return
    }
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [canBeTransparent])

  // Close everything on navigation.
  useEffect(() => {
    setOpenMenu(null)
    setDrawerOpen(false)
  }, [pathname])

  // Escape closes the open mega menu and returns focus to its trigger — without
  // this, a keyboard user is stranded inside an open panel.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (openMenu !== null) {
        const trigger = navRef.current?.querySelectorAll<HTMLElement>('[data-menu-trigger]')[openMenu]
        setOpenMenu(null)
        trigger?.focus()
      }
      setDrawerOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [openMenu])

  // Prevent the page behind the mobile drawer scrolling.
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [drawerOpen])

  const closeOnBlur = useCallback((event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpenMenu(null)
  }, [])

  const activeLogo = transparent && logoAlt ? logoAlt : logo

  return (
    <header
      className={`${sticky ? 'sticky top-0' : 'relative'} z-40 transition-colors duration-200 ${
        // A sticky header still occupies a band in normal flow. To sit *over*
        // the hero it has to give that space back, otherwise white nav text
        // ends up on the light page background instead of on the image.
        canBeTransparent ? '-mb-16' : ''
      } ${
        transparent
          ? 'bg-transparent text-white on-dark'
          : 'bg-[var(--colour-chalk)] text-[var(--colour-ink)] border-b border-[var(--colour-line)]'
      }`}
      style={{ ['--header-height' as string]: '64px' }}
    >
      {/*
        Scrim. The hero's own gradient darkens the BOTTOM (behind the headline)
        and fades to transparent at the top — exactly where the nav sits. Over a
        bright photograph that leaves white text on near-white sky. This adds a
        short top-down wash so the nav stays legible over any image, without
        muddying the hero itself.
      */}
      {transparent ? (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[180%] bg-gradient-to-b from-black/60 via-black/30 to-transparent"
          aria-hidden="true"
        />
      ) : null}

      <div
        className={`container-page relative max-w-[1600px] flex h-16 items-center gap-6 ${
          layout === 'logoCenter' ? 'justify-between' : ''
        }`}
      >
        {/* Mobile menu trigger — first in the DOM so it is the first tab stop. */}
        <button
          type="button"
          className="-ml-2 flex h-11 w-11 items-center justify-center lg:hidden"
          aria-expanded={drawerOpen}
          aria-controls="mobile-drawer"
          onClick={() => setDrawerOpen((open) => !open)}
        >
          <span className="sr-only">{drawerOpen ? 'Close menu' : 'Open menu'}</span>
          <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true" fill="none">
            {drawerOpen ? (
              <>
                <path d="M2 2l16 10M18 2L2 12" stroke="currentColor" strokeWidth="1.75" />
              </>
            ) : (
              <>
                <path d="M0 1h20M0 7h20M0 13h14" stroke="currentColor" strokeWidth="1.75" />
              </>
            )}
          </svg>
        </button>

        <Link
          href="/"
          className={`font-display text-xl tracking-[-0.04em] ${layout === 'logoCenter' ? 'lg:order-2' : ''}`}
        >
          {activeLogo ? (
            // eslint-disable-next-line @next/next/no-img-element -- logo dimensions are editor-controlled
            <img
              src={activeLogo}
              alt={brandName}
              style={{ height: logoHeight, width: 'auto' }}
              className="block"
            />
          ) : (
            <span className="uppercase">{brandName}</span>
          )}
        </Link>

        {/* Desktop navigation */}
        <nav
          ref={navRef}
          aria-label="Main"
          className={`hidden lg:flex lg:items-center lg:gap-1 ${layout === 'logoCenter' ? 'lg:order-1 lg:flex-1' : 'lg:flex-1'}`}
        >
          {mainMenu.map((item, index) => {
            const hasPanel = item.style !== 'simple' && (item.columns?.length || item.featured?.length)
            const href = resolveLinkHref(item.link?.link)
            const isOpen = openMenu === index

            if (!hasPanel) {
              return (
                <Link
                  key={index}
                  href={href}
                  className={`px-3 py-2 text-[13px] font-semibold uppercase tracking-wider ${badgeTint(item.badge)}`}
                >
                  {item.label}
                  <Badge kind={item.badge} label={item.label} />
                </Link>
              )
            }

            return (
              <div
                key={index}
                className="static"
                onMouseEnter={() => setOpenMenu(index)}
                onMouseLeave={() => setOpenMenu(null)}
                onBlur={closeOnBlur}
              >
                <button
                  type="button"
                  data-menu-trigger
                  className={`px-3 py-2 text-[13px] font-semibold uppercase tracking-wider ${badgeTint(item.badge)}`}
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  onClick={() => setOpenMenu(isOpen ? null : index)}
                >
                  {item.label}
                  <Badge kind={item.badge} label={item.label} />
                </button>

                {isOpen ? (
                  <div
                    className="absolute inset-x-0 top-full border-y border-[var(--colour-line)] bg-[var(--colour-chalk)] text-[var(--colour-ink)] shadow-sm"
                    role="group"
                    aria-label={item.label}
                  >
                    <div className="container-page max-w-[1600px] grid gap-8 py-8 lg:grid-cols-[repeat(auto-fit,minmax(160px,1fr))]">
                      {(item.columns ?? []).map((column, ci) => (
                        <div key={ci}>
                          {column.heading ? (
                            <p className="eyebrow mb-3">{column.heading}</p>
                          ) : null}
                          <ul className="space-y-1.5">
                            {(column.links ?? []).map((row, li) => (
                              <li key={li}>
                                <CmsLink
                                  link={row.link}
                                  className={`text-sm hover:underline underline-offset-4 ${badgeTint(row.badge)}`}
                                />
                                <Badge kind={row.badge} label={row.link?.label} />
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}

                      {(item.featured ?? []).map((panel, fi) => (
                        <Link
                          key={fi}
                          href={resolveLinkHref(panel.link)}
                          className="group block"
                        >
                          <Media
                            resource={panel.image as never}
                            className="aspect-[4/5] w-full"
                            sizes="240px"
                            preferSize="card"
                          />
                          <p className="mt-2 text-sm font-semibold group-hover:underline underline-offset-4">
                            {panel.heading}
                          </p>
                          {panel.caption ? (
                            <p className="text-xs opacity-70">{panel.caption}</p>
                          ) : null}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            )
          })}
        </nav>

        {/* Utility */}
        <div className={`ml-auto flex items-center gap-1 ${layout === 'logoCenter' ? 'lg:order-3' : ''}`}>
          {showSearch ? (
            <Link
              href="/search"
              className="flex h-11 w-11 items-center justify-center"
              aria-label="Search"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.75" />
                <path d="M12.5 12.5L17 17" stroke="currentColor" strokeWidth="1.75" />
              </svg>
            </Link>
          ) : null}

          <div className="hidden items-center gap-1 lg:flex">
            {utilityLinks.map((row, i) => (
              <CmsLink key={i} link={row.link} className="px-2 py-2 text-xs font-medium" />
            ))}
          </div>

          {/* Cart is a placeholder until checkout is implemented — see
              docs/ECOMMERCE-ROADMAP.md. It renders as a real, focusable
              control so the header layout is final. */}
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center"
            aria-label="Basket (0 items) — checkout is not yet available"
          >
            <svg width="18" height="19" viewBox="0 0 18 19" fill="none" aria-hidden="true">
              <path
                d="M1 5h16l-1.2 13H2.2L1 5zM6 5V3.5a3 3 0 016 0V5"
                stroke="currentColor"
                strokeWidth="1.6"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        id="mobile-drawer"
        hidden={!drawerOpen}
        className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-[var(--colour-chalk)] text-[var(--colour-ink)] lg:hidden"
      >
        <nav aria-label="Mobile" className="container-page py-6">
          <ul className="space-y-1">
            {mainMenu.map((item, index) => (
              <MobileMenuItem key={index} item={item} />
            ))}
          </ul>

          {mobileFooterLinks.length > 0 ? (
            <ul className="mt-8 space-y-2 border-t border-[var(--colour-line)] pt-6">
              {mobileFooterLinks.map((row, i) => (
                <li key={i}>
                  <CmsLink link={row.link} className="block py-2 text-sm opacity-75" />
                </li>
              ))}
            </ul>
          ) : null}
        </nav>
      </div>
    </header>
  )
}

/** A collapsible section in the mobile drawer. */
const MobileMenuItem: React.FC<{ item: MenuItem }> = ({ item }) => {
  const [open, setOpen] = useState(false)
  const hasChildren = Boolean(item.columns?.length)
  const href = resolveLinkHref(item.link?.link)

  if (!hasChildren) {
    return (
      <li>
        <Link
          href={href}
          className={`flex min-h-[48px] items-center py-2 font-display text-2xl ${badgeTint(item.badge)}`}
        >
          {item.label}
          <Badge kind={item.badge} label={item.label} />
        </Link>
      </li>
    )
  }

  return (
    <li className="border-b border-[var(--colour-line)] last:border-0">
      <button
        type="button"
        className="flex min-h-[52px] w-full items-center justify-between py-2 text-left font-display text-2xl"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={badgeTint(item.badge)}>
          {item.label}
          <Badge kind={item.badge} label={item.label} />
        </span>
        <span aria-hidden="true" className="text-lg font-normal">
          {open ? '−' : '+'}
        </span>
      </button>

      {open ? (
        <div className="pb-4">
          <Link href={href} className="mb-3 block text-sm font-semibold underline underline-offset-4">
            Shop all {item.label}
          </Link>
          {(item.columns ?? []).map((column, ci) => (
            <div key={ci} className="mb-4">
              {column.heading ? <p className="eyebrow mb-2">{column.heading}</p> : null}
              <ul className="space-y-0.5">
                {(column.links ?? []).map((row, li) => (
                  <li key={li}>
                    <CmsLink link={row.link} className="flex min-h-[44px] items-center text-sm" />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}
    </li>
  )
}
