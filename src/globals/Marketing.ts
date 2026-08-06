import type { GlobalConfig } from 'payload'
import { anyone, rolesAccess } from '@/access'
import { linkField } from '@/fields/link'
import { revalidateGlobal } from '@/hooks/revalidate'

/** The rotating strip above the header. */
export const AnnouncementBar: GlobalConfig = {
  slug: 'announcement-bar',
  label: 'Announcement bar',
  admin: {
    group: 'Marketing',
    description: 'The strip at the very top of every page.',
  },
  access: { read: anyone, update: rolesAccess('marketingManager', 'storeAdmin', 'contentAdmin') },
  hooks: { afterChange: [revalidateGlobal()] },
  fields: [
    { name: 'enabled', type: 'checkbox', label: 'Show the announcement bar', defaultValue: true },
    {
      name: 'messages',
      type: 'array',
      label: 'Messages',
      minRows: 1,
      admin: {
        description: 'More than one message rotates. Keep each under about 60 characters.',
        initCollapsed: true,
      },
      fields: [
        { name: 'text', type: 'text', required: true },
        linkField({ appearance: false, overrides: { required: false } }),
        {
          type: 'row',
          fields: [
            {
              name: 'startDate',
              type: 'date',
              label: 'Show from',
              admin: { width: '50%', date: { pickerAppearance: 'dayAndTime' } },
            },
            {
              name: 'endDate',
              type: 'date',
              label: 'Hide after',
              admin: { width: '50%', date: { pickerAppearance: 'dayAndTime' } },
            },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'background',
          type: 'select',
          defaultValue: 'ink',
          label: 'Background',
          options: [
            { label: 'Ink', value: 'ink' },
            { label: 'Signal', value: 'signal' },
            { label: 'Moss', value: 'moss' },
            { label: 'Chalk', value: 'chalk' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'rotationSeconds',
          type: 'number',
          label: 'Seconds between messages',
          defaultValue: 6,
          min: 3,
          max: 20,
          admin: {
            width: '50%',
            description: 'Rotation pauses on hover and stops entirely for visitors who have asked for reduced motion.',
          },
        },
      ],
    },
    {
      name: 'dismissible',
      type: 'checkbox',
      label: 'Let visitors close it',
      defaultValue: true,
    },
  ],
}

/**
 * Cookie consent.
 *
 * The banner is the enforcement point for the tracking-script categories — see
 * `TrackingScripts.consentCategory`. Nothing here constitutes legal compliance
 * on its own; the categories, wording, and default states all need review
 * against the rules of each market you sell into.
 */
export const CookieConsent: GlobalConfig = {
  slug: 'cookie-consent',
  label: 'Cookie consent',
  admin: {
    group: 'Configuration',
    description:
      'Controls which script categories load before a visitor chooses. Not a substitute for legal advice.',
  },
  access: { read: anyone, update: rolesAccess('marketingManager', 'storeAdmin') },
  hooks: { afterChange: [revalidateGlobal()] },
  fields: [
    {
      name: 'legalNotice',
      type: 'ui',
      admin: { components: { Field: '@/components/admin/Notices#ConsentLegalNotice' } },
    },
    { name: 'enabled', type: 'checkbox', label: 'Show the cookie banner', defaultValue: true },
    {
      name: 'position',
      type: 'select',
      defaultValue: 'bottom',
      options: [
        { label: 'Bar along the bottom', value: 'bottom' },
        { label: 'Card in the corner', value: 'corner' },
        { label: 'Centre modal', value: 'modal' },
      ],
    },
    {
      name: 'heading',
      type: 'text',
      defaultValue: 'Cookies',
      required: true,
    },
    {
      name: 'body',
      type: 'textarea',
      required: true,
      defaultValue:
        'We use cookies to run the shop, understand how it is used, and — with your permission — to measure our advertising. You can change your mind at any time.',
    },
    {
      type: 'row',
      fields: [
        { name: 'acceptLabel', type: 'text', defaultValue: 'Accept all', required: true, admin: { width: '33%' } },
        { name: 'rejectLabel', type: 'text', defaultValue: 'Reject all', required: true, admin: { width: '33%' } },
        { name: 'preferencesLabel', type: 'text', defaultValue: 'Choose', required: true, admin: { width: '34%' } },
      ],
    },
    {
      name: 'equalProminence',
      type: 'checkbox',
      label: 'Give Accept and Reject equal visual weight',
      defaultValue: true,
      admin: {
        description:
          'Regulators in the UK, EU, and France have ruled that making "Reject" harder to find than "Accept" invalidates consent. Leave this on.',
      },
    },
    {
      name: 'categories',
      type: 'array',
      label: 'Categories',
      admin: { initCollapsed: true },
      defaultValue: [
        { key: 'essential', label: 'Strictly necessary', description: 'Needed for the site to work — your basket, your sign-in, and security. These cannot be switched off.', alwaysOn: true, defaultOn: true },
        { key: 'functional', label: 'Functional', description: 'Remembers your preferences, like size and currency, and powers live chat.', alwaysOn: false, defaultOn: false },
        { key: 'analytics', label: 'Analytics', description: 'Helps us understand which pages work and which do not.', alwaysOn: false, defaultOn: false },
        { key: 'advertising', label: 'Advertising', description: 'Lets us measure our ads and show you relevant ones elsewhere.', alwaysOn: false, defaultOn: false },
      ],
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'key',
              type: 'select',
              required: true,
              options: ['essential', 'functional', 'analytics', 'advertising'],
              admin: { width: '30%' },
            },
            { name: 'label', type: 'text', required: true, admin: { width: '70%' } },
          ],
        },
        { name: 'description', type: 'textarea', required: true },
        {
          type: 'row',
          fields: [
            {
              name: 'alwaysOn',
              type: 'checkbox',
              label: 'Cannot be turned off',
              admin: { width: '50%', description: 'Only ever true for strictly necessary cookies.' },
            },
            {
              name: 'defaultOn',
              type: 'checkbox',
              label: 'On before the visitor chooses',
              admin: {
                width: '50%',
                description:
                  'Leave off for everything but essential. Pre-ticked consent is not valid consent under UK/EU law.',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'privacyPolicy',
      type: 'group',
      label: 'Policy links',
      fields: [linkField({ appearance: false, overrides: { name: 'privacyLink' } })],
    },
    {
      name: 'reconsentDays',
      type: 'number',
      label: 'Ask again after (days)',
      defaultValue: 182,
      admin: { description: 'Six months is the common guidance in the EU.' },
    },
  ],
}

/** Site-wide SEO defaults, inherited by every page that does not override them. */
export const SeoDefaults: GlobalConfig = {
  slug: 'seo-defaults',
  label: 'SEO defaults',
  admin: {
    group: 'Configuration',
    description: 'The fallbacks used whenever a page has not set its own metadata.',
  },
  access: { read: anyone, update: rolesAccess('marketingManager', 'contentAdmin', 'storeAdmin') },
  hooks: { afterChange: [revalidateGlobal()] },
  fields: [
    {
      name: 'titleTemplate',
      type: 'text',
      required: true,
      defaultValue: '%s | KINETA',
      label: 'Title template',
      admin: { description: '%s is replaced by the page title. Keep the whole thing under 60 characters.' },
    },
    {
      name: 'defaultTitle',
      type: 'text',
      required: true,
      defaultValue: 'KINETA — Activewear built to move with you',
      label: 'Default title',
      admin: { description: 'Used on the home page and anywhere a title is missing.' },
    },
    {
      name: 'defaultDescription',
      type: 'textarea',
      required: true,
      maxLength: 180,
      defaultValue:
        'Performance activewear designed for training, running, yoga, and the rest of the day. Considered fabrics, an inclusive size range, and pieces built to last.',
    },
    {
      name: 'defaultOgImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Default sharing image',
      admin: { description: '1200×630px. Used when a page has no image of its own.' },
    },
    {
      name: 'organisation',
      type: 'group',
      label: 'Organisation details (structured data)',
      fields: [
        { name: 'legalName', type: 'text', label: 'Legal name' },
        {
          name: 'foundingYear',
          type: 'number',
          label: 'Founded',
          admin: { description: 'Only fill in if genuine — it appears in structured data.' },
        },
        {
          name: 'sameAs',
          type: 'text',
          hasMany: true,
          label: 'Other profiles',
          admin: { description: 'Social and directory URLs that confirm this is the same organisation.' },
        },
      ],
    },
    {
      name: 'searchEngineVisibility',
      type: 'checkbox',
      label: 'Allow search engines to index this site',
      defaultValue: true,
      admin: {
        description:
          'Turn OFF on staging. Turning it off adds a site-wide noindex and blocks everything in robots.txt.',
      },
    },
    {
      name: 'sitemapExclusions',
      type: 'text',
      hasMany: true,
      label: 'Exclude these paths from the sitemap',
      admin: { description: 'One path per entry, e.g. /campaign-preview' },
    },
  ],
}
