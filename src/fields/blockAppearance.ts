import type { Field } from 'payload'

/**
 * Appearance + visibility controls attached to every page-builder block.
 *
 * These live in a collapsed "Section settings" panel so the common case
 * (type a headline, pick an image) stays uncluttered, while the layout knobs
 * are one click away. Values map onto CSS custom properties and utility
 * classes in `<BlockShell>` — no block component reimplements them.
 */

export const backgroundOptions = [
  { label: 'None (page background)', value: 'none' },
  { label: 'Chalk — soft off-white', value: 'chalk' },
  { label: 'Ink — near-black', value: 'ink' },
  { label: 'Moss — deep green', value: 'moss' },
  { label: 'Signal — brand orange', value: 'signal' },
  { label: 'Image', value: 'image' },
] as const

const spacingOptions = [
  { label: 'None', value: 'none' },
  { label: 'Small', value: 'sm' },
  { label: 'Medium (default)', value: 'md' },
  { label: 'Large', value: 'lg' },
  { label: 'Extra large', value: 'xl' },
]

export const blockAppearance = (): Field => ({
  type: 'collapsible',
  label: 'Section settings',
  admin: { initCollapsed: true },
  fields: [
    {
      name: 'appearance',
      type: 'group',
      label: false,
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'background',
              type: 'select',
              label: 'Background',
              defaultValue: 'none',
              options: [...backgroundOptions],
              admin: { width: '50%' },
            },
            {
              name: 'width',
              type: 'select',
              label: 'Width',
              defaultValue: 'contained',
              options: [
                { label: 'Contained', value: 'contained' },
                { label: 'Wide', value: 'wide' },
                { label: 'Full width', value: 'full' },
                { label: 'Narrow (reading width)', value: 'narrow' },
              ],
              admin: { width: '50%' },
            },
          ],
        },
        {
          name: 'backgroundImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Background image',
          admin: {
            condition: (_, sibling) => sibling?.background === 'image',
            description:
              'A dark scrim is applied automatically so text keeps a 4.5:1 contrast ratio.',
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'align',
              type: 'select',
              label: 'Text alignment',
              defaultValue: 'left',
              options: [
                { label: 'Left', value: 'left' },
                { label: 'Centre', value: 'center' },
                { label: 'Right', value: 'right' },
              ],
              admin: { width: '33%' },
            },
            {
              name: 'paddingTop',
              type: 'select',
              label: 'Space above',
              defaultValue: 'md',
              options: spacingOptions,
              admin: { width: '33%' },
            },
            {
              name: 'paddingBottom',
              type: 'select',
              label: 'Space below',
              defaultValue: 'md',
              options: spacingOptions,
              admin: { width: '34%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'anchorId',
              type: 'text',
              label: 'Anchor ID',
              admin: {
                width: '50%',
                description: 'Lets you link straight to this section, e.g. #sizing.',
              },
              validate: (value: unknown) => {
                if (!value) return true
                if (typeof value === 'string' && /^[a-z][a-z0-9-]*$/.test(value)) return true
                return 'Start with a letter; use lowercase letters, numbers, and hyphens.'
              },
            },
            {
              name: 'className',
              type: 'text',
              label: 'Extra CSS classes',
              admin: {
                width: '50%',
                description: 'Advanced. Space-separated class names for bespoke styling.',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'visibility',
      type: 'group',
      label: 'Visibility & scheduling',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'hidden',
              type: 'checkbox',
              label: 'Hide this section',
              defaultValue: false,
              admin: {
                width: '50%',
                description: 'Keeps the section but removes it from the live site.',
              },
            },
            {
              name: 'devices',
              type: 'select',
              label: 'Show on',
              defaultValue: 'all',
              options: [
                { label: 'All devices', value: 'all' },
                { label: 'Mobile only', value: 'mobile' },
                { label: 'Tablet and desktop only', value: 'desktop' },
              ],
              admin: { width: '50%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'startDate',
              type: 'date',
              label: 'Show from',
              admin: {
                width: '50%',
                date: { pickerAppearance: 'dayAndTime' },
                description: 'Optional. The section stays hidden until this moment.',
              },
            },
            {
              name: 'endDate',
              type: 'date',
              label: 'Hide after',
              admin: {
                width: '50%',
                date: { pickerAppearance: 'dayAndTime' },
                description: 'Optional. Useful for sale banners that must come down on time.',
              },
            },
          ],
        },
      ],
    },
  ],
})

/** Shared eyebrow / heading / intro trio used by most content blocks. */
export const sectionHeaderFields = (): Field[] => [
  {
    name: 'eyebrow',
    type: 'text',
    label: 'Eyebrow',
    admin: { description: 'Small label above the heading. Optional.' },
  },
  {
    name: 'heading',
    type: 'text',
    label: 'Heading',
  },
  {
    name: 'headingLevel',
    type: 'select',
    label: 'Heading level',
    defaultValue: 'h2',
    options: [
      { label: 'H2 — a main section of the page', value: 'h2' },
      { label: 'H3 — a subsection', value: 'h3' },
    ],
    admin: {
      description:
        'Keep the page in order: H1 is the page title, so sections normally start at H2.',
    },
  },
  {
    name: 'intro',
    type: 'textarea',
    label: 'Intro text',
  },
]
