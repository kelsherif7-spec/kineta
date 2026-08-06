import type { CollectionConfig } from 'payload'
import { ROLES, ROLE_LABELS, superAdminOnly, selfOrSuperAdmin, superAdminFieldOnly, isSuperAdmin } from '@/access'
import { logActivity } from '@/hooks/logActivity'

/**
 * Back-office users.
 *
 * Storefront shoppers are NOT stored here — customer accounts belong in a
 * separate `customers` collection once checkout is implemented, so that a
 * compromised customer record can never be escalated into CMS access. See
 * docs/ECOMMERCE-ROADMAP.md.
 */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Team member', plural: 'Team' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'roles', 'lastLogin'],
    group: 'Administration',
    description: 'People who can sign in to this CMS.',
  },
  auth: {
    tokenExpiration: 60 * 60 * 8, // 8 hours — a working day, then re-auth.
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000, // 15 minutes. Blunts credential stuffing.
    useAPIKey: false,
    depth: 0,
    cookies: {
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
    },
    forgotPassword: {
      expiration: 60 * 60 * 1000, // 1 hour
    },
    // Two-factor is not implemented in v1. The auth strategy is deliberately
    // left as Payload's default so that adding a TOTP strategy later is a
    // drop-in — see docs/SECURITY.md § "Enabling 2FA".
  },
  access: {
    read: selfOrSuperAdmin,
    create: superAdminOnly,
    update: selfOrSuperAdmin,
    delete: superAdminOnly,
    admin: ({ req: { user } }) => Boolean(user),
    unlock: superAdminOnly,
  },
  hooks: {
    afterChange: [logActivity('users')],
    afterLogin: [
      async ({ req, user }) => {
        // Recorded for the activity log and for spotting dormant accounts.
        //
        // `req` MUST be passed through. Without it Payload opens a second
        // transaction on a fresh connection, which then waits on the row the
        // in-flight login transaction already holds — a self-deadlock that
        // hangs until the function times out. Postgres only; SQLite's locking
        // let this through, so it appeared exclusively in production.
        await req.payload.update({
          collection: 'users',
          id: user.id,
          data: { lastLogin: new Date().toISOString() },
          overrideAccess: true,
          req,
          context: { skipActivityLog: true },
        })
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Full name',
    },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      label: 'Roles',
      options: ROLES.map((value) => ({ label: ROLE_LABELS[value], value })),
      access: {
        // Without this, any user could grant themselves superAdmin by editing
        // their own profile — `selfOrSuperAdmin` allows the update, so the
        // privileged *field* has to be locked separately.
        create: superAdminFieldOnly,
        update: superAdminFieldOnly,
      },
      admin: {
        description:
          'Roles stack — someone can be both a Merchandiser and a Marketing Manager. Only a Super Administrator can change these.',
      },
      hooks: {
        beforeChange: [
          ({ value, req, originalDoc }) => {
            // Belt and braces: stop the last super admin de-privileging
            // themselves and locking everyone out of the CMS.
            const wasSuper = originalDoc?.roles?.includes('superAdmin')
            const willBeSuper = Array.isArray(value) && value.includes('superAdmin')
            if (wasSuper && !willBeSuper && originalDoc?.id === req.user?.id) {
              throw new Error(
                'You cannot remove your own Super Administrator role. Ask another Super Administrator to do it.',
              )
            }
            return value
          },
        ],
      },
    },
    {
      name: 'jobTitle',
      type: 'text',
      label: 'Job title',
      admin: { position: 'sidebar' },
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
      label: 'Photo',
      admin: { position: 'sidebar' },
    },
    {
      name: 'lastLogin',
      type: 'date',
      label: 'Last signed in',
      admin: {
        position: 'sidebar',
        readOnly: true,
        date: { pickerAppearance: 'dayAndTime' },
      },
      access: { update: () => false },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      label: 'Account active',
      defaultValue: true,
      access: { update: superAdminFieldOnly },
      admin: {
        position: 'sidebar',
        description:
          'Turn off to suspend access without deleting the account — keeps their name on the content they authored.',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Internal notes',
      access: {
        read: ({ req: { user } }) => isSuperAdmin(user),
        update: superAdminFieldOnly,
      },
    },
  ],
}
