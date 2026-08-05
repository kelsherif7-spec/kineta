/**
 * Minimal Lexical document builders for seeding.
 *
 * Payload stores rich text as a Lexical editor state. Hand-writing that JSON
 * for every seeded paragraph is unreadable, so seed data is authored as a small
 * markdown-like array and converted here.
 *
 * Supported: paragraphs, H2/H3, bullet lists, numbered lists, blockquotes, and
 * inline **bold**. That is the same feature set the editor exposes, which is
 * the point — seeded content cannot contain formatting an editor could not
 * reproduce.
 */

type LexicalNode = { type: string; version: number; [k: string]: unknown }

const textNode = (text: string, bold = false): LexicalNode => ({
  type: 'text',
  detail: 0,
  format: bold ? 1 : 0,
  mode: 'normal',
  style: '',
  text,
  version: 1,
})

/** Split on **bold** markers into a run of text nodes. */
const inline = (text: string): LexicalNode[] => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean)
  return parts.map((part) =>
    part.startsWith('**') && part.endsWith('**')
      ? textNode(part.slice(2, -2), true)
      : textNode(part),
  )
}

const paragraph = (text: string): LexicalNode => ({
  type: 'paragraph',
  children: inline(text),
  direction: 'ltr',
  format: '',
  indent: 0,
  textFormat: 0,
  version: 1,
})

const heading = (text: string, tag: 'h2' | 'h3' | 'h4'): LexicalNode => ({
  type: 'heading',
  tag,
  children: inline(text),
  direction: 'ltr',
  format: '',
  indent: 0,
  version: 1,
})

const listItem = (text: string, value: number): LexicalNode => ({
  type: 'listitem',
  children: inline(text),
  checked: undefined,
  direction: 'ltr',
  format: '',
  indent: 0,
  value,
  version: 1,
})

const list = (items: string[], ordered: boolean): LexicalNode => ({
  type: 'list',
  listType: ordered ? 'number' : 'bullet',
  tag: ordered ? 'ol' : 'ul',
  start: 1,
  children: items.map((item, i) => listItem(item, i + 1)),
  direction: 'ltr',
  format: '',
  indent: 0,
  version: 1,
})

const quote = (text: string): LexicalNode => ({
  type: 'quote',
  children: inline(text),
  direction: 'ltr',
  format: '',
  indent: 0,
  version: 1,
})

export type Line =
  | string
  | { h2: string }
  | { h3: string }
  | { ul: string[] }
  | { ol: string[] }
  | { quote: string }

/**
 * Build a Lexical editor state.
 *
 *   rich([
 *     'A plain paragraph with **emphasis**.',
 *     { h2: 'A heading' },
 *     { ul: ['One', 'Two'] },
 *   ])
 */
export const rich = (lines: Line[]) => ({
  root: {
    type: 'root',
    children: lines.map((line) => {
      if (typeof line === 'string') return paragraph(line)
      if ('h2' in line) return heading(line.h2, 'h2')
      if ('h3' in line) return heading(line.h3, 'h3')
      if ('ul' in line) return list(line.ul, false)
      if ('ol' in line) return list(line.ol, true)
      return quote(line.quote)
    }),
    direction: 'ltr' as const,
    format: '' as const,
    indent: 0,
    version: 1,
  },
})
