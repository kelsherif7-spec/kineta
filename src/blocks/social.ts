import type { Block } from 'payload'
import { blockAppearance, sectionHeaderFields } from '@/fields/blockAppearance'
import { linkField, linkGroupField } from '@/fields/link'

/**
 * Social-proof blocks.
 *
 * Note the hard separation between `testimonials` (marketing quotes, which may
 * be illustrative) and `reviews` (verified purchase feedback). Only the latter
 * is ever eligible to feed AggregateRating structured data — see
 * `src/lib/schema.ts`. Mixing them would put fabricated ratings into Google's
 * index, which is both a policy violation and, in most markets, unlawful.
 */

export const Testimonials: Block = {
  slug: 'quotes',
  labels: { singular: 'Testimonials', plural: 'Testimonial sections' },
  imageAltText: 'Quotes from customers or community members.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'source',
      type: 'radio',
      label: 'Choose quotes by',
      defaultValue: 'manual',
      options: [
        { label: 'Picking them myself', value: 'manual' },
        { label: 'Showing the most recent', value: 'auto' },
      ],
      admin: { layout: 'horizontal' },
    },
    {
      name: 'testimonials',
      type: 'relationship',
      relationTo: 'testimonials',
      hasMany: true,
      admin: { condition: (_, s) => s?.source !== 'auto' },
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 3,
      min: 1,
      max: 12,
      label: 'How many',
      admin: { condition: (_, s) => s?.source === 'auto' },
    },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'grid',
      options: [
        { label: 'Grid of cards', value: 'grid' },
        { label: 'Single large quote', value: 'feature' },
        { label: 'Scrolling row', value: 'carousel' },
      ],
    },
    blockAppearance(),
  ],
}

export const ReviewsBlock: Block = {
  slug: 'reviews',
  labels: { singular: 'Product reviews', plural: 'Product review sections' },
  imageAltText: 'Verified customer reviews with star ratings.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'emptyState',
      type: 'textarea',
      label: 'Text shown when there are no reviews yet',
      defaultValue: 'No reviews yet. Be the first to share how this piece performs.',
      admin: {
        description:
          'Shown until real reviews exist. The section never invents placeholder ratings.',
      },
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 6,
      min: 1,
      max: 50,
      label: 'Reviews per page',
    },
    blockAppearance(),
  ],
}

export const LifestyleGallery: Block = {
  slug: 'gallery',
  labels: { singular: 'Lifestyle gallery', plural: 'Lifestyle galleries' },
  imageAltText: 'A grid of lifestyle photography.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'images',
      type: 'array',
      label: 'Images',
      minRows: 2,
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', type: 'text' },
        linkField({ appearance: false, overrides: { required: false } }),
      ],
      admin: { initCollapsed: true },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'layout',
          type: 'select',
          defaultValue: 'masonry',
          label: 'Layout',
          options: [
            { label: 'Masonry', value: 'masonry' },
            { label: 'Even grid', value: 'grid' },
            { label: 'Scrolling row', value: 'scroll' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'columns',
          type: 'select',
          defaultValue: '3',
          label: 'Columns on desktop',
          options: [
            { label: '2', value: '2' },
            { label: '3', value: '3' },
            { label: '4', value: '4' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    blockAppearance(),
  ],
}

export const UgcGallery: Block = {
  slug: 'ugc',
  labels: { singular: 'Community gallery (UGC)', plural: 'Community galleries' },
  imageAltText: 'Photos shared by the community.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'hashtag',
      type: 'text',
      label: 'Campaign hashtag',
      admin: { description: 'e.g. #MoveWithKineta' },
    },
    {
      name: 'items',
      type: 'array',
      label: 'Posts',
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'handle', type: 'text', label: 'Credit / handle', required: true },
        { name: 'permissionOnFile', type: 'checkbox', label: 'Written permission to use this image is on file', defaultValue: false, admin: { description: 'Reposting a customer photo without permission is a copyright infringement. This box is a reminder, not a legal record.' } },
        { name: 'postUrl', type: 'text', label: 'Link to original post' },
        {
          name: 'products',
          type: 'relationship',
          relationTo: 'products',
          hasMany: true,
          label: 'Products shown',
        },
      ],
      admin: { initCollapsed: true },
    },
    {
      name: 'sourceNote',
      type: 'text',
      label: 'Attribution note',
      defaultValue: '[PLACEHOLDER] Community images shown with permission.',
    },
    linkGroupField({ max: 1, name: 'cta' }),
    blockAppearance(),
  ],
}

export const PeopleSection: Block = {
  slug: 'people',
  labels: { singular: 'People — ambassadors, coaches, athletes', plural: 'People sections' },
  imageAltText: 'Profile cards for ambassadors, instructors, or athletes.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'kind',
      type: 'select',
      label: 'Who is this?',
      defaultValue: 'ambassador',
      options: [
        { label: 'Brand ambassadors', value: 'ambassador' },
        { label: 'Fitness instructors', value: 'instructor' },
        { label: 'Featured athletes', value: 'athlete' },
        { label: 'The team', value: 'team' },
      ],
      admin: {
        description: 'Controls the heading defaults and the structured data emitted.',
      },
    },
    {
      name: 'people',
      type: 'array',
      label: 'People',
      minRows: 1,
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'role', type: 'text', label: 'Role or discipline', required: true },
        { name: 'location', type: 'text' },
        { name: 'bio', type: 'textarea' },
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'quote', type: 'textarea', label: 'Pull quote' },
        {
          name: 'socialUrl',
          type: 'text',
          label: 'Social profile URL',
        },
        {
          name: 'favouriteProducts',
          type: 'relationship',
          relationTo: 'products',
          hasMany: true,
          label: 'Their picks',
        },
        {
          name: 'isFictional',
          type: 'checkbox',
          label: 'Placeholder profile — not a real person',
          defaultValue: true,
          admin: {
            description:
              'Shows a visible "illustrative profile" label on the site. Uncheck only for real, consented individuals with a signed likeness release.',
          },
        },
      ],
      admin: { initCollapsed: true },
    },
    {
      name: 'columns',
      type: 'select',
      defaultValue: '3',
      label: 'Columns on desktop',
      options: [
        { label: '2', value: '2' },
        { label: '3', value: '3' },
        { label: '4', value: '4' },
      ],
    },
    blockAppearance(),
  ],
}

export const PressLogos: Block = {
  slug: 'logos',
  labels: { singular: 'Press / partner logos', plural: 'Logo sections' },
  imageAltText: 'A row of publication or partner logos.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'logos',
      type: 'array',
      label: 'Logos',
      minRows: 1,
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'name', type: 'text', required: true, label: 'Publication or partner name' },
        { name: 'quote', type: 'text', label: 'Pull quote (optional)' },
        { name: 'url', type: 'text', label: 'Link to the article' },
      ],
      admin: {
        initCollapsed: true,
        description:
          'Only add a logo you have written permission to display, and only quote coverage that actually ran.',
      },
    },
    {
      name: 'grayscale',
      type: 'checkbox',
      label: 'Show logos in grayscale',
      defaultValue: true,
    },
    blockAppearance(),
  ],
}

export const SocialFeed: Block = {
  slug: 'social',
  labels: { singular: 'Social feed', plural: 'Social feeds' },
  imageAltText: 'An embedded social media feed.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'platform',
      type: 'select',
      defaultValue: 'instagram',
      options: [
        { label: 'Instagram', value: 'instagram' },
        { label: 'TikTok', value: 'tiktok' },
        { label: 'Pinterest', value: 'pinterest' },
      ],
    },
    {
      name: 'profileUrl',
      type: 'text',
      label: 'Profile URL',
      required: true,
    },
    {
      name: 'embedNotice',
      type: 'ui',
      admin: {
        components: { Field: '@/components/admin/Notices#SocialFeedNotice' },
      },
    },
    {
      name: 'fallbackImages',
      type: 'array',
      label: 'Fallback images',
      fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }],
      admin: {
        description:
          'Shown when the feed cannot load or the visitor has declined marketing cookies. Always fill this in.',
      },
    },
    blockAppearance(),
  ],
}
