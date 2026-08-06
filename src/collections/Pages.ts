import type { CollectionConfig } from 'payload'
import {
  canManageContent,
  publishedOrAuthenticated,
  rolesAccess,
  rolesFieldAccess,
} from '@/access'
import { slugField } from '@/fields/slug'
import { seoFields } from '@/fields/seo'
import { layoutField } from '@/fields/layout'
import { logActivity, logDeletion } from '@/hooks/logActivity'
import { revalidateAfterChange, revalidateAfterDelete, pagePaths } from '@/hooks/revalidate'

/**
 * Pages — every non-product, non-post URL on the site.
 *
 * The home page is the row with slug `home`, served at `/`. Policy pages,
 * campaign landing pages, and the About/Sustainability stories are all just
 * pages with different section stacks; there is no separate "landing page"
 * type to keep in sync.
 */
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'pageType', '_status', 'updatedAt'],
    group: 'Content',
    description: 'Every page on the site, built from stackable sections.',
    livePreview: {
      url: ({ data }) =>
        `${process.env.NEXT_PUBLIC_SERVER_URL}/${data?.slug === 'home' ? '' : data?.slug}?preview=1`,
    },
    preview: (doc) =>
      `${process.env.NEXT_PUBLIC_SERVER_URL}/${doc?.slug === 'home' ? '' : doc?.slug}?preview=1`,
  },
  access: {
    read: publishedOrAuthenticated,
    create: canManageContent,
    update: canManageContent,
    delete: rolesAccess('contentAdmin'),
    // Editors draft; reviewers and content admins publish.
    readVersions: canManageContent,
  },
  versions: {
    drafts: { autosave: { interval: 800 }, schedulePublish: true },
    maxPerDoc: 30,
  },
  hooks: {
    afterChange: [
      logActivity('pages'),
      // Renaming a live page silently breaks every inbound link and every
      // bookmark. Creating the 301 automatically is the only reliable fix,
      // because nobody remembers to do it by hand.
      async ({ doc, previousDoc, operation, req }) => {
        if (operation !== 'update') return doc
        if (!previousDoc?.slug || previousDoc.slug === doc.slug) return doc
        if (previousDoc._status !== 'published') return doc

        try {
          await req.payload.create({
            collection: 'redirects',
            data: {
              from: `/${previousDoc.slug}`,
              to: `/${doc.slug}`,
              type: '301',
              note: `Created automatically when "${doc.title}" was renamed.`,
            },
            overrideAccess: true,
          })
        } catch (error) {
          req.payload.logger.warn(
            { err: error },
            `Could not auto-create redirect ${previousDoc.slug} → ${doc.slug}`,
          )
        }
        return doc
      },
      // Last, so the purge reflects any redirect the hook above just created.
      revalidateAfterChange(pagePaths),
    ],
    afterDelete: [logDeletion('pages'), revalidateAfterDelete(pagePaths)],
  },
  fields: [
    slugField('title'),
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Publish date',
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'pageType',
      type: 'select',
      label: 'Page type',
      defaultValue: 'standard',
      options: [
        { label: 'Standard page', value: 'standard' },
        { label: 'Home page', value: 'home' },
        { label: 'Campaign landing page', value: 'campaign' },
        { label: 'Policy / legal page', value: 'policy' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Campaign pages can carry their own tracking scripts. Policy pages get a simplified, readable layout.',
      },
    },
    {
      name: 'showBreadcrumbs',
      type: 'checkbox',
      label: 'Show breadcrumbs',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            { name: 'title', type: 'text', required: true, label: 'Page title' },
            layoutField(),
          ],
        },
        {
          label: 'Legal notice',
          admin: { condition: (data) => data?.pageType === 'policy' },
          fields: [
            {
              name: 'placeholderLegal',
              type: 'checkbox',
              label: 'This is placeholder text awaiting legal review',
              defaultValue: true,
              admin: {
                description:
                  'Displays a prominent banner on the page. Untick only once a qualified lawyer has approved the wording for every market you sell into.',
              },
            },
            {
              name: 'lastReviewed',
              type: 'date',
              label: 'Last reviewed by legal',
              admin: { date: { pickerAppearance: 'dayOnly' } },
            },
            {
              name: 'effectiveDate',
              type: 'date',
              label: 'Effective from',
              admin: { date: { pickerAppearance: 'dayOnly' } },
            },
          ],
        },
        {
          label: 'Tracking',
          fields: [
            {
              name: 'pageScripts',
              type: 'relationship',
              relationTo: 'tracking-scripts',
              hasMany: true,
              label: 'Extra scripts for this page',
              access: { update: rolesFieldAccess('marketingManager') },
              admin: {
                description:
                  'Scripts set to "Selected pages only" in the Tracking area. Site-wide scripts load here regardless.',
              },
            },
          ],
        },
        {
          label: 'SEO',
          fields: [seoFields()],
        },
      ],
    },
  ],
}
