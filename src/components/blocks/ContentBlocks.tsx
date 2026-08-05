import React from 'react'
import { BlockShell, SectionHeader } from './BlockShell'
import { Media, SIZES } from '@/components/ui/Media'
import { CmsLinkGroup } from '@/components/ui/CmsLink'
import { RichText } from '@/components/ui/RichText'
import { Icon } from '@/components/ui/Icon'
import { contentGridColumns } from '@/lib/blocks'

export const RichTextBlockView: React.FC<{ block: Record<string, unknown> }> = ({ block }) => (
  <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
    <RichText data={block.content as never} />
  </BlockShell>
)

export const ImageTextBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const imageLeft = block.imageSide !== 'right'
  const widths: Record<string, string> = {
    third: 'md:grid-cols-[1fr_2fr]',
    half: 'md:grid-cols-2',
    twothirds: 'md:grid-cols-[2fr_1fr]',
  }
  const gridClass = widths[String(block.imageWidth ?? 'half')] ?? 'md:grid-cols-2'

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <div
        className={`grid items-center gap-8 md:gap-12 ${gridClass} ${
          imageLeft ? '' : 'md:[&>*:first-child]:order-2'
        }`}
      >
        <Media
          resource={block.image as never}
          className="aspect-[4/5] w-full"
          sizes={SIZES.half}
          preferSize="portrait"
        />
        <div>
          {block.eyebrow ? <p className="eyebrow mb-3">{String(block.eyebrow)}</p> : null}
          {block.heading ? (
            <h2 className="text-[length:var(--text-3xl)]">{String(block.heading)}</h2>
          ) : null}
          <RichText data={block.body as never} className="mt-4 opacity-85" />
          <CmsLinkGroup links={block.links as never} className="mt-6" />
        </div>
      </div>
    </BlockShell>
  )
}

export const MultiColumnBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const columns = (block.columns ?? []) as Array<Record<string, unknown>>

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
        align={(block.appearance as { align?: string })?.align}
      />

      <div className={`mt-8 grid gap-8 ${contentGridColumns(String(columns.length))}`}>
        {columns.map((column, i) => (
          <div key={i}>
            {column.image ? (
              <Media
                resource={column.image as never}
                className="mb-4 aspect-[3/2] w-full"
                sizes={SIZES.thirdColumn}
                preferSize="wide"
              />
            ) : column.icon ? (
              <Icon name={String(column.icon)} className="mb-3 h-7 w-7 text-[var(--colour-signal)]" />
            ) : null}
            {column.heading ? (
              <h3 className="font-display text-xl">{String(column.heading)}</h3>
            ) : null}
            {column.body ? <p className="mt-2 text-sm opacity-80">{String(column.body)}</p> : null}
            <CmsLinkGroup links={column.cta as never} className="mt-4" />
          </div>
        ))}
      </div>
    </BlockShell>
  )
}

export const BrandStoryBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const images = (block.images ?? []) as Array<{ image?: unknown }>

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          {block.eyebrow ? <p className="eyebrow mb-3">{String(block.eyebrow)}</p> : null}
          <h2 className="text-[length:var(--text-4xl)]">{String(block.heading ?? '')}</h2>
          <RichText data={block.body as never} className="mt-5 opacity-85" />
          {block.signature ? (
            <p className="mt-6 font-display text-lg opacity-70">{String(block.signature)}</p>
          ) : null}
          <CmsLinkGroup links={block.links as never} className="mt-7" />
        </div>

        {images.length > 0 ? (
          <div
            className={`grid gap-3 ${images.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} self-start`}
          >
            {images.map((row, i) => (
              <Media
                key={i}
                resource={row.image as never}
                className={`w-full ${
                  images.length > 1 && i === 0 ? 'col-span-2 aspect-[3/2]' : 'aspect-[4/5]'
                }`}
                sizes={SIZES.half}
                preferSize="portrait"
              />
            ))}
          </div>
        ) : null}
      </div>
    </BlockShell>
  )
}

export const ProductBenefitsBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const benefits = (block.benefits ?? []) as Array<Record<string, unknown>>
  const isRow = block.layout === 'row'

  const Item: React.FC<{ benefit: Record<string, unknown> }> = ({ benefit }) => (
    <div>
      {benefit.icon ? (
        <Icon name={String(benefit.icon)} className="mb-3 h-6 w-6 text-[var(--colour-signal)]" />
      ) : null}
      <h3 className="text-sm font-semibold uppercase tracking-wider">{String(benefit.title)}</h3>
      {benefit.description ? (
        <p className="mt-1.5 text-sm opacity-75">{String(benefit.description)}</p>
      ) : null}
    </div>
  )

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
        align={(block.appearance as { align?: string })?.align}
      />

      {isRow ? (
        <ul className="scroll-row mt-8 -mx-5 px-5 md:-mx-8 md:px-8" tabIndex={0} aria-label="Benefits">
          {benefits.map((benefit, i) => (
            <li key={i} className="w-[70vw] sm:w-[40vw] md:w-[22vw]">
              <Item benefit={benefit} />
            </li>
          ))}
        </ul>
      ) : (
        <div
          className={`mt-8 grid gap-8 ${
            benefits.length >= 6 ? 'sm:grid-cols-2 lg:grid-cols-3' : contentGridColumns(String(benefits.length))
          }`}
        >
          {benefits.map((benefit, i) => (
            <Item key={i} benefit={benefit} />
          ))}
        </div>
      )}
    </BlockShell>
  )
}

export const TechnologySectionBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const technologies = (block.technologies ?? []) as Array<Record<string, unknown>>

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
      />

      <div className="mt-10 space-y-12">
        {technologies.map((tech, i) => {
          const specs = (tech.specs ?? []) as Array<{ label: string; value: string }>
          return (
            <div key={i} className="grid gap-6 md:grid-cols-[1fr_1.4fr] md:gap-10">
              {tech.image ? (
                <Media
                  resource={tech.image as never}
                  className="aspect-square w-full"
                  sizes={SIZES.half}
                  preferSize="square"
                />
              ) : null}
              <div>
                <h3 className="font-display text-[length:var(--text-2xl)]">{String(tech.name)}</h3>
                {tech.tagline ? (
                  <p className="mt-1 text-sm font-semibold uppercase tracking-widest text-[var(--colour-signal)]">
                    {String(tech.tagline)}
                  </p>
                ) : null}
                <p className="mt-3 max-w-[58ch] opacity-80">{String(tech.description)}</p>

                {specs.length > 0 ? (
                  <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
                    {specs.map((spec, si) => (
                      <div key={si}>
                        <dt className="eyebrow">{spec.label}</dt>
                        <dd className="mt-0.5 text-sm font-semibold">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
    </BlockShell>
  )
}

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  inProgress: { label: 'In progress', className: 'bg-[var(--colour-warning)]/15 text-current' },
  goal: { label: 'Goal — not yet met', className: 'bg-current/10' },
  ongoing: { label: 'Ongoing practice', className: 'bg-[var(--colour-success)]/15' },
}

/**
 * Responsible-materials section.
 *
 * The status chip on each commitment and the verification note at the bottom
 * are not decoration — they are what separates a defensible materials page from
 * a greenwashing claim. Both render whenever the data is present.
 */
export const SustainabilitySectionBlock: React.FC<{ block: Record<string, unknown> }> = ({
  block,
}) => {
  const commitments = (block.commitments ?? []) as Array<Record<string, unknown>>

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
      />

      <RichText data={block.body as never} className="mt-5 opacity-85" />

      {commitments.length > 0 ? (
        <ul className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {commitments.map((commitment, i) => {
            const status = STATUS_LABELS[String(commitment.status ?? 'inProgress')]
            return (
              <li key={i} className="border-t-2 border-current/25 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-lg">{String(commitment.title)}</h3>
                  {status ? (
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest ${status.className}`}
                    >
                      {status.label}
                    </span>
                  ) : null}
                </div>
                {commitment.metric ? (
                  <p className="mt-2 font-display text-3xl">{String(commitment.metric)}</p>
                ) : null}
                <p className="mt-2 text-sm opacity-80">{String(commitment.description)}</p>
              </li>
            )
          })}
        </ul>
      ) : null}

      <CmsLinkGroup links={block.links as never} className="mt-8" />

      {block.verificationNotice ? (
        <p className="mt-10 max-w-[72ch] border-l-2 border-current/40 pl-4 text-xs leading-relaxed opacity-70">
          {String(block.verificationNotice)}
        </p>
      ) : null}
    </BlockShell>
  )
}

export const StatisticsBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const stats = (block.stats ?? []) as Array<Record<string, unknown>>

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <SectionHeader
        eyebrow={block.eyebrow as string}
        heading={block.heading as string}
        headingLevel={block.headingLevel as string}
        intro={block.intro as string}
        align={(block.appearance as { align?: string })?.align}
      />

      <dl className={`mt-8 grid gap-8 ${contentGridColumns(String(stats.length))}`}>
        {stats.map((stat, i) => (
          <div key={i}>
            <dt className="sr-only">{String(stat.label)}</dt>
            <dd>
              <span className="block font-display text-[length:var(--text-4xl)] leading-none">
                {String(stat.value)}
              </span>
              <span className="mt-2 block text-sm font-semibold">{String(stat.label)}</span>
              {stat.footnote ? (
                <span className="mt-1 block text-xs opacity-60">{String(stat.footnote)}</span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </BlockShell>
  )
}

export const CallToActionBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => (
  <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
    <div className="mx-auto max-w-[52ch] text-center">
      <h2 className="text-[length:var(--text-4xl)]">{String(block.heading ?? '')}</h2>
      {block.body ? <p className="mt-4 opacity-80">{String(block.body)}</p> : null}
      <CmsLinkGroup links={block.links as never} className="mt-7 justify-center" />
    </div>
  </BlockShell>
)

export const SpacerBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const heights: Record<string, string> = {
    sm: 'h-8 md:h-12',
    md: 'h-14 md:h-20',
    lg: 'h-20 md:h-32',
    xl: 'h-28 md:h-48',
  }
  return <div className={heights[String(block.size ?? 'md')] ?? heights.md} aria-hidden="true" />
}

export const DividerBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => (
  <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
    {block.style === 'mark' ? (
      <div className="flex justify-center" aria-hidden="true">
        <span className="font-display text-2xl tracking-[0.4em] opacity-30">///</span>
      </div>
    ) : (
      <hr
        className={
          block.style === 'rule'
            ? 'border-t-2 border-current/30'
            : 'border-t border-[var(--colour-line)]'
        }
      />
    )}
  </BlockShell>
)

/**
 * Custom HTML.
 *
 * Rendered verbatim. The security boundary is the Super-Admin-only field
 * access in the CMS, not anything this component does — see the block
 * definition for why sanitising here would be theatre.
 */
export const CustomHtmlBlock: React.FC<{ block: Record<string, unknown> }> = ({ block }) => {
  const html = block.html as string | undefined
  if (!html) return null

  return (
    <BlockShell appearance={block.appearance as never} visibility={block.visibility as never}>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </BlockShell>
  )
}
