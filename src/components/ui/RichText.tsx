import React from 'react'
import Link from 'next/link'
import { Media, SIZES } from './Media'

/**
 * Lexical rich-text renderer.
 *
 * Written by hand rather than pulled from a package so the output is exactly
 * the semantic HTML the design system styles — and so `<a>` nodes go through
 * our own href resolution and get the same `rel` treatment as CmsLink.
 *
 * Unknown node types render their children rather than throwing. A malformed
 * or future node should degrade to its text, never blank the page.
 */

type LexicalNode = {
  type: string
  version?: number
  children?: LexicalNode[]
  text?: string
  format?: number | string
  tag?: string
  listType?: string
  fields?: Record<string, unknown>
  value?: unknown
  relationTo?: string
  url?: string
  newTab?: boolean
  [key: string]: unknown
}

type LexicalRoot = { root?: { children?: LexicalNode[] } } | null | undefined

// Lexical stores inline formatting as a bitmask on the text node.
const FORMAT_BOLD = 1
const FORMAT_ITALIC = 1 << 1
const FORMAT_STRIKETHROUGH = 1 << 2
const FORMAT_UNDERLINE = 1 << 3
const FORMAT_CODE = 1 << 4
const FORMAT_SUBSCRIPT = 1 << 5
const FORMAT_SUPERSCRIPT = 1 << 6

const renderText = (node: LexicalNode, key: React.Key): React.ReactNode => {
  const format = typeof node.format === 'number' ? node.format : 0
  let element: React.ReactNode = node.text ?? ''

  if (format & FORMAT_CODE) element = <code className="rounded bg-black/8 px-1 py-0.5 text-[0.9em]">{element}</code>
  if (format & FORMAT_BOLD) element = <strong>{element}</strong>
  if (format & FORMAT_ITALIC) element = <em>{element}</em>
  if (format & FORMAT_UNDERLINE) element = <u>{element}</u>
  if (format & FORMAT_STRIKETHROUGH) element = <s>{element}</s>
  if (format & FORMAT_SUBSCRIPT) element = <sub>{element}</sub>
  if (format & FORMAT_SUPERSCRIPT) element = <sup>{element}</sup>

  return <React.Fragment key={key}>{element}</React.Fragment>
}

const linkHref = (fields: Record<string, unknown> | undefined): string => {
  if (!fields) return '#'
  if (fields.linkType === 'custom' || fields.url) {
    const url = String(fields.url ?? '#')
    if (/^\s*(javascript|data|vbscript):/i.test(url)) return '#'
    return url
  }
  const doc = fields.doc as { relationTo?: string; value?: { slug?: string } } | undefined
  if (!doc?.value?.slug) return '#'
  const prefixes: Record<string, string> = {
    pages: '',
    products: '/products',
    'collections': '/collections',
    posts: '/journal',
  }
  if (doc.relationTo === 'pages' && doc.value.slug === 'home') return '/'
  return `${prefixes[doc.relationTo ?? 'pages'] ?? ''}/${doc.value.slug}`
}

const renderNodes = (nodes: LexicalNode[] | undefined): React.ReactNode => {
  if (!nodes?.length) return null

  return nodes.map((node, index) => {
    const key = `${node.type}-${index}`

    switch (node.type) {
      case 'text':
        return renderText(node, key)

      case 'linebreak':
        return <br key={key} />

      case 'paragraph': {
        const children = renderNodes(node.children)
        // Lexical emits an empty paragraph for a blank line; rendering it
        // produces a stray gap, so drop it.
        if (!node.children?.length) return null
        return <p key={key}>{children}</p>
      }

      case 'heading': {
        const Tag = (node.tag ?? 'h2') as 'h2' | 'h3' | 'h4'
        return <Tag key={key}>{renderNodes(node.children)}</Tag>
      }

      case 'list': {
        const Tag = node.listType === 'number' ? 'ol' : 'ul'
        return <Tag key={key}>{renderNodes(node.children)}</Tag>
      }

      case 'listitem':
        return <li key={key}>{renderNodes(node.children)}</li>

      case 'quote':
        return <blockquote key={key}>{renderNodes(node.children)}</blockquote>

      case 'horizontalrule':
        return <hr key={key} className="my-10 border-[var(--colour-line)]" />

      case 'link':
      case 'autolink': {
        const fields = node.fields as Record<string, unknown> | undefined
        const href = linkHref(fields)
        const newTab = Boolean(fields?.newTab)
        const external = /^https?:\/\//i.test(href)
        const content = renderNodes(node.children)

        if (external || href.startsWith('#') || href.startsWith('mailto:')) {
          return (
            <a
              key={key}
              href={href}
              {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              {content}
              {newTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
            </a>
          )
        }
        return (
          <Link key={key} href={href}>
            {content}
          </Link>
        )
      }

      case 'upload': {
        const media = node.value
        const fields = (node.fields ?? {}) as { caption?: string; size?: string }
        const widthClass =
          fields.size === 'inline'
            ? 'max-w-sm'
            : fields.size === 'wide'
              ? '-mx-4 md:-mx-16'
              : 'w-full'

        return (
          <figure key={key} className={`my-8 ${widthClass}`}>
            <Media
              resource={media as never}
              className="aspect-[3/2] w-full"
              sizes={SIZES.full}
              preferSize="wide"
            />
            {fields.caption ? (
              <figcaption className="mt-2 text-sm opacity-70">{fields.caption}</figcaption>
            ) : null}
          </figure>
        )
      }

      default:
        // Unknown node — render whatever text it contains rather than nothing.
        return node.children?.length ? (
          <React.Fragment key={key}>{renderNodes(node.children)}</React.Fragment>
        ) : null
    }
  })
}

export const RichText: React.FC<{
  data: LexicalRoot
  className?: string
}> = ({ data, className = '' }) => {
  if (!data?.root?.children?.length) return null
  return <div className={`prose-kineta ${className}`}>{renderNodes(data.root.children)}</div>
}

/**
 * Flatten rich text to a plain string.
 * Used for meta descriptions and for FAQ structured data, where the answer must
 * be text rather than markup.
 */
export const richTextToPlain = (data: LexicalRoot): string => {
  const walk = (nodes: LexicalNode[] | undefined): string =>
    (nodes ?? [])
      .map((node) => {
        if (node.type === 'text') return node.text ?? ''
        if (node.type === 'linebreak') return ' '
        const inner = walk(node.children)
        return node.type === 'paragraph' || node.type === 'heading' ? `${inner} ` : inner
      })
      .join('')

  return walk(data?.root?.children).replace(/\s+/g, ' ').trim()
}
