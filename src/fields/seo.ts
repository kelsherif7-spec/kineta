import type { Field } from 'payload'

/**
 * Per-document SEO controls.
 *
 * Every field here is optional. When a field is blank the storefront falls back
 * to a computed value (document title, excerpt, first image) and then to the
 * site-wide defaults in the `seo-defaults` global — so an editor who never opens
 * this tab still ships valid metadata. See `src/lib/seo.ts` for the resolution
 * order.
 *
 * Character guidance in the admin UI reflects what Google actually renders
 * (~580px title / ~920px description), expressed as the character counts those
 * pixel widths usually correspond to.
 */
export const seoFields = (options?: { defaultType?: string }): Field => ({
  name: 'seo',
  type: 'group',
  label: 'SEO & Social',
  admin: {
    description:
      'Leave blank to inherit sensible defaults. Only override when you want this page to differ.',
  },
  fields: [
    {
      type: 'collapsible',
      label: 'Search engine listing',
      admin: { initCollapsed: false },
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'SEO title',
          maxLength: 70,
          admin: {
            description:
              'Aim for 50–60 characters. Front-load the distinctive words; the brand name is appended automatically.',
          },
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Meta description',
          maxLength: 180,
          admin: {
            description:
              'Aim for 140–160 characters. Write it as ad copy — it is what a searcher reads before deciding to click.',
          },
        },
        {
          name: 'focusKeyword',
          type: 'text',
          label: 'Focus keyword',
          admin: {
            description:
              'The single query this page is built to win. Used for internal reporting only — it is never rendered.',
          },
        },
        {
          name: 'secondaryKeywords',
          type: 'text',
          hasMany: true,
          label: 'Secondary keywords',
          admin: {
            description:
              'Supporting terms and close variants. Guidance for writers, not output. Do not stuff these into copy.',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Indexing & canonical',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'noIndex',
              type: 'checkbox',
              label: 'Hide from search engines (noindex)',
              defaultValue: false,
              admin: { width: '50%' },
            },
            {
              name: 'noFollow',
              type: 'checkbox',
              label: 'Do not follow links on this page (nofollow)',
              defaultValue: false,
              admin: { width: '50%' },
            },
          ],
        },
        {
          name: 'canonicalUrl',
          type: 'text',
          label: 'Canonical URL',
          admin: {
            description:
              'Only set this when the same content lives at another address that should rank instead. Leave blank in every other case — a wrong canonical de-indexes the page.',
          },
          validate: (value: unknown) => {
            if (!value) return true
            if (typeof value !== 'string') return 'Must be a URL.'
            try {
              new URL(value)
              return true
            } catch {
              return 'Enter a full absolute URL, including https://'
            }
          },
        },
        {
          name: 'robotsDirectives',
          type: 'select',
          hasMany: true,
          label: 'Additional robots directives',
          options: [
            { label: 'noarchive — do not show a cached copy', value: 'noarchive' },
            { label: 'nosnippet — do not show a text snippet', value: 'nosnippet' },
            { label: 'noimageindex — do not index images on this page', value: 'noimageindex' },
            { label: 'max-snippet:-1 — allow any snippet length', value: 'max-snippet:-1' },
            {
              label: 'max-image-preview:large — allow large image previews',
              value: 'max-image-preview:large',
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Social sharing (Open Graph & X)',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'ogTitle',
          type: 'text',
          label: 'Open Graph title',
          admin: { description: 'Defaults to the SEO title. ~60 characters renders fully.' },
        },
        {
          name: 'ogDescription',
          type: 'textarea',
          label: 'Open Graph description',
          maxLength: 200,
          admin: { description: 'Defaults to the meta description. ~110 characters is safe.' },
        },
        {
          name: 'ogImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Open Graph image',
          admin: {
            description:
              '1200×630px. Falls back to the page hero, then the site-wide sharing image.',
          },
        },
        {
          name: 'ogType',
          type: 'select',
          label: 'Open Graph type',
          defaultValue: options?.defaultType ?? 'website',
          options: [
            { label: 'Website', value: 'website' },
            { label: 'Article', value: 'article' },
            { label: 'Product', value: 'product' },
            { label: 'Profile', value: 'profile' },
          ],
        },
        {
          name: 'twitterTitle',
          type: 'text',
          label: 'X (Twitter) title',
          admin: { description: 'Defaults to the Open Graph title.' },
        },
        {
          name: 'twitterDescription',
          type: 'textarea',
          label: 'X (Twitter) description',
          maxLength: 200,
          admin: { description: 'Defaults to the Open Graph description.' },
        },
        {
          name: 'twitterImage',
          type: 'upload',
          relationTo: 'media',
          label: 'X (Twitter) image',
          admin: { description: 'Defaults to the Open Graph image.' },
        },
        {
          name: 'twitterCard',
          type: 'select',
          label: 'X (Twitter) card style',
          defaultValue: 'summary_large_image',
          options: [
            { label: 'Large image', value: 'summary_large_image' },
            { label: 'Summary', value: 'summary' },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Structured data',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'disableAutoSchema',
          type: 'checkbox',
          label: 'Disable automatic structured data for this page',
          defaultValue: false,
          admin: {
            description:
              'The site generates Product, Article, FAQ, and Breadcrumb schema automatically. Only disable this if you are supplying your own below.',
          },
        },
        {
          name: 'customSchema',
          type: 'json',
          label: 'Custom JSON-LD',
          admin: {
            description:
              'Advanced. A single JSON-LD object or an array of them, injected as-is. Invalid JSON is rejected on save. Never add review ratings here that are not backed by real reviews.',
          },
          validate: (value: unknown) => {
            if (!value) return true
            if (typeof value === 'object') return true
            if (typeof value === 'string') {
              try {
                JSON.parse(value)
                return true
              } catch {
                return 'Must be valid JSON.'
              }
            }
            return 'Must be valid JSON.'
          },
        },
      ],
    },
  ],
})
