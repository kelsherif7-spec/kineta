import type { CollectionConfig } from 'payload'
import { anyone, canManageMedia, rolesAccess } from '@/access'

/**
 * Media library.
 *
 * Sizes are generated once on upload by sharp and served as WebP. The named
 * breakpoints line up with the layouts the design system actually uses, so
 * `<Image sizes>` can name a real candidate rather than forcing the browser to
 * download the 2400px original on a phone.
 *
 * AVIF is not generated at upload time on purpose — it is slow to encode and
 * Next.js negotiates it per-request from the WebP source anyway via
 * `images.formats`.
 */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Media file', plural: 'Media library' },
  admin: {
    group: 'Content',
    description: 'Images, video, and documents used across the site.',
    defaultColumns: ['filename', 'alt', 'mimeType', 'filesize', 'updatedAt'],
  },
  access: {
    read: anyone,
    create: canManageMedia,
    update: canManageMedia,
    delete: rolesAccess('contentAdmin', 'storeAdmin'),
  },
  upload: {
    staticDir: 'public/media',
    // Block anything the browser could be tricked into executing. An SVG can
    // carry <script>, so it is excluded — use PNG for logos with transparency,
    // or have a developer add sanitised SVG support.
    mimeTypes: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
      'video/mp4',
      'video/webm',
      'application/pdf',
    ],
    focalPoint: true,
    crop: true,
    formatOptions: {
      format: 'webp',
      options: { quality: 82 },
    },
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 500, position: 'centre' },
      { name: 'card', width: 640, height: 800, position: 'centre' },
      { name: 'portrait', width: 1000, height: 1250, position: 'centre' },
      { name: 'square', width: 1000, height: 1000, position: 'centre' },
      { name: 'wide', width: 1600, height: 900, position: 'centre' },
      { name: 'hero', width: 2400, height: 1350, position: 'centre' },
      // 1200×630 is the Open Graph standard. Generating it here means editors
      // never have to hand-crop a sharing image.
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
    adminThumbnail: 'thumbnail',
    withMetadata: false, // Strips EXIF — including GPS coordinates from phone photos.
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Alt text',
      required: true,
      admin: {
        description:
          'Describe what the image shows and why it matters, in a sentence. "Runner in the Meridian Jacket on a wet city street at dusk" — not "jacket" and not "image of...". Type a single space for purely decorative images.',
      },
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Caption',
      admin: { description: 'Optional. Displayed under the image in galleries and journal posts.' },
    },
    {
      name: 'title',
      type: 'text',
      label: 'Internal title',
      admin: { description: 'Helps you find this file again. Not shown on the site.' },
    },
    {
      name: 'credit',
      type: 'text',
      label: 'Photographer / credit',
      admin: {
        description:
          'Record the source and licence for every file. Publishing an image you are not licensed for is a copyright infringement.',
      },
    },
    {
      name: 'licence',
      type: 'select',
      label: 'Licence',
      options: [
        { label: 'Owned outright — commissioned or in-house', value: 'owned' },
        { label: 'Licensed stock', value: 'stock' },
        { label: 'Used with permission', value: 'permission' },
        { label: 'Placeholder — must be replaced before launch', value: 'placeholder' },
      ],
      defaultValue: 'placeholder',
      admin: {
        position: 'sidebar',
        description: 'Files still marked "Placeholder" are listed in the pre-launch checklist.',
      },
    },
    {
      name: 'tags',
      type: 'text',
      hasMany: true,
      label: 'Tags',
      admin: {
        position: 'sidebar',
        description: 'e.g. running, studio, autumn-campaign. Makes the library searchable.',
      },
    },
  ],
}
