import type { CollectionConfig } from 'payload'
import {
  canManageCommerce,
  publishedAndLiveOrAuthenticated,
  rolesAccess,
  rolesFieldAccess,
} from '@/access'
import { slugField } from '@/fields/slug'
import { seoFields } from '@/fields/seo'
import { logActivity, logDeletion } from '@/hooks/logActivity'
import { revalidateAfterChange, revalidateAfterDelete, productPaths } from '@/hooks/revalidate'

/**
 * Products.
 *
 * Pricing is stored in **minor units** (pence/cents) as integers. Floating
 * point money is the classic e-commerce bug — 19.99 * 3 is 59.97000000000001 —
 * and it compounds once tax and discounts are applied. Formatting happens once,
 * at render, in `formatPrice()`.
 *
 * Inventory lives on the variant, never on the product: a size M in Slate can
 * sell out while the same style in Black is fully stocked, and the buy box has
 * to reflect that per-selection.
 */
export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Product', plural: 'Products' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'gender', 'price', 'inventoryStatus', '_status', 'updatedAt'],
    group: 'Commerce',
    description: 'Everything you sell. Each product holds its own variants and stock.',
    livePreview: {
      url: ({ data }) => `${process.env.NEXT_PUBLIC_SERVER_URL}/products/${data?.slug}?preview=1`,
    },
    preview: (doc) => `${process.env.NEXT_PUBLIC_SERVER_URL}/products/${doc?.slug}?preview=1`,
  },
  access: {
    read: publishedAndLiveOrAuthenticated,
    create: canManageCommerce,
    update: canManageCommerce,
    delete: rolesAccess('storeAdmin'),
  },
  versions: {
    drafts: {
      autosave: { interval: 800 },
      schedulePublish: true, // Powers "schedule product launches".
    },
    maxPerDoc: 25,
  },
  hooks: {
    afterChange: [logActivity('products'), revalidateAfterChange(productPaths)],
    afterDelete: [logDeletion('products'), revalidateAfterDelete(productPaths)],
    beforeChange: [
      ({ data }) => {
        // Derive the headline price from the cheapest sellable variant so the
        // card, the listing filter, and the schema can all agree without each
        // recomputing it.
        const variants = Array.isArray(data.variants) ? data.variants : []
        const prices = variants
          .filter((v: { status?: string }) => v?.status !== 'discontinued')
          .map((v: { price?: number | null }) => v?.price)
          .filter((p: unknown): p is number => typeof p === 'number' && p > 0)

        if (prices.length > 0) {
          data.price = Math.min(...prices)
        }

        // A product is in stock if ANY variant is. Per-variant availability is
        // still what gates the add-to-cart button.
        const anyInStock = variants.some(
          (v: { inventory?: number; status?: string; backorder?: boolean }) =>
            v?.status === 'active' && ((v?.inventory ?? 0) > 0 || v?.backorder === true),
        )
        if (variants.length > 0 && data.inventoryStatus !== 'preorder' && data.inventoryStatus !== 'comingSoon') {
          data.inventoryStatus = anyInStock ? 'inStock' : 'outOfStock'
        }
        return data
      },
    ],
  },
  fields: [
    // --- Sidebar -----------------------------------------------------------
    slugField('title'),
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Launch date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description:
          'Set this in the future and publish — the product stays hidden until the moment arrives.',
      },
    },
    {
      name: 'inventoryStatus',
      type: 'select',
      label: 'Availability',
      defaultValue: 'inStock',
      options: [
        { label: 'In stock', value: 'inStock' },
        { label: 'Out of stock', value: 'outOfStock' },
        { label: 'Pre-order', value: 'preorder' },
        { label: 'Coming soon', value: 'comingSoon' },
        { label: 'Archived', value: 'archived' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'In stock / out of stock is calculated from your variants on save. Pre-order and Coming soon are yours to set.',
      },
    },
    {
      name: 'badge',
      type: 'select',
      label: 'Card badge',
      options: [
        { label: 'None', value: 'none' },
        { label: 'New', value: 'new' },
        { label: 'Best seller', value: 'bestSeller' },
        { label: 'Back in stock', value: 'restock' },
        { label: 'Limited', value: 'limited' },
        { label: 'Sale', value: 'sale' },
      ],
      defaultValue: 'none',
      admin: { position: 'sidebar' },
    },
    {
      name: 'salesRank',
      type: 'number',
      label: 'Popularity score',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description:
          'Used by "Best sellers" sorting. Higher wins. Set by hand for now; wire it to real order data once checkout is live.',
      },
    },

    // --- Main tabs ---------------------------------------------------------
    {
      type: 'tabs',
      tabs: [
        // ----------------------------------------------------------------
        {
          label: 'Details',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              label: 'Product name',
              admin: { description: 'e.g. "Ascent Seamless Legging". Style name, then product type.' },
            },
            {
              name: 'shortDescription',
              type: 'textarea',
              label: 'Short description',
              maxLength: 200,
              required: true,
              admin: {
                description:
                  'One or two lines. Appears on product cards, in search results, and in social previews.',
              },
            },
            {
              name: 'description',
              type: 'richText',
              label: 'Full description',
              admin: {
                description:
                  'Lead with what it does for the wearer, then the detail. Write it yourself — never paste another brand’s copy.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'gender',
                  type: 'select',
                  label: 'Department',
                  required: true,
                  defaultValue: 'women',
                  options: [
                    { label: 'Women', value: 'women' },
                    { label: 'Men', value: 'men' },
                    { label: 'Unisex', value: 'unisex' },
                  ],
                  admin: { width: '33%' },
                },
                {
                  name: 'category',
                  type: 'select',
                  label: 'Category',
                  required: true,
                  options: [
                    { label: 'Leggings', value: 'leggings' },
                    { label: 'Sports bras', value: 'sports-bras' },
                    { label: 'Training tops', value: 'training-tops' },
                    { label: 'Tanks', value: 'tanks' },
                    { label: 'Shorts', value: 'shorts' },
                    { label: 'Joggers', value: 'joggers' },
                    { label: 'Hoodies', value: 'hoodies' },
                    { label: 'Jackets', value: 'jackets' },
                    { label: 'Sweatshirts', value: 'sweatshirts' },
                    { label: 'T-shirts', value: 't-shirts' },
                    { label: 'Compression', value: 'compression' },
                    { label: 'Matching sets', value: 'sets' },
                    { label: 'Hats', value: 'hats' },
                    { label: 'Socks', value: 'socks' },
                    { label: 'Bags', value: 'bags' },
                    { label: 'Accessories', value: 'accessories' },
                  ],
                  admin: { width: '33%' },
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
                  admin: { width: '34%', description: 'Powers the "Shop by activity" filters.' },
                },
              ],
            },
            {
              name: 'collections',
              type: 'relationship',
              relationTo: 'collections',
              hasMany: true,
              label: 'Collections',
              admin: {
                description: 'Which collection pages this appears on. A product can be in many.',
              },
            },
            {
              name: 'tags',
              type: 'text',
              hasMany: true,
              label: 'Tags',
              admin: { description: 'Free-form. Used by search and by rule-based sections.' },
            },
          ],
        },

        // ----------------------------------------------------------------
        {
          label: 'Media',
          fields: [
            {
              name: 'images',
              type: 'array',
              label: 'Product images',
              minRows: 1,
              required: true,
              labels: { singular: 'Image', plural: 'Images' },
              admin: {
                description:
                  'Drag to reorder — the first image is the one shown on cards and shared on social. Aim for: full-length on model, detail of the fabric, back view, and a flat lay.',
                initCollapsed: false,
              },
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media', required: true },
                {
                  name: 'colour',
                  type: 'text',
                  label: 'Shows which colour',
                  admin: {
                    description:
                      'Match the colour name exactly to filter the gallery when a shopper picks that colour.',
                  },
                },
                {
                  name: 'shotType',
                  type: 'select',
                  label: 'Shot type',
                  options: [
                    { label: 'On model — full length', value: 'model-full' },
                    { label: 'On model — detail', value: 'model-detail' },
                    { label: 'Flat lay', value: 'flat' },
                    { label: 'Fabric close-up', value: 'fabric' },
                    { label: 'In motion', value: 'motion' },
                  ],
                },
              ],
            },
            {
              name: 'video',
              type: 'upload',
              relationTo: 'media',
              label: 'Product video',
              admin: {
                description:
                  'Optional. A short loop of the garment moving. Shown as the second gallery item.',
              },
            },
            {
              name: 'videoPoster',
              type: 'upload',
              relationTo: 'media',
              label: 'Video poster image',
              admin: { condition: (data) => Boolean(data?.video) },
            },
          ],
        },

        // ----------------------------------------------------------------
        {
          label: 'Pricing & variants',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'price',
                  type: 'number',
                  label: 'Price (in pence)',
                  required: true,
                  min: 0,
                  admin: {
                    width: '33%',
                    step: 1,
                    description: '6800 = $68.00. Recalculated from the cheapest variant on save.',
                  },
                },
                {
                  name: 'compareAtPrice',
                  type: 'number',
                  label: 'Compare-at price (in pence)',
                  min: 0,
                  admin: {
                    width: '33%',
                    description:
                      'The "was" price, shown struck through. Only use a price the item genuinely sold at — inflated reference prices are unlawful in the UK and EU.',
                  },
                },
                {
                  name: 'costPrice',
                  type: 'number',
                  label: 'Cost price (in pence)',
                  min: 0,
                  admin: {
                    width: '34%',
                    description: 'Internal margin reference. Never shown to shoppers.',
                  },
                  access: { read: rolesFieldAccess('storeAdmin', 'merchandiser') },
                },
              ],
            },
            {
              name: 'onSale',
              type: 'checkbox',
              label: 'Currently on sale',
              defaultValue: false,
              admin: {
                description:
                  'Adds this product to the Sale collection and shows the discount percentage.',
              },
            },
            {
              name: 'colours',
              type: 'array',
              label: 'Colours',
              minRows: 1,
              labels: { singular: 'Colour', plural: 'Colours' },
              admin: {
                initCollapsed: true,
                description: 'Define your colourways here first, then build variants below.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'name',
                      type: 'text',
                      required: true,
                      label: 'Colour name',
                      admin: { width: '50%', description: 'e.g. "Slate", "Ember", "Chalk"' },
                    },
                    {
                      name: 'hex',
                      type: 'text',
                      required: true,
                      label: 'Swatch colour',
                      defaultValue: '#111318',
                      admin: { width: '50%', description: 'Hex value used for the swatch dot.' },
                      validate: (v: unknown) =>
                        typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v)
                          ? true
                          : 'Enter a 6-digit hex value, e.g. #1A2B3C',
                    },
                  ],
                },
                {
                  name: 'secondaryHex',
                  type: 'text',
                  label: 'Second swatch colour',
                  admin: { description: 'For marls and two-tone colourways. Optional.' },
                },
              ],
            },
            {
              name: 'sizes',
              type: 'select',
              hasMany: true,
              label: 'Sizes offered',
              options: [
                { label: 'XXS', value: 'xxs' },
                { label: 'XS', value: 'xs' },
                { label: 'S', value: 's' },
                { label: 'M', value: 'm' },
                { label: 'L', value: 'l' },
                { label: 'XL', value: 'xl' },
                { label: 'XXL', value: 'xxl' },
                { label: '3XL', value: '3xl' },
                { label: '4XL', value: '4xl' },
                { label: 'One size', value: 'os' },
              ],
              admin: {
                description:
                  'Our size range is XXS–4XL wherever the pattern allows. If a style cannot be graded across the full range, say so honestly in the fit notes.',
              },
            },
            {
              name: 'variants',
              type: 'array',
              label: 'Variants',
              labels: { singular: 'Variant', plural: 'Variants' },
              admin: {
                initCollapsed: true,
                description:
                  'One row per colour + size you actually sell. Stock is tracked here, not on the product.',
                components: {
                  RowLabel: '@/components/admin/VariantRowLabel#VariantRowLabel',
                },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'colour', type: 'text', required: true, label: 'Colour', admin: { width: '25%' } },
                    { name: 'size', type: 'text', required: true, label: 'Size', admin: { width: '25%' } },
                    {
                      name: 'sku',
                      type: 'text',
                      required: true,
                      label: 'SKU',
                      admin: { width: '50%', description: 'e.g. KIN-ASC-LEG-SLT-M' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'price',
                      type: 'number',
                      label: 'Price (pence)',
                      required: true,
                      min: 0,
                      admin: { width: '33%' },
                    },
                    {
                      name: 'inventory',
                      type: 'number',
                      label: 'In stock',
                      defaultValue: 0,
                      min: 0,
                      admin: { width: '33%' },
                    },
                    {
                      name: 'lowStockThreshold',
                      type: 'number',
                      label: 'Low stock at',
                      defaultValue: 5,
                      min: 0,
                      admin: {
                        width: '34%',
                        description: 'Shows "Only a few left" to shoppers at or below this number.',
                      },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'barcode', type: 'text', label: 'Barcode (GTIN/EAN)', admin: { width: '50%' } },
                    {
                      name: 'status',
                      type: 'select',
                      label: 'Status',
                      defaultValue: 'active',
                      options: [
                        { label: 'Active', value: 'active' },
                        { label: 'Hidden', value: 'hidden' },
                        { label: 'Discontinued', value: 'discontinued' },
                      ],
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'backorder',
                  type: 'checkbox',
                  label: 'Keep selling when out of stock (backorder)',
                  defaultValue: false,
                },
              ],
            },
          ],
        },

        // ----------------------------------------------------------------
        {
          label: 'Fabric & care',
          fields: [
            {
              name: 'fabric',
              type: 'group',
              label: false,
              fields: [
                {
                  name: 'name',
                  type: 'text',
                  label: 'Fabric name',
                  admin: { description: 'e.g. "AIRGRID™ knit" — our own named fabric.' },
                },
                {
                  name: 'composition',
                  type: 'array',
                  label: 'Composition',
                  admin: {
                    description:
                      'Must add up to 100%. Fibre content labelling is a legal requirement in the UK, EU, and US.',
                  },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        { name: 'material', type: 'text', required: true, admin: { width: '60%' } },
                        {
                          name: 'percentage',
                          type: 'number',
                          required: true,
                          min: 1,
                          max: 100,
                          admin: { width: '20%' },
                        },
                        {
                          name: 'isRecycled',
                          type: 'checkbox',
                          label: 'Recycled',
                          admin: { width: '20%' },
                        },
                      ],
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'weight', type: 'text', label: 'Fabric weight', admin: { width: '50%', description: 'e.g. "240gsm"' } },
                    { name: 'opacity', type: 'select', label: 'Opacity', options: [
                      { label: 'Fully opaque — squat tested', value: 'opaque' },
                      { label: 'Opaque', value: 'standard' },
                      { label: 'Lightweight — some sheerness', value: 'light' },
                    ], admin: { width: '50%' } },
                  ],
                },
                {
                  name: 'features',
                  type: 'array',
                  label: 'Performance features',
                  fields: [
                    { name: 'label', type: 'text', required: true, admin: { description: 'e.g. "Four-way stretch"' } },
                    { name: 'detail', type: 'text', admin: { description: 'One line explaining what it does for the wearer.' } },
                    { name: 'icon', type: 'text', label: 'Icon name' },
                  ],
                },
              ],
            },
            {
              name: 'fit',
              type: 'group',
              label: 'Fit',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'type',
                      type: 'select',
                      label: 'Fit',
                      options: [
                        { label: 'Compressive', value: 'compressive' },
                        { label: 'Second skin', value: 'second-skin' },
                        { label: 'Regular', value: 'regular' },
                        { label: 'Relaxed', value: 'relaxed' },
                        { label: 'Oversized', value: 'oversized' },
                      ],
                      admin: { width: '50%' },
                    },
                    {
                      name: 'rise',
                      type: 'select',
                      label: 'Rise / length',
                      options: [
                        { label: 'High rise', value: 'high' },
                        { label: 'Mid rise', value: 'mid' },
                        { label: 'Cropped', value: 'cropped' },
                        { label: 'Full length', value: 'full' },
                        { label: 'Not applicable', value: 'na' },
                      ],
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'notes',
                  type: 'textarea',
                  label: 'Fit notes',
                  admin: {
                    description:
                      'Honest guidance reduces returns more than any other field. "Runs small in the waist — size up if you are between sizes."',
                  },
                },
                {
                  name: 'modelNote',
                  type: 'text',
                  label: 'Model reference',
                  admin: { description: 'e.g. "Model is 175cm and wears a size M."' },
                },
                {
                  name: 'sizeGuide',
                  type: 'relationship',
                  relationTo: 'size-guides',
                  label: 'Size guide',
                },
              ],
            },
            {
              name: 'care',
              type: 'group',
              label: 'Care',
              fields: [
                {
                  name: 'instructions',
                  type: 'array',
                  label: 'Care instructions',
                  fields: [{ name: 'instruction', type: 'text', required: true }],
                },
                {
                  name: 'note',
                  type: 'textarea',
                  label: 'Care note',
                  admin: {
                    description:
                      'Anything that extends the life of the garment. Longevity is the most defensible sustainability claim we have.',
                  },
                },
              ],
            },
            {
              name: 'sustainability',
              type: 'group',
              label: 'Responsible materials',
              fields: [
                {
                  name: 'points',
                  type: 'array',
                  label: 'Claims',
                  fields: [
                    { name: 'claim', type: 'text', required: true },
                    {
                      name: 'substantiated',
                      type: 'checkbox',
                      label: 'Backed by supplier documentation',
                      defaultValue: false,
                      admin: {
                        description:
                          'Unticked claims render with a "pending verification" note and are listed in the pre-launch report. Unsubstantiated environmental claims are actively enforced against.',
                      },
                    },
                  ],
                },
                {
                  name: 'recycledContentPercent',
                  type: 'number',
                  label: 'Recycled content (%)',
                  min: 0,
                  max: 100,
                  admin: { description: 'Calculated from the composition table where possible.' },
                },
              ],
            },
          ],
        },

        // ----------------------------------------------------------------
        {
          label: 'Related',
          fields: [
            {
              name: 'relatedProducts',
              type: 'relationship',
              relationTo: 'products',
              hasMany: true,
              label: 'You may also like',
              filterOptions: ({ id }) => ({ id: { not_equals: id } }),
            },
            {
              name: 'crossSellProducts',
              type: 'relationship',
              relationTo: 'products',
              hasMany: true,
              label: 'Complete the set',
              filterOptions: ({ id }) => ({ id: { not_equals: id } }),
              admin: { description: 'The matching pieces — shown as "Wears well with".' },
            },
            {
              name: 'accessories',
              type: 'relationship',
              relationTo: 'products',
              hasMany: true,
              label: 'Recommended accessories',
              filterOptions: ({ id }) => ({ id: { not_equals: id } }),
            },
          ],
        },

        // ----------------------------------------------------------------
        {
          label: 'SEO',
          fields: [seoFields({ defaultType: 'product' })],
        },
      ],
    },
  ],
}
