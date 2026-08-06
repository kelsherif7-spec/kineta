import type { CollectionConfig } from 'payload'
import { canManageCommerce, publishedOrAuthenticated, rolesAccess } from '@/access'
import { slugField } from '@/fields/slug'
import { seoFields } from '@/fields/seo'
import { layoutField } from '@/fields/layout'
import { logActivity, logDeletion } from '@/hooks/logActivity'
import {
  revalidateAfterChange,
  revalidateAfterDelete,
  collectionPaths,
} from '@/hooks/revalidate'

/**
 * Product collections — the shoppable category pages.
 *
 * The slug is deliberately short. Payload composes table and enum names from
 * the collection slug plus the full field path, and SQLite and Postgres both cap
 * identifiers at 63 characters. A longer slug pushes nested block fields such as
 * `layout.blocks.products.appearance.paddingBottom` past that limit.
 *
 * Membership works two ways: products can be assigned to a collection from the
 * product itself, and a collection can additionally pull in anything matching a
 * rule. Both feed the same listing, deduplicated.
 */
export const ProductCollections: CollectionConfig = {
  slug: 'collections',
  labels: { singular: 'Collection', plural: 'Collections' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'membership', 'showInNav', '_status'],
    group: 'Commerce',
    description: 'Shoppable category pages — Running, New Arrivals, Sale, and so on.',
    livePreview: {
      url: ({ data }) => `${process.env.NEXT_PUBLIC_SERVER_URL}/collections/${data?.slug}?preview=1`,
    },
  },
  access: {
    read: publishedOrAuthenticated,
    create: canManageCommerce,
    update: canManageCommerce,
    delete: rolesAccess('storeAdmin'),
  },
  versions: { drafts: { autosave: { interval: 800 } }, maxPerDoc: 20 },
  hooks: {
    afterChange: [logActivity('collections'), revalidateAfterChange(collectionPaths)],
    afterDelete: [logDeletion('collections'), revalidateAfterDelete(collectionPaths)],
  },
  fields: [
    slugField('title'),
    {
      name: 'showInNav',
      type: 'checkbox',
      label: 'Offer in navigation menus',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Does not add it automatically — it makes it available to pick in Navigation.',
      },
    },
    {
      name: 'displayOrder',
      type: 'number',
      label: 'Sort order',
      defaultValue: 100,
      admin: { position: 'sidebar', description: 'Lower numbers appear first in listings.' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Details',
          fields: [
            { name: 'title', type: 'text', required: true, label: 'Collection name' },
            {
              name: 'shortDescription',
              type: 'textarea',
              label: 'Short description',
              maxLength: 220,
              admin: { description: 'Shown on collection tiles and in search results.' },
            },
            {
              name: 'description',
              type: 'richText',
              label: 'Introduction',
              admin: {
                description:
                  'Appears above the product grid. This is the main SEO copy for the page — write for the shopper first.',
              },
            },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              label: 'Collection image',
              admin: { description: 'Used on tiles, in navigation, and as the social sharing image.' },
            },
            {
              name: 'heroImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Page banner image',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'collectionType',
                  type: 'select',
                  label: 'Type',
                  defaultValue: 'category',
                  options: [
                    { label: 'Category — e.g. Leggings', value: 'category' },
                    { label: 'Activity — e.g. Running', value: 'activity' },
                    { label: 'Department — Women / Men / Unisex', value: 'department' },
                    { label: 'Curated — e.g. Best Sellers', value: 'curated' },
                    { label: 'Seasonal / campaign', value: 'seasonal' },
                    { label: 'Sale', value: 'sale' },
                  ],
                  admin: { width: '50%' },
                },
                {
                  name: 'membership',
                  type: 'select',
                  label: 'How products get in',
                  defaultValue: 'manual',
                  options: [
                    { label: 'Assigned on the product', value: 'manual' },
                    { label: 'By a rule', value: 'rule' },
                    { label: 'Both', value: 'both' },
                  ],
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'rules',
              type: 'group',
              label: 'Rule',
              admin: { condition: (data) => data?.membership !== 'manual' },
              fields: [
                {
                  name: 'gender',
                  type: 'select',
                  hasMany: true,
                  label: 'Department is',
                  options: [
                    { label: 'Women', value: 'women' },
                    { label: 'Men', value: 'men' },
                    { label: 'Unisex', value: 'unisex' },
                  ],
                },
                {
                  name: 'activities',
                  type: 'select',
                  hasMany: true,
                  label: 'Built for',
                  options: [
                    { label: 'Running', value: 'running' },
                    { label: 'Training', value: 'training' },
                    { label: 'Yoga', value: 'yoga' },
                    { label: 'Studio', value: 'studio' },
                    { label: 'Recovery', value: 'recovery' },
                    { label: 'Outdoor', value: 'outdoor' },
                    { label: 'Everyday', value: 'everyday' },
                  ],
                },
                { name: 'tags', type: 'text', hasMany: true, label: 'Has any of these tags' },
                {
                  name: 'onSaleOnly',
                  type: 'checkbox',
                  label: 'Only products currently on sale',
                  defaultValue: false,
                },
                {
                  name: 'newerThanDays',
                  type: 'number',
                  label: 'Launched in the last … days',
                  admin: { description: 'Leave blank to ignore. 30 is a good value for New Arrivals.' },
                },
              ],
            },
            {
              name: 'featuredProducts',
              type: 'relationship',
              relationTo: 'products',
              hasMany: true,
              label: 'Pin to the top',
              admin: {
                description: 'These appear first in the grid, in this order, whatever the sort.',
              },
            },
            {
              name: 'defaultSort',
              type: 'select',
              label: 'Default sort',
              defaultValue: '-salesRank',
              options: [
                { label: 'Most popular', value: '-salesRank' },
                { label: 'Newest first', value: '-publishedAt' },
                { label: 'Price: low to high', value: 'price' },
                { label: 'Price: high to low', value: '-price' },
                { label: 'Name A–Z', value: 'title' },
              ],
            },
          ],
        },
        {
          label: 'Extra sections',
          fields: [
            layoutField({
              name: 'layout',
              label: 'Sections below the product grid',
            }),
          ],
        },
        { label: 'SEO', fields: [seoFields()] },
      ],
    },
  ],
}
