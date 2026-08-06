import type { GlobalConfig } from 'payload'
import { anyone, rolesAccess, superAdminFieldOnly } from '@/access'
import { revalidateGlobal } from '@/hooks/revalidate'

/**
 * Site-wide settings.
 *
 * Colour and type values here are written into CSS custom properties on
 * `<html>` at request time (see `src/lib/theme.ts`), so a rebrand is a form
 * submission rather than a deploy. Components never hard-code a hex value —
 * they reference `var(--colour-signal)` and inherit whatever is set here.
 *
 * The trade-off: an editor *can* pick two colours that fail contrast. The
 * contrast ratio is therefore computed and shown next to each pairing in the
 * admin, and flagged when it drops below WCAG AA.
 */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: {
    group: 'Configuration',
    description: 'Brand, colours, typography, and the details that appear everywhere.',
  },
  access: {
    read: anyone,
    update: rolesAccess('storeAdmin', 'contentAdmin', 'marketingManager'),
  },
  hooks: { afterChange: [revalidateGlobal()] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        // ---------------------------------------------------------------
        {
          label: 'Brand',
          fields: [
            { name: 'brandName', type: 'text', required: true, defaultValue: 'KINETA' },
            {
              name: 'tagline',
              type: 'text',
              defaultValue: 'Move with intent.',
              admin: { description: 'Used in the footer and as the default social description.' },
            },
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
              label: 'Primary logo',
              admin: { description: 'Dark version, for light backgrounds. PNG or WebP with transparency.' },
            },
            {
              name: 'logoAlt',
              type: 'upload',
              relationTo: 'media',
              label: 'Alternate logo',
              admin: { description: 'Light version, used over dark backgrounds and transparent headers.' },
            },
            {
              name: 'logoMark',
              type: 'upload',
              relationTo: 'media',
              label: 'Logo mark only',
              admin: { description: 'The standalone symbol, for tight spaces and app icons.' },
            },
            {
              name: 'favicon',
              type: 'upload',
              relationTo: 'media',
              label: 'Favicon',
              admin: { description: '512×512 PNG. Smaller sizes are generated from it.' },
            },
            {
              name: 'logoHeight',
              type: 'number',
              label: 'Logo height in the header (px)',
              defaultValue: 22,
              min: 12,
              max: 60,
            },
          ],
        },

        // ---------------------------------------------------------------
        {
          label: 'Colours',
          description: 'Every colour on the site comes from here.',
          fields: [
            {
              name: 'colours',
              type: 'group',
              label: false,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'ink', type: 'text', label: 'Ink — primary dark', defaultValue: '#111318', admin: { width: '50%', description: 'Body text, dark sections, the header.' } },
                    { name: 'chalk', type: 'text', label: 'Chalk — light background', defaultValue: '#F6F4F0', admin: { width: '50%', description: 'The default page background. Warmer than white.' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'signal', type: 'text', label: 'Signal — accent', defaultValue: '#FF4A1C', admin: { width: '50%', description: 'Primary buttons, links, sale badges. Use sparingly — it works because it is rare.' } },
                    { name: 'moss', type: 'text', label: 'Moss — secondary', defaultValue: '#1F3D2B', admin: { width: '50%', description: 'Responsible-materials sections and the footer.' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'grey', type: 'text', label: 'Neutral grey', defaultValue: '#6E7280', admin: { width: '33%', description: 'Secondary text, borders, disabled states.' } },
                    { name: 'success', type: 'text', label: 'Success', defaultValue: '#1F7A4D', admin: { width: '33%' } },
                    { name: 'warning', type: 'text', label: 'Warning', defaultValue: '#B4731A', admin: { width: '34%' } },
                  ],
                },
                {
                  name: 'error',
                  type: 'text',
                  label: 'Error',
                  defaultValue: '#C0392B',
                  admin: { description: 'Form validation and out-of-stock notices.' },
                },
                {
                  name: 'contrastReport',
                  type: 'ui',
                  admin: {
                    components: { Field: '@/components/admin/ContrastReport#ContrastReport' },
                  },
                },
              ],
            },
          ],
        },

        // ---------------------------------------------------------------
        {
          label: 'Typography',
          fields: [
            {
              name: 'typography',
              type: 'group',
              label: false,
              fields: [
                {
                  name: 'displayFont',
                  type: 'select',
                  label: 'Display font — headlines',
                  defaultValue: 'archivo',
                  options: [
                    { label: 'Archivo — tight editorial grotesque (brand default)', value: 'archivo' },
                    { label: 'Instrument Sans', value: 'instrument' },
                    { label: 'System sans-serif', value: 'system' },
                  ],
                },
                {
                  name: 'bodyFont',
                  type: 'select',
                  label: 'Body font',
                  defaultValue: 'instrument',
                  options: [
                    { label: 'Instrument Sans (brand default)', value: 'instrument' },
                    { label: 'Archivo', value: 'archivo' },
                    { label: 'System sans-serif', value: 'system' },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'displayWeight',
                      type: 'select',
                      label: 'Headline weight',
                      defaultValue: '700',
                      options: ['500', '600', '700', '800'].map((v) => ({ label: v, value: v })),
                      admin: { width: '33%' },
                    },
                    {
                      name: 'displayTracking',
                      type: 'select',
                      label: 'Headline letter spacing',
                      defaultValue: 'tight',
                      options: [
                        { label: 'Tight (brand default)', value: 'tight' },
                        { label: 'Normal', value: 'normal' },
                        { label: 'Wide', value: 'wide' },
                      ],
                      admin: { width: '33%' },
                    },
                    {
                      name: 'displayCase',
                      type: 'select',
                      label: 'Headline case',
                      defaultValue: 'none',
                      options: [
                        { label: 'As typed', value: 'none' },
                        { label: 'UPPERCASE', value: 'upper' },
                      ],
                      admin: { width: '34%' },
                    },
                  ],
                },
                {
                  name: 'baseSize',
                  type: 'number',
                  label: 'Base text size (px)',
                  defaultValue: 16,
                  min: 15,
                  max: 20,
                  admin: {
                    description:
                      'Never below 16px — smaller text causes iOS Safari to zoom on form inputs, and fails accessibility guidance.',
                  },
                },
                {
                  name: 'scale',
                  type: 'select',
                  label: 'Heading scale',
                  defaultValue: 'major-third',
                  options: [
                    { label: 'Minor third — subtle (1.200)', value: 'minor-third' },
                    { label: 'Major third — balanced (1.250)', value: 'major-third' },
                    { label: 'Perfect fourth — dramatic (1.333)', value: 'perfect-fourth' },
                  ],
                },
              ],
            },
            {
              name: 'buttons',
              type: 'group',
              label: 'Buttons',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'radius',
                      type: 'select',
                      label: 'Corner style',
                      defaultValue: 'sharp',
                      options: [
                        { label: 'Sharp (brand default)', value: 'sharp' },
                        { label: 'Slightly rounded', value: 'soft' },
                        { label: 'Pill', value: 'pill' },
                      ],
                      admin: { width: '50%' },
                    },
                    {
                      name: 'textCase',
                      type: 'select',
                      label: 'Text case',
                      defaultValue: 'upper',
                      options: [
                        { label: 'UPPERCASE (brand default)', value: 'upper' },
                        { label: 'As typed', value: 'none' },
                      ],
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'cornerRadius',
              type: 'select',
              label: 'Card corner style',
              defaultValue: 'sharp',
              options: [
                { label: 'Sharp', value: 'sharp' },
                { label: 'Slightly rounded', value: 'soft' },
                { label: 'Rounded', value: 'round' },
              ],
            },
          ],
        },

        // ---------------------------------------------------------------
        {
          label: 'Header & footer',
          fields: [
            {
              name: 'header',
              type: 'group',
              label: 'Header',
              fields: [
                {
                  name: 'layout',
                  type: 'select',
                  defaultValue: 'logoLeft',
                  label: 'Layout',
                  options: [
                    { label: 'Logo left, menu beside it', value: 'logoLeft' },
                    { label: 'Logo centred, menu either side', value: 'logoCenter' },
                  ],
                },
                {
                  name: 'sticky',
                  type: 'checkbox',
                  label: 'Stick to the top when scrolling',
                  defaultValue: true,
                },
                {
                  name: 'transparentOverHero',
                  type: 'checkbox',
                  label: 'Sit transparently over the hero image',
                  defaultValue: true,
                  admin: {
                    description:
                      'Uses the alternate logo and light text until the visitor scrolls past the hero.',
                  },
                },
                {
                  name: 'showSearch',
                  type: 'checkbox',
                  label: 'Show search',
                  defaultValue: true,
                },
              ],
            },
            {
              name: 'footer',
              type: 'group',
              label: 'Footer',
              fields: [
                {
                  name: 'layout',
                  type: 'select',
                  defaultValue: 'columns',
                  options: [
                    { label: 'Link columns with a newsletter block', value: 'columns' },
                    { label: 'Compact — links in a single row', value: 'compact' },
                  ],
                },
                {
                  name: 'blurb',
                  type: 'textarea',
                  label: 'Footer blurb',
                  admin: { description: 'A short paragraph beneath the logo.' },
                },
                {
                  name: 'showNewsletter',
                  type: 'checkbox',
                  label: 'Include the newsletter signup',
                  defaultValue: true,
                },
                {
                  name: 'copyrightText',
                  type: 'text',
                  label: 'Copyright line',
                  defaultValue: '© {year} KINETA. All rights reserved.',
                  admin: { description: 'Use {year} and it will always show the current year.' },
                },
                {
                  name: 'legalNote',
                  type: 'textarea',
                  label: 'Legal note',
                  admin: {
                    description:
                      'Company registration details go here. [PLACEHOLDER: required by law for UK/EU companies — insert your registered company number and address before trading.]',
                  },
                },
              ],
            },
          ],
        },

        // ---------------------------------------------------------------
        {
          label: 'Contact & social',
          fields: [
            {
              name: 'contact',
              type: 'group',
              label: false,
              fields: [
                {
                  name: 'supportEmail',
                  type: 'email',
                  label: 'Customer service email',
                  defaultValue: 'hello@kineta.example',
                },
                { name: 'pressEmail', type: 'email', label: 'Press email' },
                { name: 'wholesaleEmail', type: 'email', label: 'Wholesale email' },
                { name: 'phone', type: 'text', label: 'Phone' },
                {
                  name: 'supportHours',
                  type: 'text',
                  label: 'Support hours',
                  defaultValue: 'Monday to Friday, 9am–5pm GMT',
                },
                {
                  name: 'address',
                  type: 'textarea',
                  label: 'Registered address',
                  admin: {
                    description:
                      '[PLACEHOLDER: a real registered trading address is a legal requirement for selling online in the UK, EU, and most other markets. Do not publish an invented address.]',
                  },
                },
                {
                  name: 'addressIsPlaceholder',
                  type: 'checkbox',
                  label: 'This address is a placeholder',
                  defaultValue: true,
                  admin: { description: 'Blocks the address from being published in structured data.' },
                },
              ],
            },
            {
              name: 'social',
              type: 'array',
              label: 'Social profiles',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'platform',
                      type: 'select',
                      required: true,
                      options: [
                        { label: 'Instagram', value: 'instagram' },
                        { label: 'TikTok', value: 'tiktok' },
                        { label: 'X (Twitter)', value: 'x' },
                        { label: 'YouTube', value: 'youtube' },
                        { label: 'Pinterest', value: 'pinterest' },
                        { label: 'Facebook', value: 'facebook' },
                        { label: 'Strava', value: 'strava' },
                        { label: 'LinkedIn', value: 'linkedin' },
                      ],
                      admin: { width: '40%' },
                    },
                    { name: 'url', type: 'text', required: true, admin: { width: '40%' } },
                    { name: 'handle', type: 'text', admin: { width: '20%' } },
                  ],
                },
              ],
            },
          ],
        },

        // ---------------------------------------------------------------
        {
          label: 'Store',
          fields: [
            {
              name: 'commerce',
              type: 'group',
              label: false,
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'currency',
                      type: 'select',
                      defaultValue: 'USD',
                      label: 'Currency',
                      options: [
                        { label: 'US Dollar ($)', value: 'USD' },
                        { label: 'British Pound (£)', value: 'GBP' },
                        { label: 'Euro (€)', value: 'EUR' },
                        { label: 'Canadian Dollar (CA$)', value: 'CAD' },
                        { label: 'Australian Dollar (A$)', value: 'AUD' },
                      ],
                      admin: { width: '33%' },
                    },
                    {
                      name: 'locale',
                      type: 'text',
                      defaultValue: 'en-US',
                      label: 'Number format',
                      admin: { width: '33%', description: 'e.g. en-US, en-GB, de-DE' },
                    },
                    {
                      name: 'measurementSystem',
                      type: 'select',
                      defaultValue: 'imperial',
                      label: 'Measurements',
                      options: [
                        { label: 'Metric (cm)', value: 'metric' },
                        { label: 'Imperial (inches)', value: 'imperial' },
                      ],
                      admin: { width: '34%', description: 'The default. Shoppers can switch on size guides.' },
                    },
                  ],
                },
                {
                  name: 'pricesIncludeTax',
                  type: 'checkbox',
                  label: 'Displayed prices include tax',
                  defaultValue: true,
                  admin: {
                    description:
                      'Required for consumer sales in the UK and EU. [PLACEHOLDER: confirm the rule for every market you ship to.]',
                  },
                },
                {
                  name: 'freeShippingThreshold',
                  type: 'number',
                  label: 'Free shipping over (pence)',
                  defaultValue: 7500,
                  admin: { description: '7500 = $75.00. Used in the announcement bar and cart messages.' },
                },
                {
                  name: 'shippingMessage',
                  type: 'text',
                  label: 'Shipping message',
                  defaultValue: 'Free US shipping over $75 · Dispatched within one business day',
                },
                {
                  name: 'returnsMessage',
                  type: 'text',
                  label: 'Returns message',
                  defaultValue: '30-day returns on unworn items with tags attached',
                  admin: {
                    description: '[PLACEHOLDER: must match your published returns policy exactly.]',
                  },
                },
                {
                  name: 'lowStockMessage',
                  type: 'text',
                  defaultValue: 'Only a few left',
                  label: 'Low stock message',
                },
                {
                  name: 'defaultProductImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Fallback product image',
                  admin: { description: 'Shown when a product has no image yet.' },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'maintenanceMode',
      type: 'checkbox',
      label: 'Maintenance mode',
      defaultValue: false,
      access: { update: superAdminFieldOnly },
      admin: {
        position: 'sidebar',
        description: 'Shows a holding page to visitors. Signed-in staff still see the site.',
      },
    },
  ],
}
