import React from 'react'
import { appearanceClasses, deviceClass } from '@/lib/blocks'
import { BACKGROUND_CLASSES } from '@/lib/theme'
import { Media, SIZES } from '@/components/ui/Media'

/**
 * The wrapper every page-builder section renders inside.
 *
 * Centralising background, width, padding, alignment, anchor, and device
 * targeting means a new block only has to describe its own content — it
 * inherits the whole appearance system for free, and an editor's spacing
 * choice behaves identically everywhere.
 */
export const BlockShell: React.FC<{
  appearance?: {
    background?: string | null
    backgroundImage?: unknown
    width?: string | null
    align?: string | null
    paddingTop?: string | null
    paddingBottom?: string | null
    anchorId?: string | null
    className?: string | null
  } | null
  visibility?: { devices?: string | null } | null
  children: React.ReactNode
  /** Set by blocks that manage their own horizontal padding, e.g. full-bleed heroes. */
  bare?: boolean
}> = ({ appearance, visibility, children, bare = false }) => {
  const a = appearanceClasses(appearance)
  const isImage = a.background === 'image'
  const backgroundClass = BACKGROUND_CLASSES[a.background] ?? ''
  const dark = a.background === 'ink' || a.background === 'moss' || isImage

  return (
    <section
      id={a.anchorId}
      className={[
        'relative',
        backgroundClass,
        dark ? 'on-dark' : '',
        a.paddingTop,
        a.paddingBottom,
        deviceClass(visibility?.devices),
        a.custom,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {isImage && appearance?.backgroundImage ? (
        <>
          <Media
            resource={appearance.backgroundImage as never}
            className="absolute inset-0 -z-10 h-full w-full"
            sizes={SIZES.full}
            preferSize="hero"
            alt=""
          />
          {/* Fixed scrim. Without it, white text over an editor-chosen photo is
              a coin flip on contrast — this guarantees roughly 4.5:1. */}
          <div className="absolute inset-0 -z-10 bg-black/55" aria-hidden="true" />
        </>
      ) : null}

      <div className={bare ? '' : `container-page ${a.width} ${a.align}`}>{children}</div>
    </section>
  )
}

/** Eyebrow + heading + intro, rendered consistently across every block. */
export const SectionHeader: React.FC<{
  eyebrow?: string | null
  heading?: string | null
  headingLevel?: string | null
  intro?: string | null
  align?: string | null
  className?: string
}> = ({ eyebrow, heading, headingLevel = 'h2', intro, align, className = '' }) => {
  if (!eyebrow && !heading && !intro) return null
  const Tag = (headingLevel === 'h3' ? 'h3' : 'h2') as 'h2' | 'h3'

  return (
    <header className={`${className} ${align === 'center' ? 'mx-auto max-w-[60ch]' : ''}`}>
      {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
      {heading ? (
        <Tag className="text-[length:var(--text-3xl)]">{heading}</Tag>
      ) : null}
      {intro ? (
        <p className={`mt-3 max-w-[62ch] text-[length:var(--text-lg)] opacity-75 ${align === 'center' ? 'mx-auto' : ''}`}>
          {intro}
        </p>
      ) : null}
    </header>
  )
}
