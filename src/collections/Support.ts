import type { CollectionConfig } from 'payload'
import {
  anyone,
  canManageContent,
  canManageCommerce,
  canManageCommerceField,
  publishedOrAuthenticated,
  rolesAccess,
  rolesFieldAccess,
  superAdminOnly,
} from '@/access'
import { slugField } from '@/fields/slug'
import { seoFields } from '@/fields/seo'
import { logActivity } from '@/hooks/logActivity'

/** Journal categories. */
export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Journal category', plural: 'Journal categories' },
  admin: { useAsTitle: 'title', group: 'Content', defaultColumns: ['title', 'slug'] },
  access: {
    read: anyone,
    create: canManageContent,
    update: canManageContent,
    delete: rolesAccess('contentAdmin'),
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title'),
    { name: 'description', type: 'textarea', admin: { description: 'Shown on the category page — good for SEO.' } },
    { name: 'image', type: 'upload', relationTo: 'media' },
    seoFields(),
  ],
}

/**
 * Testimonials — marketing quotes.
 *
 * Deliberately separate from `reviews`. Testimonials never contribute a star
 * rating and never feed AggregateRating structured data, because they are not
 * tied to a verified purchase.
 */
export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  labels: { singular: 'Testimonial', plural: 'Testimonials' },
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'isPlaceholder', 'product', 'updatedAt'],
    description: 'Quotes used in marketing sections. These are not product reviews.',
  },
  access: {
    read: publishedOrAuthenticated,
    create: canManageContent,
    update: canManageContent,
    delete: rolesAccess('contentAdmin'),
  },
  versions: { drafts: true },
  fields: [
    { name: 'quote', type: 'textarea', required: true, label: 'Quote' },
    { name: 'name', type: 'text', required: true, label: 'Attributed to' },
    { name: 'context', type: 'text', label: 'Context', admin: { description: 'e.g. "Marathon runner, Leeds" or "Yoga teacher".' } },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Photo' },
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      label: 'About which product',
    },
    {
      name: 'isPlaceholder',
      type: 'checkbox',
      label: 'Illustrative placeholder — not a real customer',
      defaultValue: true,
      admin: {
        description:
          'Renders with a visible "illustrative" label. Presenting invented quotes as genuine customer feedback is a misleading commercial practice — untick only for real, consented quotes you hold a record of.',
      },
    },
    {
      name: 'consentOnFile',
      type: 'checkbox',
      label: 'Written consent to publish is on file',
      defaultValue: false,
    },
  ],
}

/**
 * Product reviews — the only source that may feed AggregateRating.
 *
 * Public visitors can create (submit) but never read unapproved rows, and can
 * never update. Approval is a merchandising task.
 */
export const Reviews: CollectionConfig = {
  slug: 'reviews',
  labels: { singular: 'Review', plural: 'Product reviews' },
  admin: {
    useAsTitle: 'title',
    group: 'Commerce',
    defaultColumns: ['title', 'product', 'rating', 'status', 'createdAt'],
    description: 'Genuine customer reviews. Only approved reviews appear on the site.',
  },
  access: {
    read: ({ req: { user } }) => (user ? true : { status: { equals: 'approved' } }),
    create: anyone, // Submissions come from the storefront form.
    update: canManageCommerce,
    delete: rolesAccess('storeAdmin'),
  },
  hooks: { afterChange: [logActivity('reviews')] },
  fields: [
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      required: true,
    },
    { name: 'title', type: 'text', required: true, label: 'Review headline' },
    { name: 'body', type: 'textarea', required: true },
    {
      name: 'rating',
      type: 'number',
      required: true,
      min: 1,
      max: 5,
      admin: { step: 1 },
    },
    { name: 'authorName', type: 'text', required: true, label: 'Reviewer name' },
    {
      name: 'authorEmail',
      type: 'email',
      required: true,
      access: {
        // Never expose reviewer email addresses through the public API.
        read: ({ req: { user } }) => Boolean(user),
      },
    },
    {
      name: 'verifiedPurchase',
      type: 'checkbox',
      label: 'Verified purchase',
      defaultValue: false,
      access: { update: rolesFieldAccess('storeAdmin', 'merchandiser') },
      admin: {
        description:
          'Only tick when the reviewer’s order has been confirmed. Once checkout is live this is set automatically.',
      },
    },
    {
      type: 'row',
      fields: [
        { name: 'sizePurchased', type: 'text', admin: { width: '33%' } },
        { name: 'colourPurchased', type: 'text', admin: { width: '33%' } },
        {
          name: 'fitFeedback',
          type: 'select',
          label: 'Fit',
          options: [
            { label: 'Runs small', value: 'small' },
            { label: 'True to size', value: 'true' },
            { label: 'Runs large', value: 'large' },
          ],
          admin: { width: '34%' },
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      required: true,
      options: [
        { label: 'Pending review', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
      ],
      access: { update: canManageCommerceField },
      admin: { position: 'sidebar' },
    },
    {
      name: 'response',
      type: 'textarea',
      label: 'Our response',
      access: { update: canManageCommerceField },
      admin: { description: 'Published beneath the review. Answer criticism openly.' },
    },
  ],
}

/** FAQs — reusable across the FAQ page, product pages, and support pages. */
export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  admin: {
    useAsTitle: 'question',
    group: 'Content',
    defaultColumns: ['question', 'category', 'displayOrder'],
  },
  access: {
    read: publishedOrAuthenticated,
    create: canManageContent,
    update: canManageContent,
    delete: rolesAccess('contentAdmin'),
  },
  versions: { drafts: true },
  fields: [
    { name: 'question', type: 'text', required: true },
    {
      name: 'answer',
      type: 'richText',
      required: true,
      admin: {
        description:
          'Answer the question fully in the first sentence. FAQ structured data only works when the answer is genuinely complete here.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          type: 'select',
          required: true,
          options: [
            { label: 'Ordering', value: 'ordering' },
            { label: 'Shipping & delivery', value: 'shipping' },
            { label: 'Returns & exchanges', value: 'returns' },
            { label: 'Sizing & fit', value: 'sizing' },
            { label: 'Product care', value: 'care' },
            { label: 'Materials & sourcing', value: 'materials' },
            { label: 'Accounts & privacy', value: 'account' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'displayOrder',
          type: 'number',
          defaultValue: 100,
          label: 'Sort order',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'relatedProducts',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      label: 'Show on these products',
    },
  ],
}

/** Size guides — authored once, referenced from products and page blocks. */
export const SizeGuides: CollectionConfig = {
  slug: 'size-guides',
  labels: { singular: 'Size guide', plural: 'Size guides' },
  admin: { useAsTitle: 'title', group: 'Commerce', defaultColumns: ['title', 'appliesTo'] },
  access: {
    read: anyone,
    create: canManageCommerce,
    update: canManageCommerce,
    delete: rolesAccess('storeAdmin'),
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title'),
    {
      name: 'appliesTo',
      type: 'text',
      label: 'Applies to',
      admin: { description: 'e.g. "Women’s bottoms" — shown as the table caption.' },
    },
    {
      name: 'measurements',
      type: 'array',
      label: 'Measurement columns',
      minRows: 1,
      fields: [
        { name: 'label', type: 'text', required: true, admin: { description: 'e.g. "Waist"' } },
        {
          name: 'howToMeasure',
          type: 'text',
          label: 'How to measure',
          admin: { description: 'Shown as a tooltip. Genuinely reduces returns.' },
        },
      ],
    },
    {
      name: 'rows',
      type: 'array',
      label: 'Sizes',
      minRows: 1,
      fields: [
        { name: 'size', type: 'text', required: true, label: 'Size' },
        {
          name: 'values',
          type: 'array',
          label: 'Measurements (cm)',
          fields: [{ name: 'value', type: 'text', required: true }],
          admin: {
            description: 'One per column above, in the same order. Enter centimetres — inches are converted automatically.',
          },
        },
      ],
      admin: { initCollapsed: true },
    },
    { name: 'note', type: 'textarea', label: 'Note', admin: { description: 'e.g. "All measurements are of the body, not the garment."' } },
  ],
}

/**
 * Redirects. Resolved in middleware so a moved page keeps its link equity.
 * Editors can add these by hand; the Pages collection also writes them
 * automatically when a published slug changes.
 */
export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: { singular: 'Redirect', plural: 'Redirects' },
  admin: {
    useAsTitle: 'from',
    group: 'Administration',
    defaultColumns: ['from', 'to', 'type', 'updatedAt'],
    description: 'Send an old address to a new one. Prevents broken links after a rename.',
  },
  access: {
    read: anyone,
    create: rolesAccess('contentAdmin', 'marketingManager', 'storeAdmin'),
    update: rolesAccess('contentAdmin', 'marketingManager', 'storeAdmin'),
    delete: rolesAccess('contentAdmin', 'storeAdmin'),
  },
  fields: [
    {
      name: 'from',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Old path',
      admin: { description: 'Start with a slash, e.g. /old-leggings. Do not include the domain.' },
      validate: (v: unknown) =>
        typeof v === 'string' && v.startsWith('/') ? true : 'Must start with /',
    },
    {
      name: 'to',
      type: 'text',
      required: true,
      label: 'New destination',
      admin: { description: 'A path like /collections/leggings, or a full URL for another site.' },
    },
    {
      name: 'type',
      type: 'select',
      defaultValue: '301',
      options: [
        { label: '301 — moved permanently (passes SEO value)', value: '301' },
        { label: '302 — temporary', value: '302' },
      ],
    },
    { name: 'note', type: 'text', label: 'Why' },
  ],
}

/** Append-only audit trail. Nobody can edit history, including super admins. */
export const ActivityLog: CollectionConfig = {
  slug: 'activity-log',
  labels: { singular: 'Activity entry', plural: 'Activity log' },
  admin: {
    useAsTitle: 'documentTitle',
    group: 'Administration',
    defaultColumns: ['createdAt', 'userName', 'action', 'collectionLabel', 'documentTitle'],
    description: 'Who changed what, and when. Read-only.',
  },
  access: {
    read: rolesAccess('storeAdmin', 'contentAdmin'),
    // Written only by the logActivity hook, which uses overrideAccess.
    create: () => false,
    update: () => false,
    delete: superAdminOnly,
  },
  timestamps: true,
  fields: [
    { name: 'action', type: 'select', options: ['create', 'update', 'delete', 'login'], required: true },
    { name: 'collectionLabel', type: 'text' },
    { name: 'collectionSlug', type: 'text' },
    { name: 'documentId', type: 'text' },
    { name: 'documentTitle', type: 'text' },
    { name: 'user', type: 'relationship', relationTo: 'users' },
    { name: 'userName', type: 'text' },
    { name: 'statusChange', type: 'text' },
    { name: 'changedFields', type: 'text' },
    { name: 'ip', type: 'text' },
  ],
}
