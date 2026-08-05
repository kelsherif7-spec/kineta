import type { Field } from 'payload'

type LinkOptions = {
  /** Show button style/size pickers. Off for plain text links. */
  appearance?: boolean
  overrides?: Partial<Field>
}

/**
 * A link that can point at a CMS document or an external URL.
 *
 * Storing a relationship rather than a hard-coded path means an editor can
 * rename a collection's slug without leaving dead navigation behind — the URL
 * is resolved at render time by `resolveLinkHref()` in `src/lib/links.ts`.
 */
export const linkField = ({ appearance = true, overrides = {} }: LinkOptions = {}): Field => {
  const fields: Field[] = [
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          type: 'radio',
          label: 'Link to',
          defaultValue: 'reference',
          options: [
            { label: 'A page on this site', value: 'reference' },
            { label: 'A custom URL', value: 'custom' },
          ],
          admin: { layout: 'horizontal', width: '50%' },
        },
        {
          name: 'label',
          type: 'text',
          label: 'Link text',
          required: true,
          admin: {
            width: '50%',
            description: 'What the visitor reads. Be specific — "Shop leggings", not "Click here".',
          },
        },
      ],
    },
    {
      name: 'reference',
      type: 'relationship',
      label: 'Destination',
      relationTo: ['pages', 'products', 'collections', 'posts'],
      required: true,
      maxDepth: 1,
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'reference',
      },
    },
    {
      name: 'url',
      type: 'text',
      label: 'URL',
      required: true,
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'custom',
        description: 'Include https:// for external links, or start with / for an internal path.',
      },
      validate: (value: unknown, { siblingData }: { siblingData: unknown }) => {
        const sibling = siblingData as { type?: string } | undefined
        if (sibling?.type !== 'custom') return true
        if (typeof value !== 'string' || !value) return 'A URL is required.'
        if (value.startsWith('/') || value.startsWith('#')) return true
        // Block javascript: and data: URLs — these are an XSS vector when an
        // editor account is compromised.
        if (/^(https?|mailto|tel):/i.test(value)) return true
        return 'Use https://, mailto:, tel:, or a path starting with /'
      },
    },
    {
      name: 'newTab',
      type: 'checkbox',
      label: 'Open in a new tab',
      defaultValue: false,
      admin: {
        description:
          'Screen-reader users are not warned about this. Reserve it for links leaving the site.',
      },
    },
  ]

  if (appearance) {
    fields.push({
      type: 'row',
      fields: [
        {
          name: 'appearance',
          type: 'select',
          label: 'Style',
          defaultValue: 'primary',
          options: [
            { label: 'Primary button', value: 'primary' },
            { label: 'Secondary button', value: 'secondary' },
            { label: 'Outline button', value: 'outline' },
            { label: 'Text link with arrow', value: 'link' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'size',
          type: 'select',
          label: 'Size',
          defaultValue: 'md',
          options: [
            { label: 'Small', value: 'sm' },
            { label: 'Medium', value: 'md' },
            { label: 'Large', value: 'lg' },
          ],
          admin: { width: '50%' },
        },
      ],
    })
  }

  return {
    name: 'link',
    type: 'group',
    ...overrides,
    fields,
  } as Field
}

/** A repeatable list of links — used for CTA rows and menu columns. */
export const linkGroupField = (options: LinkOptions & { name?: string; max?: number } = {}): Field => ({
  name: options.name ?? 'links',
  type: 'array',
  label: 'Buttons',
  maxRows: options.max ?? 3,
  fields: [linkField(options)],
  admin: {
    initCollapsed: true,
  },
})
