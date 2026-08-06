import type { CollectionConfig } from 'payload'
import { canManageContent, publishedAndLiveOrAuthenticated, rolesAccess } from '@/access'
import { slugField } from '@/fields/slug'
import { seoFields } from '@/fields/seo'
import { postContentField } from '@/fields/layout'
import { logActivity, logDeletion } from '@/hooks/logActivity'
import { revalidateAfterChange, revalidateAfterDelete, postPaths } from '@/hooks/revalidate'

/** The Journal — editorial content that supports search and the community. */
export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Journal post', plural: 'Journal' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'author', 'publishedAt', '_status'],
    group: 'Content',
    livePreview: {
      url: ({ data }) => `${process.env.NEXT_PUBLIC_SERVER_URL}/journal/${data?.slug}?preview=1`,
    },
  },
  access: {
    read: publishedAndLiveOrAuthenticated,
    create: canManageContent,
    update: canManageContent,
    delete: rolesAccess('contentAdmin'),
  },
  versions: { drafts: { autosave: { interval: 800 }, schedulePublish: true }, maxPerDoc: 20 },
  hooks: {
    afterChange: [logActivity('journal'), revalidateAfterChange(postPaths)],
    afterDelete: [logDeletion('journal'), revalidateAfterDelete(postPaths)],
  },
  fields: [
    slugField('title'),
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Publish date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description: 'Set a future date and publish to schedule the post.',
      },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      label: 'Author',
      admin: { position: 'sidebar' },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      label: 'Category',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'tags',
      type: 'text',
      hasMany: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Feature this post',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Pins it to the top of the Journal index.' },
    },
    {
      name: 'readingMinutes',
      type: 'number',
      label: 'Reading time (minutes)',
      admin: { position: 'sidebar', description: 'Leave blank to calculate automatically.' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            { name: 'title', type: 'text', required: true },
            {
              name: 'excerpt',
              type: 'textarea',
              label: 'Excerpt',
              maxLength: 280,
              required: true,
              admin: { description: 'Shown on cards and in search results. Two sentences.' },
            },
            {
              name: 'featuredImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Featured image',
              required: true,
            },
            postContentField(),
          ],
        },
        {
          label: 'Related',
          fields: [
            {
              name: 'relatedProducts',
              type: 'relationship',
              relationTo: 'products',
              hasMany: true,
              label: 'Products mentioned',
              admin: { description: 'Shown as a shoppable strip at the end of the post.' },
            },
            {
              name: 'relatedPosts',
              type: 'relationship',
              relationTo: 'posts',
              hasMany: true,
              label: 'Related reading',
              filterOptions: ({ id }) => ({ id: { not_equals: id } }),
            },
            {
              name: 'ctaOverride',
              type: 'text',
              label: 'Call to action',
              admin: {
                description:
                  'Overrides the default end-of-post prompt. e.g. "Shop the Running collection".',
              },
            },
          ],
        },
        { label: 'SEO', fields: [seoFields({ defaultType: 'article' })] },
      ],
    },
  ],
}
