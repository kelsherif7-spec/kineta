import React from 'react'
import { BlockShell } from './BlockShell'
import { Media, SIZES, CmsVideo } from '@/components/ui/Media'
import { CmsLinkGroup } from '@/components/ui/CmsLink'
import { RichText } from '@/components/ui/RichText'
import { deviceClass } from '@/lib/blocks'

const HEIGHTS: Record<string, string> = {
  medium: 'min-h-[60svh]',
  large: 'min-h-[80svh]',
  full: 'min-h-[100svh]',
}

const POSITIONS: Record<string, string> = {
  'bottom-left': 'items-end justify-start text-left',
  'bottom-center': 'items-end justify-center text-center',
  center: 'items-center justify-center text-center',
  'top-left': 'items-start justify-start text-left',
}

const OVERLAYS: Record<string, string> = {
  gradient: 'bg-gradient-to-t from-black/70 via-black/25 to-transparent',
  even: 'bg-black/45',
  none: '',
}

/**
 * Full-bleed hero.
 *
 * `svh` rather than `vh` for the height: on mobile Safari, `100vh` includes the
 * area behind the collapsing address bar, so a `vh` hero is clipped on load and
 * shifts as the user scrolls. `svh` measures the smallest stable viewport.
 */
export const HeroBannerBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const Heading = block.isPageTitle === false ? 'h2' : 'h1'
  const links = block.links as never
  const mobileImage = block.mobileImage

  return (
    <section
      className={`relative flex text-white on-dark ${HEIGHTS[String(block.height ?? 'large')]} ${
        POSITIONS[String(block.contentPosition ?? 'bottom-left')]
      } ${deviceClass((block.visibility as { devices?: string })?.devices)}`}
      id={(block.appearance as { anchorId?: string })?.anchorId}
      // Lets the header detect that it may sit transparently over this section.
      // Detecting a real element beats guessing from the pathname: remove the
      // hero in the CMS and the header goes solid on its own.
      data-full-bleed-hero="true"
    >
      {/* Two <Media> elements rather than one, so the phone never downloads the
          2400px landscape crop it would not use. */}
      <Media
        resource={block.image as never}
        className={`absolute inset-0 h-full w-full ${mobileImage ? 'hidden sm:block' : ''}`}
        sizes={SIZES.full}
        preferSize="hero"
        priority={block.priority !== false}
      />
      {mobileImage ? (
        <Media
          resource={mobileImage as never}
          className="absolute inset-0 h-full w-full sm:hidden"
          sizes="100vw"
          preferSize="portrait"
          priority={block.priority !== false}
        />
      ) : null}

      <div
        className={`absolute inset-0 ${OVERLAYS[String(block.overlay ?? 'gradient')]}`}
        aria-hidden="true"
      />

      <div className="container-page relative max-w-[1600px] pb-14 pt-24 md:pb-20">
        <div className="max-w-[22ch]">
          {block.eyebrow ? <p className="eyebrow mb-4">{String(block.eyebrow)}</p> : null}
          <Heading className="text-[length:var(--text-5xl)]">{String(block.heading ?? '')}</Heading>
          {block.subheading ? (
            <p className="mt-4 max-w-[46ch] text-[length:var(--text-lg)] opacity-90">
              {String(block.subheading)}
            </p>
          ) : null}
          <CmsLinkGroup links={links} className="mt-7" />
        </div>
      </div>
    </section>
  )
}

export const SplitHeroBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const Heading = block.isPageTitle ? 'h1' : 'h2'
  const imageRight = block.imageSide !== 'left'
  const ratio =
    block.imageRatio === 'square'
      ? 'aspect-square'
      : block.imageRatio === 'landscape'
        ? 'aspect-[3/2]'
        : 'aspect-[4/5]'

  return (
    <BlockShell
      appearance={block.appearance as never}
      visibility={block.visibility as never}
    >
      <div
        className={`grid items-center gap-8 md:grid-cols-2 md:gap-14 ${
          imageRight ? '' : 'md:[&>*:first-child]:order-2'
        }`}
      >
        <div>
          {block.eyebrow ? <p className="eyebrow mb-3">{String(block.eyebrow)}</p> : null}
          <Heading className="text-[length:var(--text-4xl)]">{String(block.heading ?? '')}</Heading>
          <RichText data={block.body as never} className="mt-4 opacity-85" />
          <CmsLinkGroup links={block.links as never} className="mt-7" />
        </div>

        <Media
          resource={block.image as never}
          className={`w-full ${ratio}`}
          sizes={SIZES.half}
          preferSize="portrait"
        />
      </div>
    </BlockShell>
  )
}

/**
 * Video hero.
 *
 * The poster is a required field and is always rendered, fading out only once
 * the video is actually playing. `<CmsVideo>` is a client component because it
 * has to read `prefers-reduced-motion` — a looping background video is exactly
 * what that preference exists for — and because starting playback reliably needs
 * an explicit `play()` call. A visitor who prefers reduced motion never fetches
 * the file at all.
 */
export const VideoHeroBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const Heading = block.isPageTitle === false ? 'h2' : 'h1'
  const videoDoc = block.video as { url?: string } | null
  const src = videoDoc?.url ?? (block.externalVideoUrl as string | undefined)

  return (
    <section
      className={`relative flex items-end text-white on-dark ${HEIGHTS[String(block.height ?? 'large')]} ${deviceClass(
        (block.visibility as { devices?: string })?.devices,
      )}`}
      id={(block.appearance as { anchorId?: string })?.anchorId}
      data-full-bleed-hero="true"
    >
      {/* The poster is passed into CmsVideo so it can hold it in place until the
          video is genuinely playing — and leave it there permanently if autoplay
          is refused. Without a video configured, this is just an image hero. */}
      {src ? (
        <CmsVideo
          src={src}
          poster={block.poster as never}
          className="absolute inset-0 h-full w-full object-cover"
          ariaLabel={`Background video: ${String(block.heading ?? '')}`}
        >
          <Media
            resource={block.poster as never}
            className="h-full w-full"
            sizes={SIZES.full}
            preferSize="hero"
            priority
          />
        </CmsVideo>
      ) : (
        <Media
          resource={block.poster as never}
          className="absolute inset-0 h-full w-full"
          sizes={SIZES.full}
          preferSize="hero"
          priority
        />
      )}

      <div
        className={`absolute inset-0 ${OVERLAYS[String(block.overlay ?? 'gradient')]}`}
        aria-hidden="true"
      />

      <div className="container-page relative max-w-[1600px] pb-16 pt-24">
        <div className="max-w-[24ch]">
          <Heading className="text-[length:var(--text-5xl)]">{String(block.heading ?? '')}</Heading>
          {block.subheading ? (
            <p className="mt-4 max-w-[46ch] text-[length:var(--text-lg)] opacity-90">
              {String(block.subheading)}
            </p>
          ) : null}
          <CmsLinkGroup links={block.links as never} className="mt-7" />
        </div>
      </div>
    </section>
  )
}

export const PromoBannerBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const layout = String(block.layout ?? 'inline')

  if (layout === 'overlay') {
    return (
      <BlockShell appearance={block.appearance as never} visibility={block.visibility as never} bare>
        <div className="relative flex min-h-[46svh] items-center justify-center text-center text-white on-dark">
          <Media
            resource={block.image as never}
            className="absolute inset-0 h-full w-full"
            sizes={SIZES.full}
            preferSize="wide"
          />
          <div className="absolute inset-0 bg-black/50" aria-hidden="true" />
          <div className="container-page relative max-w-[1280px] py-16">
            <h2 className="text-[length:var(--text-4xl)]">{String(block.heading ?? '')}</h2>
            {block.body ? <p className="mx-auto mt-3 max-w-[52ch] opacity-90">{String(block.body)}</p> : null}
            <CmsLinkGroup links={block.links as never} className="mt-6 justify-center" />
            {block.disclaimer ? (
              <p className="mt-5 text-[11px] opacity-65">{String(block.disclaimer)}</p>
            ) : null}
          </div>
        </div>
      </BlockShell>
    )
  }

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <div className={layout === 'inline' && block.image ? 'grid items-center gap-8 md:grid-cols-[1fr_1.1fr]' : ''}>
        <div>
          <h2 className="text-[length:var(--text-3xl)]">{String(block.heading ?? '')}</h2>
          {block.body ? <p className="mt-3 max-w-[52ch] opacity-80">{String(block.body)}</p> : null}
          <CmsLinkGroup links={block.links as never} className="mt-6" />
          {block.disclaimer ? (
            <p className="mt-5 max-w-[60ch] text-[11px] opacity-60">{String(block.disclaimer)}</p>
          ) : null}
        </div>
        {layout === 'inline' && block.image ? (
          <Media
            resource={block.image as never}
            className="aspect-[3/2] w-full"
            sizes={SIZES.half}
            preferSize="wide"
          />
        ) : null}
      </div>
    </BlockShell>
  )
}
