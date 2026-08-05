import type { Block } from 'payload'
import { blockAppearance, sectionHeaderFields } from '@/fields/blockAppearance'
import { linkGroupField } from '@/fields/link'

/** Conversion, capture, and support blocks. */

export const NewsletterSignup: Block = {
  slug: 'signup',
  labels: { singular: 'Newsletter signup', plural: 'Newsletter signup sections' },
  imageAltText: 'An email capture form with an incentive.',
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'textarea' },
    {
      name: 'incentive',
      type: 'text',
      label: 'Incentive',
      admin: { description: 'e.g. "10% off your first order". Shown as a highlighted line.' },
    },
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      required: true,
      label: 'Which form',
      admin: {
        description: 'Forms and their notification emails are managed under Marketing → Forms.',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Image (optional)',
    },
    {
      name: 'consentText',
      type: 'textarea',
      label: 'Consent line',
      defaultValue:
        'By subscribing you agree to receive marketing emails from KINETA. Unsubscribe any time. See our Privacy Policy.',
      admin: {
        description:
          'Required for GDPR/PECR consent in the UK and EU. [PLACEHOLDER: have this wording reviewed by legal counsel for your markets.]',
      },
    },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'inline',
      options: [
        { label: 'Centred', value: 'centered' },
        { label: 'Text left, form right', value: 'inline' },
        { label: 'With image', value: 'image' },
      ],
    },
    blockAppearance(),
  ],
}

export const FaqAccordion: Block = {
  slug: 'faq',
  labels: { singular: 'FAQ accordion', plural: 'FAQ accordions' },
  imageAltText: 'Expandable question-and-answer list.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'source',
      type: 'radio',
      defaultValue: 'category',
      label: 'Choose questions by',
      options: [
        { label: 'Category', value: 'category' },
        { label: 'Picking them myself', value: 'manual' },
      ],
      admin: { layout: 'horizontal' },
    },
    {
      name: 'category',
      type: 'select',
      label: 'Category',
      options: [
        { label: 'Ordering', value: 'ordering' },
        { label: 'Shipping & delivery', value: 'shipping' },
        { label: 'Returns & exchanges', value: 'returns' },
        { label: 'Sizing & fit', value: 'sizing' },
        { label: 'Product care', value: 'care' },
        { label: 'Materials & sourcing', value: 'materials' },
        { label: 'Accounts & privacy', value: 'account' },
      ],
      admin: { condition: (_, s) => s?.source === 'category' },
    },
    {
      name: 'faqs',
      type: 'relationship',
      relationTo: 'faqs',
      hasMany: true,
      admin: { condition: (_, s) => s?.source === 'manual' },
    },
    {
      name: 'emitSchema',
      type: 'checkbox',
      label: 'Add FAQ structured data for search engines',
      defaultValue: true,
      admin: {
        description:
          'Only enable on one FAQ section per page, and only where the answers are genuinely on the page.',
      },
    },
    linkGroupField({ max: 1, name: 'cta' }),
    blockAppearance(),
  ],
}

export const CountdownTimer: Block = {
  slug: 'countdown',
  labels: { singular: 'Countdown timer', plural: 'Countdown timers' },
  imageAltText: 'A live countdown to a launch or deadline.',
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'textarea' },
    {
      name: 'endsAt',
      type: 'date',
      label: 'Counts down to',
      required: true,
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'expiredMessage',
      type: 'text',
      label: 'Message once it ends',
      defaultValue: 'This one’s closed — but there’s always something new landing.',
      admin: {
        description: 'Shown in place of the timer. Never leave a countdown showing zeros.',
      },
    },
    {
      name: 'hideWhenExpired',
      type: 'checkbox',
      label: 'Hide the whole section once it ends',
      defaultValue: false,
    },
    linkGroupField({ max: 1, name: 'cta' }),
    blockAppearance(),
  ],
}

export const PromotionalOffer: Block = {
  slug: 'offer',
  labels: { singular: 'Promotional offer', plural: 'Promotional offers' },
  imageAltText: 'A discount or offer with a code.',
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'textarea' },
    {
      type: 'row',
      fields: [
        { name: 'code', type: 'text', label: 'Discount code', admin: { width: '50%' } },
        {
          name: 'showCopyButton',
          type: 'checkbox',
          label: 'Show a "copy code" button',
          defaultValue: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'terms',
      type: 'textarea',
      label: 'Terms and conditions',
      admin: {
        description:
          'Exclusions, minimum spend, end date. [PLACEHOLDER: promotional terms require legal review.]',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    linkGroupField({ max: 1, name: 'cta' }),
    blockAppearance(),
  ],
}

export const BlogPreview: Block = {
  slug: 'journal',
  labels: { singular: 'Journal preview', plural: 'Journal previews' },
  imageAltText: 'Recent journal posts.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'source',
      type: 'radio',
      defaultValue: 'auto',
      label: 'Choose posts by',
      options: [
        { label: 'Most recent', value: 'auto' },
        { label: 'Picking them myself', value: 'manual' },
      ],
      admin: { layout: 'horizontal' },
    },
    {
      name: 'posts',
      type: 'relationship',
      relationTo: 'posts',
      hasMany: true,
      admin: { condition: (_, s) => s?.source === 'manual' },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      label: 'Limit to category',
      admin: { condition: (_, s) => s?.source === 'auto' },
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 3,
      min: 1,
      max: 12,
      admin: { condition: (_, s) => s?.source === 'auto' },
    },
    linkGroupField({ max: 1, name: 'cta' }),
    blockAppearance(),
  ],
}

export const ContactFormBlock: Block = {
  slug: 'form',
  labels: { singular: 'Form', plural: 'Form sections' },
  imageAltText: 'Any form built in the Forms area.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      required: true,
      label: 'Which form',
    },
    {
      name: 'sidebar',
      type: 'richText',
      label: 'Text beside the form',
      admin: { description: 'Optional. Good place for opening hours or a support email.' },
    },
    blockAppearance(),
  ],
}

export const StoreLocator: Block = {
  slug: 'stores',
  labels: { singular: 'Store locator', plural: 'Store locators' },
  imageAltText: 'Stockist list — placeholder for a future map integration.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'placeholderNotice',
      type: 'ui',
      admin: {
        components: { Field: '@/components/admin/Notices#StoreLocatorNotice' },
      },
    },
    {
      name: 'locations',
      type: 'array',
      label: 'Stockists',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'addressLine1', type: 'text', required: true },
        { name: 'addressLine2', type: 'text' },
        { name: 'city', type: 'text', required: true },
        { name: 'postcode', type: 'text' },
        { name: 'country', type: 'text', required: true },
        { name: 'phone', type: 'text' },
        { name: 'hours', type: 'textarea', label: 'Opening hours' },
        {
          name: 'isPlaceholder',
          type: 'checkbox',
          label: 'Placeholder location — not a real address',
          defaultValue: true,
          admin: {
            description:
              'Shows an "example location" label. Publishing a fictional address as real is misleading and, for a trading address, unlawful in many jurisdictions.',
          },
        },
      ],
      admin: { initCollapsed: true },
    },
    blockAppearance(),
  ],
}
