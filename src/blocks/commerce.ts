import type { Block } from 'payload'
import { blockAppearance, sectionHeaderFields } from '@/fields/blockAppearance'
import { linkField, linkGroupField } from '@/fields/link'

/**
 * Commerce blocks — anything that surfaces products or collections.
 *
 * Product selection is deliberately offered two ways: hand-picked (a
 * merchandiser curates the exact order) or rule-based (pull the newest N from a
 * collection, so the section stays fresh without anyone touching it). Mixing
 * both in one block would make the resulting order ambiguous, so `source` is a
 * hard switch.
 */

const productSourceFields: Block['fields'] = [
  {
    name: 'source',
    type: 'radio',
    label: 'Choose products by',
    defaultValue: 'manual',
    options: [
      { label: 'Picking them myself', value: 'manual' },
      { label: 'A rule (stays up to date on its own)', value: 'auto' },
    ],
    admin: { layout: 'horizontal' },
  },
  {
    name: 'products',
    type: 'relationship',
    relationTo: 'products',
    hasMany: true,
    label: 'Products',
    maxDepth: 2,
    admin: {
      condition: (_, sibling) => sibling?.source !== 'auto',
      description: 'Drag to reorder. This is the order shoppers will see.',
    },
  },
  {
    name: 'sourceCollection',
    type: 'relationship',
    relationTo: 'collections',
    label: 'Pull from collection',
    admin: {
      condition: (_, sibling) => sibling?.source === 'auto',
    },
  },
  {
    type: 'row',
    admin: { condition: (_, sibling) => sibling?.source === 'auto' },
    fields: [
      {
        name: 'sortBy',
        type: 'select',
        label: 'Order by',
        defaultValue: '-publishedAt',
        options: [
          { label: 'Newest first', value: '-publishedAt' },
          { label: 'Best sellers first', value: '-salesRank' },
          { label: 'Price: low to high', value: 'price' },
          { label: 'Price: high to low', value: '-price' },
          { label: 'Name A–Z', value: 'title' },
        ],
        admin: { width: '50%' },
      },
      {
        name: 'limit',
        type: 'number',
        label: 'How many',
        defaultValue: 8,
        min: 1,
        max: 24,
        admin: { width: '50%' },
      },
    ],
  },
]

export const FeaturedProducts: Block = {
  slug: 'products',
  labels: { singular: 'Featured products', plural: 'Featured product sections' },
  imageAltText: 'A grid of product cards.',
  fields: [
    ...sectionHeaderFields(),
    ...productSourceFields,
    {
      type: 'row',
      fields: [
        {
          name: 'columns',
          type: 'select',
          label: 'Columns on desktop',
          defaultValue: '4',
          options: [
            { label: '2', value: '2' },
            { label: '3', value: '3' },
            { label: '4', value: '4' },
          ],
          admin: {
            width: '50%',
            description: 'Phones always show 2 across, tablets 3. This controls desktop only.',
          },
        },
        {
          name: 'showPrice',
          type: 'checkbox',
          label: 'Show prices',
          defaultValue: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'showColourSwatches',
      type: 'checkbox',
      label: 'Show colour swatches on cards',
      defaultValue: true,
    },
    linkGroupField({ max: 1, name: 'cta' }),
    blockAppearance(),
  ],
}

export const ProductCarousel: Block = {
  slug: 'carousel',
  labels: { singular: 'Product carousel', plural: 'Product carousels' },
  imageAltText: 'A horizontally scrolling row of products.',
  fields: [
    ...sectionHeaderFields(),
    ...productSourceFields,
    {
      name: 'showColourSwatches',
      type: 'checkbox',
      label: 'Show colour swatches on cards',
      defaultValue: true,
    },
    linkGroupField({ max: 1, name: 'cta' }),
    blockAppearance(),
  ],
}

export const CollectionGrid: Block = {
  slug: 'collGrid',
  labels: { singular: 'Collection grid', plural: 'Collection grids' },
  imageAltText: 'Large image tiles, one per collection.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'collections',
      type: 'relationship',
      relationTo: 'collections',
      hasMany: true,
      label: 'Collections',
      required: true,
      admin: { description: 'Drag to reorder.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'columns',
          type: 'select',
          label: 'Columns on desktop',
          defaultValue: '3',
          options: [
            { label: '2', value: '2' },
            { label: '3', value: '3' },
            { label: '4', value: '4' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'aspectRatio',
          type: 'select',
          label: 'Tile shape',
          defaultValue: 'portrait',
          options: [
            { label: 'Portrait 4:5', value: 'portrait' },
            { label: 'Square', value: 'square' },
            { label: 'Landscape 3:2', value: 'landscape' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    blockAppearance(),
  ],
}

export const CategoryTiles: Block = {
  slug: 'tiles',
  labels: { singular: 'Shop by activity tiles', plural: 'Shop by activity tile sections' },
  imageAltText: 'Compact tiles linking to activities or categories.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'tiles',
      type: 'array',
      label: 'Tiles',
      minRows: 2,
      maxRows: 8,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'caption', type: 'text', label: 'Caption (optional)' },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        linkField({ appearance: false }),
      ],
      admin: { initCollapsed: true },
    },
    {
      name: 'layout',
      type: 'select',
      label: 'Layout',
      defaultValue: 'grid',
      options: [
        { label: 'Grid', value: 'grid' },
        { label: 'Scrolling row', value: 'scroll' },
      ],
    },
    blockAppearance(),
  ],
}

export const ShopTheLook: Block = {
  slug: 'theLook',
  labels: { singular: 'Shop the look', plural: 'Shop the look sections' },
  imageAltText: 'A lifestyle photo with the products in it listed beside it.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'looks',
      type: 'array',
      label: 'Looks',
      minRows: 1,
      fields: [
        { name: 'name', type: 'text', label: 'Look name', required: true },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
          admin: { description: 'Full outfit shot. Portrait crops work best here.' },
        },
        {
          name: 'products',
          type: 'relationship',
          relationTo: 'products',
          hasMany: true,
          required: true,
          label: 'Products in this look',
        },
        {
          name: 'note',
          type: 'text',
          label: 'Styling note',
          admin: { description: 'e.g. "Model is 5\'9" and wears a size S."' },
        },
      ],
      admin: { initCollapsed: true },
    },
    blockAppearance(),
  ],
}

export const Lookbook: Block = {
  slug: 'lookbook',
  labels: { singular: 'Lookbook', plural: 'Lookbooks' },
  imageAltText: 'An editorial image sequence.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'slides',
      type: 'array',
      label: 'Slides',
      minRows: 1,
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', type: 'text' },
        {
          name: 'size',
          type: 'select',
          defaultValue: 'regular',
          label: 'Size in the layout',
          options: [
            { label: 'Regular', value: 'regular' },
            { label: 'Wide', value: 'wide' },
            { label: 'Tall', value: 'tall' },
          ],
        },
      ],
      admin: { initCollapsed: true },
    },
    linkGroupField({ max: 1, name: 'cta' }),
    blockAppearance(),
  ],
}

export const ComparisonTable: Block = {
  slug: 'compare',
  labels: { singular: 'Comparison table', plural: 'Comparison tables' },
  imageAltText: 'A table comparing fabrics, fits, or products.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'columnHeadings',
      type: 'array',
      label: 'Columns',
      minRows: 2,
      maxRows: 5,
      fields: [{ name: 'label', type: 'text', required: true }],
      admin: {
        description: 'The first column is the row label, e.g. "Fabric". Then one per item compared.',
      },
    },
    {
      name: 'rows',
      type: 'array',
      label: 'Rows',
      minRows: 1,
      fields: [
        { name: 'label', type: 'text', label: 'Row label', required: true },
        {
          name: 'cells',
          type: 'array',
          label: 'Values',
          fields: [{ name: 'value', type: 'text' }],
        },
      ],
      admin: { initCollapsed: true },
    },
    blockAppearance(),
  ],
}

export const SizeGuide: Block = {
  slug: 'sizeGuide',
  labels: { singular: 'Size guide', plural: 'Size guides' },
  imageAltText: 'A measurements table.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'guide',
      type: 'relationship',
      relationTo: 'size-guides',
      required: true,
      label: 'Which size guide',
      admin: {
        description:
          'Size guides are managed once under Merchandising → Size guides, then reused anywhere.',
      },
    },
    {
      name: 'showUnitToggle',
      type: 'checkbox',
      label: 'Let shoppers switch between cm and inches',
      defaultValue: true,
    },
    blockAppearance(),
  ],
}

export const FitGuide: Block = {
  slug: 'fitGuide',
  labels: { singular: 'Fit guide', plural: 'Fit guides' },
  imageAltText: 'Illustrations of each fit with descriptions.',
  fields: [
    ...sectionHeaderFields(),
    {
      name: 'fits',
      type: 'array',
      label: 'Fits',
      minRows: 1,
      fields: [
        { name: 'name', type: 'text', required: true, label: 'Fit name' },
        { name: 'description', type: 'textarea', required: true },
        { name: 'image', type: 'upload', relationTo: 'media' },
        {
          name: 'bestFor',
          type: 'text',
          label: 'Best for',
          admin: { description: 'e.g. "Lifting, HIIT, anything where you want no drag."' },
        },
      ],
      admin: { initCollapsed: true },
    },
    blockAppearance(),
  ],
}
