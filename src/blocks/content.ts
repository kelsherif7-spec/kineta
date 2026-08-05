import type { Block } from 'payload'
import { blockAppearance, sectionHeaderFields } from '@/fields/blockAppearance'
import { linkGroupField } from '@/fields/link'
import { superAdminFieldOnly } from '@/access'

/** Editorial and storytelling blocks. */

export const RichTextBlock: Block = {
  slug: 'text',
  labels: { singular: 'Text', plural: 'Text sections' },
  imageAltText: 'A block of formatted text.',
  fields: [
    { name: 'content', type: 'richText', label: false, required: true },
    blockAppearance(),
  ],
}

export const ImageText: Block = {
  slug: 'imgText',
  labels: { singular: 'Image and text', plural: 'Image and text sections' },
  imageAltText: 'An image beside a column of text.',
  fields: [
    { name: 'eyebrow', type: 'text' },
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'body', type: 'richText', label: 'Body copy' },
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'imageSide',
          type: 'select',
          label: 'Image on',
          defaultValue: 'left',
          options: [
            { label: 'Left', value: 'left' },
            { label: 'Right', value: 'right' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'imageWidth',
          type: 'select',
          label: 'Image width',
          defaultValue: 'half',
          options: [
            { label: 'One third', value: 'third' },
            { label: 'Half', value: 'half' },
            { label: 'Two thirds', value: 'twothirds' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    linkGroupField({ max: 2 }),
    blockAppearance(),
  ],
}

export const MultiColumn: Block = {
  slug: 'columns',
  labels: { singular: 'Multi-column content', plural: 'Multi-column sections' },
  imageAltText: 'Two to four columns of text, each with an optional icon.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'columns',
      type: 'array',
      label: 'Columns',
      minRows: 1,
      maxRows: 4,
      fields: [
        { name: 'icon', type: 'text', label: 'Icon name', admin: { description: 'Optional. See Design → Icons in the admin guide for the available set.' } },
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Or an image' },
        { name: 'heading', type: 'text' },
        { name: 'body', type: 'textarea' },
        linkGroupField({ max: 1, name: 'cta' }),
      ],
      admin: { initCollapsed: true },
    },
    blockAppearance(),
  ],
}

export const BrandStory: Block = {
  slug: 'story',
  labels: { singular: 'Brand story', plural: 'Brand story sections' },
  imageAltText: 'A statement of what the brand stands for, with imagery.',
  fields: [
    { name: 'eyebrow', type: 'text', defaultValue: 'Our story' },
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'richText' },
    {
      name: 'images',
      type: 'array',
      label: 'Images',
      maxRows: 3,
      fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }],
    },
    {
      name: 'signature',
      type: 'text',
      label: 'Signature line',
      admin: { description: 'e.g. "— The KINETA team". Optional.' },
    },
    linkGroupField({ max: 2 }),
    blockAppearance(),
  ],
}

export const ProductBenefits: Block = {
  slug: 'benefits',
  labels: { singular: 'Value proposition', plural: 'Value proposition sections' },
  imageAltText: 'A row of short benefit statements with icons.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'benefits',
      type: 'array',
      label: 'Benefits',
      minRows: 2,
      maxRows: 6,
      fields: [
        { name: 'icon', type: 'text', label: 'Icon name' },
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
      ],
      admin: { initCollapsed: true },
    },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'grid',
      options: [
        { label: 'Grid', value: 'grid' },
        { label: 'Single row, scrolls on mobile', value: 'row' },
      ],
    },
    blockAppearance(),
  ],
}

export const TechnologySection: Block = {
  slug: 'tech',
  labels: { singular: 'Performance technology', plural: 'Performance technology sections' },
  imageAltText: 'Named fabric technologies with explanations.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'technologies',
      type: 'array',
      label: 'Technologies',
      minRows: 1,
      fields: [
        { name: 'name', type: 'text', required: true, label: 'Technology name' },
        { name: 'tagline', type: 'text' },
        { name: 'description', type: 'textarea', required: true },
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Fabric detail shot' },
        {
          name: 'specs',
          type: 'array',
          label: 'Specifications',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'value', type: 'text', required: true },
          ],
        },
      ],
      admin: { initCollapsed: true },
    },
    blockAppearance(),
  ],
}

export const SustainabilitySection: Block = {
  slug: 'impact',
  labels: { singular: 'Responsible materials', plural: 'Responsible materials sections' },
  imageAltText: 'The brand’s materials and packaging position.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'body',
      type: 'richText',
      admin: {
        description:
          'Keep claims specific and qualified — "made with 62% recycled polyester", not "eco-friendly". Vague environmental claims are regulated in the UK, EU, and US.',
      },
    },
    {
      name: 'commitments',
      type: 'array',
      label: 'Commitments',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
        {
          name: 'status',
          type: 'select',
          label: 'Status',
          defaultValue: 'inProgress',
          options: [
            { label: 'In progress', value: 'inProgress' },
            { label: 'Goal — not yet met', value: 'goal' },
            { label: 'Ongoing practice', value: 'ongoing' },
          ],
          admin: {
            description:
              'Shown to visitors. Labelling a goal as a goal is what keeps this page defensible.',
          },
        },
        { name: 'metric', type: 'text', label: 'Supporting figure', admin: { description: 'Optional. Only use a number you can evidence.' } },
      ],
      admin: { initCollapsed: true },
    },
    {
      name: 'verificationNotice',
      type: 'textarea',
      label: 'Verification note',
      defaultValue:
        '[PLACEHOLDER] All material and packaging figures on this page are illustrative and must be substantiated by supplier documentation before publication.',
      admin: {
        description:
          'Displayed in small print. Remove only once every claim above is backed by supplier evidence and reviewed by legal counsel.',
      },
    },
    linkGroupField({ max: 2 }),
    blockAppearance(),
  ],
}

export const Statistics: Block = {
  slug: 'stats',
  labels: { singular: 'Statistics', plural: 'Statistics sections' },
  imageAltText: 'A row of large numbers with labels.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'stats',
      type: 'array',
      label: 'Statistics',
      minRows: 2,
      maxRows: 4,
      fields: [
        { name: 'value', type: 'text', required: true, admin: { description: 'e.g. "4 years" or "62%"' } },
        { name: 'label', type: 'text', required: true },
        { name: 'footnote', type: 'text' },
      ],
    },
    blockAppearance(),
  ],
}

export const CallToAction: Block = {
  slug: 'cta',
  labels: { singular: 'Call to action', plural: 'Calls to action' },
  imageAltText: 'A closing prompt with buttons.',
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'textarea' },
    linkGroupField({ max: 2 }),
    blockAppearance(),
  ],
}

export const Spacer: Block = {
  slug: 'spacer',
  labels: { singular: 'Spacer', plural: 'Spacers' },
  imageAltText: 'Empty vertical space.',
  fields: [
    {
      name: 'size',
      type: 'select',
      defaultValue: 'md',
      label: 'Height',
      options: [
        { label: 'Small', value: 'sm' },
        { label: 'Medium', value: 'md' },
        { label: 'Large', value: 'lg' },
        { label: 'Extra large', value: 'xl' },
      ],
    },
  ],
}

export const Divider: Block = {
  slug: 'divider',
  labels: { singular: 'Divider', plural: 'Dividers' },
  imageAltText: 'A horizontal rule.',
  fields: [
    {
      name: 'style',
      type: 'select',
      defaultValue: 'line',
      options: [
        { label: 'Thin line', value: 'line' },
        { label: 'Thick rule', value: 'rule' },
        { label: 'Brand mark', value: 'mark' },
      ],
    },
    blockAppearance(),
  ],
}

/**
 * Arbitrary markup. Restricted to Super Administrators at the field level:
 * anything typed here executes with full privileges in every visitor's browser,
 * which makes it the highest-risk surface in the CMS. Output is rendered
 * verbatim, so the role gate is the only control — there is no sanitiser that
 * would leave the block useful.
 */
export const CustomHtml: Block = {
  slug: 'html',
  labels: { singular: 'Custom HTML', plural: 'Custom HTML blocks' },
  imageAltText: 'Raw HTML supplied by an administrator.',
  fields: [
    {
      name: 'notice',
      type: 'ui',
      admin: {
        components: {
          Field: '@/components/admin/Notices#CustomHtmlNotice',
        },
      },
    },
    {
      name: 'html',
      type: 'code',
      label: 'HTML',
      required: true,
      admin: { language: 'html' },
      access: {
        create: superAdminFieldOnly,
        update: superAdminFieldOnly,
      },
    },
    blockAppearance(),
  ],
}
