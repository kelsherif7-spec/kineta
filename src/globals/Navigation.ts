import type { GlobalConfig } from 'payload'
import { anyone, rolesAccess } from '@/access'
import { linkField } from '@/fields/link'
import { revalidateGlobal } from '@/hooks/revalidate'

/**
 * Navigation.
 *
 * One global holds every menu — header, mobile, utility, and footer — because
 * they share the same link shape and editors think of "the menus" as one job.
 * Depth is capped at three levels (top → column → link), which is what a mega
 * menu can present without becoming unusable on a keyboard.
 */
export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Navigation',
  admin: {
    group: 'Configuration',
    description: 'The menus in the header, the mobile drawer, and the footer.',
  },
  access: {
    read: anyone,
    update: rolesAccess('contentAdmin', 'storeAdmin', 'marketingManager'),
  },
  hooks: { afterChange: [revalidateGlobal()] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Main menu',
          description: 'Used in the desktop header and, unless overridden, the mobile drawer.',
          fields: [
            {
              name: 'main',
              type: 'array',
              label: 'Top-level items',
              admin: {
                initCollapsed: true,
                components: { RowLabel: '@/components/admin/RowLabels#NavRowLabel' },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true, admin: { width: '40%' } },
                    {
                      name: 'style',
                      type: 'select',
                      label: 'Menu style',
                      defaultValue: 'simple',
                      options: [
                        { label: 'Just a link', value: 'simple' },
                        { label: 'Dropdown — one column', value: 'dropdown' },
                        { label: 'Mega menu — several columns', value: 'mega' },
                      ],
                      admin: { width: '35%' },
                    },
                    {
                      name: 'badge',
                      type: 'select',
                      label: 'Label',
                      options: [
                        { label: 'None', value: 'none' },
                        { label: 'New', value: 'new' },
                        { label: 'Sale', value: 'sale' },
                      ],
                      defaultValue: 'none',
                      admin: { width: '25%' },
                    },
                  ],
                },
                {
                  name: 'link',
                  type: 'group',
                  label: 'Where the top-level item goes',
                  fields: [linkField({ appearance: false })],
                  admin: {
                    description:
                      'Give even dropdown items a destination — some visitors will click rather than hover, and touch devices need it.',
                  },
                },
                {
                  name: 'columns',
                  type: 'array',
                  label: 'Columns',
                  maxRows: 4,
                  admin: { condition: (_, s) => s?.style !== 'simple' },
                  fields: [
                    { name: 'heading', type: 'text', label: 'Column heading' },
                    {
                      name: 'links',
                      type: 'array',
                      label: 'Links',
                      fields: [
                        linkField({ appearance: false }),
                        {
                          name: 'badge',
                          type: 'select',
                          options: [
                            { label: 'None', value: 'none' },
                            { label: 'New', value: 'new' },
                            { label: 'Sale', value: 'sale' },
                          ],
                          defaultValue: 'none',
                        },
                      ],
                    },
                  ],
                },
                {
                  name: 'featured',
                  type: 'array',
                  label: 'Featured panels',
                  maxRows: 2,
                  admin: {
                    condition: (_, s) => s?.style === 'mega',
                    description: 'Image cards shown at the end of the mega menu.',
                  },
                  fields: [
                    { name: 'image', type: 'upload', relationTo: 'media', required: true },
                    { name: 'heading', type: 'text', required: true },
                    { name: 'caption', type: 'text' },
                    linkField({ appearance: false }),
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Mobile',
          fields: [
            {
              name: 'useMainForMobile',
              type: 'checkbox',
              label: 'Use the main menu on mobile',
              defaultValue: true,
              admin: {
                description:
                  'Recommended — keeps the two in step. Turn off only if the phone menu genuinely needs to differ.',
              },
            },
            {
              name: 'mobile',
              type: 'array',
              label: 'Mobile menu',
              admin: { condition: (data) => !data?.useMainForMobile, initCollapsed: true },
              fields: [
                { name: 'label', type: 'text', required: true },
                linkField({ appearance: false }),
                {
                  name: 'children',
                  type: 'array',
                  label: 'Sub-items',
                  fields: [linkField({ appearance: false })],
                },
              ],
            },
            {
              name: 'mobileFooterLinks',
              type: 'array',
              label: 'Links at the bottom of the drawer',
              admin: { description: 'Account, help, delivery — the support links.' },
              fields: [linkField({ appearance: false })],
            },
          ],
        },
        {
          label: 'Utility',
          description: 'The small links opposite the main menu — account, wishlist, help.',
          fields: [
            {
              name: 'utility',
              type: 'array',
              label: 'Utility links',
              fields: [
                linkField({ appearance: false }),
                {
                  name: 'icon',
                  type: 'select',
                  label: 'Icon',
                  options: [
                    { label: 'None', value: 'none' },
                    { label: 'Account', value: 'account' },
                    { label: 'Wishlist', value: 'heart' },
                    { label: 'Help', value: 'help' },
                    { label: 'Delivery', value: 'truck' },
                    { label: 'Store', value: 'store' },
                  ],
                  defaultValue: 'none',
                },
              ],
            },
          ],
        },
        {
          label: 'Footer',
          fields: [
            {
              name: 'footerColumns',
              type: 'array',
              label: 'Footer columns',
              maxRows: 4,
              admin: { initCollapsed: true },
              fields: [
                { name: 'heading', type: 'text', required: true },
                {
                  name: 'links',
                  type: 'array',
                  label: 'Links',
                  fields: [linkField({ appearance: false })],
                },
              ],
            },
            {
              name: 'legalLinks',
              type: 'array',
              label: 'Legal links',
              admin: {
                description:
                  'The bottom row — privacy, terms, cookies, accessibility. Most jurisdictions expect these to be reachable from every page.',
              },
              fields: [linkField({ appearance: false })],
            },
          ],
        },
      ],
    },
  ],
}
