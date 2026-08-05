import type { CollectionConfig } from 'payload'
import { anyone, rolesAccess, superAdminOnly, superAdminFieldOnly, isSuperAdmin } from '@/access'
import { logActivity, logDeletion } from '@/hooks/logActivity'

/**
 * Third-party script manager.
 *
 * ## Threat model
 * A script injected here runs with full privileges on every page, in every
 * visitor's browser. It can read the DOM, exfiltrate form input, and — once
 * checkout exists — skim card details. That makes this collection the single
 * highest-value target in the CMS. Three controls apply:
 *
 * 1. **Role gate.** Raw `customCode` is writable by Super Administrators only,
 *    enforced at the *field* level so it survives any future loosening of the
 *    collection's `update` access.
 * 2. **Preset IDs over raw code.** For the twenty-odd common vendors, editors
 *    paste an ID (`G-XXXXXXX`, `GTM-XXXXX`) into a validated field and the
 *    snippet is generated server-side from a template. A Marketing Manager can
 *    ship a Meta Pixel without ever touching `<script>`.
 * 3. **Consent gating.** Every script declares a category. Non-essential
 *    categories do not render until the visitor has consented — enforced in the
 *    loader, not by trusting the vendor's own consent mode.
 *
 * Validation rejects the most common paste errors (a full `<script>` tag in an
 * ID field, an unbalanced tag in custom code) so a typo cannot take the
 * storefront down.
 */

const PRESETS = [
  { label: 'Google Analytics 4', value: 'ga4', idLabel: 'Measurement ID', pattern: '^G-[A-Z0-9]{6,}$', example: 'G-ABC1234XYZ' },
  { label: 'Google Tag Manager', value: 'gtm', idLabel: 'Container ID', pattern: '^GTM-[A-Z0-9]{5,}$', example: 'GTM-ABC1234' },
  { label: 'Google Search Console verification', value: 'gsc', idLabel: 'Verification token', pattern: '^[A-Za-z0-9_-]{20,}$', example: 'aBc...' },
  { label: 'Google Ads conversion', value: 'googleAds', idLabel: 'Conversion ID', pattern: '^AW-[0-9]{6,}$', example: 'AW-123456789' },
  { label: 'Meta (Facebook) Pixel', value: 'metaPixel', idLabel: 'Pixel ID', pattern: '^[0-9]{10,20}$', example: '123456789012345' },
  { label: 'Microsoft Advertising UET', value: 'uet', idLabel: 'UET tag ID', pattern: '^[0-9]{6,12}$', example: '12345678' },
  { label: 'Pinterest Tag', value: 'pinterest', idLabel: 'Tag ID', pattern: '^[0-9]{10,20}$', example: '2612345678901' },
  { label: 'TikTok Pixel', value: 'tiktok', idLabel: 'Pixel ID', pattern: '^[A-Z0-9]{15,25}$', example: 'CABC1234DEFG5678HIJ' },
  { label: 'Snapchat Pixel', value: 'snapchat', idLabel: 'Pixel ID', pattern: '^[a-f0-9-]{20,}$', example: '00000000-0000-...' },
  { label: 'LinkedIn Insight Tag', value: 'linkedin', idLabel: 'Partner ID', pattern: '^[0-9]{5,10}$', example: '1234567' },
  { label: 'Klaviyo', value: 'klaviyo', idLabel: 'Public API key', pattern: '^[A-Za-z0-9]{6,10}$', example: 'AbC123' },
  { label: 'Mailchimp', value: 'mailchimp', idLabel: 'Audience/User ID', pattern: '^[A-Za-z0-9]{8,}$', example: 'abc123def456' },
  { label: 'Hotjar', value: 'hotjar', idLabel: 'Site ID', pattern: '^[0-9]{6,9}$', example: '1234567' },
  { label: 'Microsoft Clarity', value: 'clarity', idLabel: 'Project ID', pattern: '^[a-z0-9]{8,12}$', example: 'abcd1234ef' },
  { label: 'Domain verification meta tag', value: 'domainVerification', idLabel: 'Verification content value', pattern: '^[A-Za-z0-9_=-]{10,}$', example: 'abc123...' },
  { label: 'Custom — paste your own code', value: 'custom', idLabel: '', pattern: '', example: '' },
] as const

export const TrackingScripts: CollectionConfig = {
  slug: 'tracking-scripts',
  labels: { singular: 'Tracking script', plural: 'Tracking & scripts' },
  admin: {
    useAsTitle: 'name',
    group: 'Marketing',
    defaultColumns: ['name', 'preset', 'enabled', 'placement', 'consentCategory', 'updatedAt'],
    description:
      'Analytics, advertising, and support tools. Anything added here runs in your visitors’ browsers — treat it with the same care as code.',
  },
  access: {
    // Public read is required so the storefront can render enabled scripts.
    // `customCode` is separately gated below, and disabled scripts are filtered
    // by the loader query rather than by access control.
    read: anyone,
    create: rolesAccess('marketingManager'),
    update: rolesAccess('marketingManager'),
    delete: superAdminOnly,
  },
  hooks: {
    afterChange: [logActivity('tracking scripts')],
    afterDelete: [logDeletion('tracking scripts')],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Name',
      admin: { description: 'What this is for, in plain words — e.g. "GA4 — main property".' },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Notes',
      admin: { description: 'Who asked for it, which campaign it belongs to, when it can be removed.' },
    },
    {
      name: 'enabled',
      type: 'checkbox',
      label: 'Active',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Off by default. Nothing loads on the live site until you turn this on.',
      },
    },
    {
      name: 'preset',
      type: 'select',
      required: true,
      defaultValue: 'ga4',
      label: 'Tool',
      options: PRESETS.map(({ label, value }) => ({ label, value })),
      admin: {
        description:
          'Pick your tool and paste its ID — the code is generated for you. Choose "Custom" only when your tool is not listed.',
      },
    },
    {
      name: 'trackingId',
      type: 'text',
      label: 'ID / key',
      admin: {
        condition: (_, s) => s?.preset !== 'custom',
        description: 'Paste only the ID itself — not the whole snippet.',
        components: { Field: '@/components/admin/TrackingIdField#TrackingIdField' },
      },
      validate: (value: unknown, { siblingData }: { siblingData: unknown }) => {
        const s = siblingData as { preset?: string } | undefined
        if (!s?.preset || s.preset === 'custom') return true
        if (typeof value !== 'string' || !value.trim()) return 'An ID is required for this tool.'
        const trimmed = value.trim()
        // The single most common mistake: pasting the whole snippet.
        if (/<\s*script/i.test(trimmed) || trimmed.includes('</')) {
          return 'That looks like a full code snippet. Paste only the ID — for example G-ABC1234XYZ.'
        }
        const preset = PRESETS.find((p) => p.value === s.preset)
        if (preset?.pattern && !new RegExp(preset.pattern).test(trimmed)) {
          return `That does not look like a valid ${preset.idLabel}. Expected something like ${preset.example}.`
        }
        return true
      },
    },
    {
      name: 'customCode',
      type: 'code',
      label: 'Custom code',
      admin: {
        condition: (_, s) => s?.preset === 'custom',
        language: 'html',
        description:
          'Raw HTML, including the <script> tags. Only a Super Administrator can edit this. Paste only code you have read and trust.',
      },
      access: {
        create: superAdminFieldOnly,
        update: superAdminFieldOnly,
      },
      validate: (value: unknown, { siblingData, req }: { siblingData: unknown; req: { user?: unknown } }) => {
        const s = siblingData as { preset?: string } | undefined
        if (s?.preset !== 'custom') return true
        if (!isSuperAdmin(req?.user)) {
          return 'Only a Super Administrator can save custom code.'
        }
        if (typeof value !== 'string' || !value.trim()) return 'Paste the code to run.'
        // Cheap structural check. This is NOT a security boundary — the role
        // gate is. It exists to stop a truncated paste breaking every page.
        const opens = (value.match(/<script\b/gi) ?? []).length
        const closes = (value.match(/<\/script\s*>/gi) ?? []).length
        if (opens !== closes) {
          return `Unbalanced <script> tags — found ${opens} opening and ${closes} closing. Check the paste is complete.`
        }
        if (/<\/?(html|head|body)\b/i.test(value)) {
          return 'Remove <html>, <head>, and <body> tags — paste only the snippet itself.'
        }
        return true
      },
    },
    {
      name: 'customMetaTags',
      type: 'array',
      label: 'Custom meta tags',
      admin: {
        description: 'For verification tags and anything else that belongs in <head>.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true, admin: { width: '40%', description: 'e.g. google-site-verification' } },
            { name: 'content', type: 'text', required: true, admin: { width: '60%' } },
          ],
        },
      ],
    },
    {
      name: 'placement',
      type: 'select',
      required: true,
      defaultValue: 'head',
      label: 'Where it loads',
      options: [
        { label: 'In <head> — needed by most analytics', value: 'head' },
        { label: 'Right after <body> opens — GTM noscript fallback', value: 'bodyStart' },
        { label: 'Just before </body> — best for chat widgets', value: 'bodyEnd' },
      ],
      admin: {
        description:
          'When in doubt, follow the vendor’s own instructions. Scripts in <head> delay the page; only put things there that genuinely need it.',
      },
    },
    {
      name: 'loadStrategy',
      type: 'select',
      defaultValue: 'afterInteractive',
      label: 'Loading priority',
      options: [
        { label: 'After the page is interactive (recommended)', value: 'afterInteractive' },
        { label: 'When the browser is idle — for non-urgent tools', value: 'lazyOnload' },
        { label: 'Before anything else — slows the page, use sparingly', value: 'beforeInteractive' },
      ],
      admin: {
        condition: (_, s) => s?.placement !== 'bodyStart',
        description: 'Third-party scripts are the most common cause of a poor performance score.',
      },
    },
    {
      name: 'scope',
      type: 'group',
      label: 'Where it runs',
      fields: [
        {
          name: 'mode',
          type: 'select',
          defaultValue: 'global',
          label: 'Load on',
          options: [
            { label: 'Every page', value: 'global' },
            { label: 'Selected page types', value: 'types' },
            { label: 'Selected pages only', value: 'pages' },
          ],
        },
        {
          name: 'pageTypes',
          type: 'select',
          hasMany: true,
          label: 'Page types',
          options: [
            { label: 'Home page', value: 'home' },
            { label: 'Product pages', value: 'product' },
            { label: 'Collection pages', value: 'collection' },
            { label: 'Journal posts', value: 'post' },
            { label: 'Campaign landing pages', value: 'campaign' },
            { label: 'Standard pages', value: 'page' },
            { label: 'Search results', value: 'search' },
            { label: 'Cart & checkout', value: 'checkout' },
          ],
          admin: { condition: (_, s) => s?.mode === 'types' },
        },
        {
          name: 'pages',
          type: 'relationship',
          relationTo: 'pages',
          hasMany: true,
          label: 'Pages',
          admin: { condition: (_, s) => s?.mode === 'pages' },
        },
        {
          name: 'devices',
          type: 'select',
          defaultValue: 'all',
          label: 'Devices',
          options: [
            { label: 'All devices', value: 'all' },
            { label: 'Mobile only', value: 'mobile' },
            { label: 'Desktop only', value: 'desktop' },
          ],
        },
      ],
    },
    {
      name: 'consentCategory',
      type: 'select',
      required: true,
      defaultValue: 'analytics',
      label: 'Consent category',
      options: [
        { label: 'Strictly necessary — always loads', value: 'essential' },
        { label: 'Functional — preferences, chat', value: 'functional' },
        { label: 'Analytics — measurement', value: 'analytics' },
        { label: 'Advertising — targeting and remarketing', value: 'advertising' },
      ],
      admin: {
        description:
          'Anything other than "Strictly necessary" is held back until the visitor accepts that category in the cookie banner. Marking an advertising pixel as essential to dodge the banner is unlawful in the UK and EU.',
      },
    },
    {
      name: 'schedule',
      type: 'group',
      label: 'Schedule',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'startDate',
              type: 'date',
              label: 'Start',
              admin: { width: '50%', date: { pickerAppearance: 'dayAndTime' } },
            },
            {
              name: 'endDate',
              type: 'date',
              label: 'Stop',
              admin: {
                width: '50%',
                date: { pickerAppearance: 'dayAndTime' },
                description: 'Set this for campaign pixels so they clean themselves up.',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'lastModifiedBy',
      type: 'text',
      label: 'Last changed by',
      admin: { position: 'sidebar', readOnly: true },
      access: { update: () => false },
      hooks: {
        beforeChange: [({ req }) => req.user?.name ?? req.user?.email ?? 'system'],
      },
    },
  ],
}
