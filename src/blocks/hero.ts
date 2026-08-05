import type { Block } from 'payload'
import { blockAppearance } from '@/fields/blockAppearance'
import { linkGroupField } from '@/fields/link'

/**
 * Hero blocks.
 *
 * The hero image is the Largest Contentful Paint element on almost every page,
 * so these blocks expose a `priority` toggle that maps to `<Image priority>` +
 * a preload hint. Only the first hero on a page should have it on.
 */

export const HeroBanner: Block = {
  slug: 'hero',
  labels: { singular: 'Hero banner', plural: 'Hero banners' },
  imageAltText: 'Full-bleed image with headline and buttons over it.',
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      label: 'Eyebrow',
      admin: { description: 'Small label above the headline, e.g. "New in — Autumn".' },
    },
    {
      name: 'heading',
      type: 'text',
      label: 'Headline',
      required: true,
    },
    {
      name: 'isPageTitle',
      type: 'checkbox',
      label: 'This headline is the page title (H1)',
      defaultValue: true,
      admin: {
        description:
          'Leave on for the first hero on a page. Every page needs exactly one H1 — turn this off on any additional heroes.',
      },
    },
    {
      name: 'subheading',
      type: 'textarea',
      label: 'Supporting copy',
      maxLength: 240,
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Background image',
      required: true,
      admin: {
        description:
          'Landscape, at least 2400px wide. The focal point set on the image is respected when cropping for mobile.',
      },
    },
    {
      name: 'mobileImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Mobile image (optional)',
      admin: {
        description:
          'Optional portrait crop for phones. Without it, the main image is cropped to its focal point.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'height',
          type: 'select',
          label: 'Height',
          defaultValue: 'large',
          options: [
            { label: 'Medium — 60vh', value: 'medium' },
            { label: 'Large — 80vh', value: 'large' },
            { label: 'Full screen', value: 'full' },
          ],
          admin: { width: '33%' },
        },
        {
          name: 'contentPosition',
          type: 'select',
          label: 'Content position',
          defaultValue: 'bottom-left',
          options: [
            { label: 'Bottom left', value: 'bottom-left' },
            { label: 'Bottom centre', value: 'bottom-center' },
            { label: 'Centre', value: 'center' },
            { label: 'Top left', value: 'top-left' },
          ],
          admin: { width: '33%' },
        },
        {
          name: 'overlay',
          type: 'select',
          label: 'Image darkening',
          defaultValue: 'gradient',
          options: [
            { label: 'Gradient from bottom (default)', value: 'gradient' },
            { label: 'Even wash', value: 'even' },
            { label: 'None', value: 'none' },
          ],
          admin: {
            width: '34%',
            description: 'Keeps white text legible. Only choose None over an already-dark image.',
          },
        },
      ],
    },
    {
      name: 'priority',
      type: 'checkbox',
      label: 'Load this image with high priority',
      defaultValue: true,
      admin: {
        description:
          'Turn on only for the first section visible on page load. Turning it on lower down slows the page.',
      },
    },
    linkGroupField({ max: 2 }),
    blockAppearance(),
  ],
}

export const SplitHero: Block = {
  slug: 'split',
  labels: { singular: 'Split hero', plural: 'Split heroes' },
  imageAltText: 'Half image, half text, side by side.',
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      label: 'Eyebrow',
    },
    {
      name: 'heading',
      type: 'text',
      label: 'Headline',
      required: true,
    },
    {
      name: 'isPageTitle',
      type: 'checkbox',
      label: 'This headline is the page title (H1)',
      defaultValue: false,
    },
    {
      name: 'body',
      type: 'richText',
      label: 'Body copy',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Image',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'imageSide',
          type: 'select',
          label: 'Image on',
          defaultValue: 'right',
          options: [
            { label: 'Right', value: 'right' },
            { label: 'Left', value: 'left' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'imageRatio',
          type: 'select',
          label: 'Image shape',
          defaultValue: 'portrait',
          options: [
            { label: 'Portrait 4:5', value: 'portrait' },
            { label: 'Square 1:1', value: 'square' },
            { label: 'Landscape 3:2', value: 'landscape' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    linkGroupField({ max: 2 }),
    blockAppearance(),
  ],
}

export const VideoHero: Block = {
  slug: 'video',
  labels: { singular: 'Video hero', plural: 'Video heroes' },
  imageAltText: 'Looping background video with headline over it.',
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Headline',
      required: true,
    },
    {
      name: 'isPageTitle',
      type: 'checkbox',
      label: 'This headline is the page title (H1)',
      defaultValue: true,
    },
    {
      name: 'subheading',
      type: 'textarea',
      label: 'Supporting copy',
    },
    {
      name: 'video',
      type: 'upload',
      relationTo: 'media',
      label: 'Video file',
      admin: {
        description:
          'MP4 (H.264) or WebM. Keep it under 8MB and under 12 seconds — it is downloaded before anything else can finish loading.',
      },
    },
    {
      name: 'externalVideoUrl',
      type: 'text',
      label: 'Or a hosted video URL',
      admin: {
        description: 'Use instead of an upload when the file is served from a CDN or Mux.',
      },
    },
    {
      name: 'poster',
      type: 'upload',
      relationTo: 'media',
      label: 'Poster image',
      required: true,
      admin: {
        description:
          'Shown while the video loads, on slow connections, and to visitors who have asked for reduced motion. Required.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'height',
          type: 'select',
          label: 'Height',
          defaultValue: 'large',
          options: [
            { label: 'Medium — 60vh', value: 'medium' },
            { label: 'Large — 80vh', value: 'large' },
            { label: 'Full screen', value: 'full' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'overlay',
          type: 'select',
          label: 'Video darkening',
          defaultValue: 'gradient',
          options: [
            { label: 'Gradient from bottom', value: 'gradient' },
            { label: 'Even wash', value: 'even' },
            { label: 'None', value: 'none' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    linkGroupField({ max: 2 }),
    blockAppearance(),
  ],
}

export const PromoBanner: Block = {
  slug: 'promo',
  labels: { singular: 'Promotional banner', plural: 'Promotional banners' },
  imageAltText: 'A wide strip promoting an offer or launch.',
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Headline',
      required: true,
    },
    {
      name: 'body',
      type: 'textarea',
      label: 'Supporting copy',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Image',
    },
    {
      name: 'layout',
      type: 'select',
      label: 'Layout',
      defaultValue: 'inline',
      options: [
        { label: 'Text beside image', value: 'inline' },
        { label: 'Text over image', value: 'overlay' },
        { label: 'Text only', value: 'text' },
      ],
    },
    {
      name: 'disclaimer',
      type: 'text',
      label: 'Small print',
      admin: {
        description:
          'Terms of the offer — exclusions, end date, minimum spend. Required by consumer law in most markets if the offer is conditional. [PLACEHOLDER: have promotional terms reviewed by legal counsel.]',
      },
    },
    linkGroupField({ max: 2 }),
    blockAppearance(),
  ],
}
