import type { Access, FieldAccess, Where } from 'payload'
import type { User } from '@/payload-types'

/**
 * Role model
 * ----------
 * Roles are additive: a user holds an array of roles and is granted the union
 * of their capabilities. This keeps real-world cases simple — a person can be
 * both `merchandiser` and `marketingManager` without inventing a hybrid role.
 *
 * `superAdmin` is the only role that can manage users, tracking scripts, and
 * integration settings. Everything that can execute code in a visitor's browser
 * (script injection, custom HTML blocks) is gated to it deliberately.
 */
export const ROLES = [
  'superAdmin',
  'storeAdmin',
  'contentAdmin',
  'merchandiser',
  'marketingManager',
  'editor',
  'reviewer',
] as const

export type Role = (typeof ROLES)[number]

export const ROLE_LABELS: Record<Role, string> = {
  superAdmin: 'Super Administrator',
  storeAdmin: 'Store Administrator',
  contentAdmin: 'Content Administrator',
  merchandiser: 'Merchandiser',
  marketingManager: 'Marketing Manager',
  editor: 'Editor',
  reviewer: 'Reviewer',
}

/** Narrow an unknown `req.user` to our User shape. */
const roles = (user: unknown): Role[] => {
  const u = user as Partial<User> | null | undefined
  return Array.isArray(u?.roles) ? (u.roles as Role[]) : []
}

export const hasRole = (user: unknown, ...allowed: Role[]): boolean => {
  const held = roles(user)
  // Super admins bypass every check. This is the single escape hatch.
  if (held.includes('superAdmin')) return true
  return allowed.some((r) => held.includes(r))
}

export const isSuperAdmin = (user: unknown): boolean =>
  roles(user).includes('superAdmin')

// --- Access functions ------------------------------------------------------

/** Anyone, including logged-out visitors. */
export const anyone: Access = () => true

/** Any authenticated back-office user. */
export const authenticated: Access = ({ req: { user } }) => Boolean(user)

/** Only Super Administrators. Used for users, scripts, and integrations. */
export const superAdminOnly: Access = ({ req: { user } }) => isSuperAdmin(user)

/** Build an Access fn from a role list. */
export const rolesAccess =
  (...allowed: Role[]): Access =>
  ({ req: { user } }) =>
    hasRole(user, ...allowed)

/** Field-level equivalent of {@link rolesAccess}. */
export const rolesFieldAccess =
  (...allowed: Role[]): FieldAccess =>
  ({ req: { user } }) =>
    hasRole(user, ...allowed)

export const superAdminFieldOnly: FieldAccess = ({ req: { user } }) =>
  isSuperAdmin(user)

/**
 * Public read for published documents; full read for logged-in staff.
 *
 * Returned as a `Where` rather than a boolean so it composes with the
 * Local API, the REST API, and GraphQL identically. Draft documents stay
 * invisible to anonymous visitors even via direct ID lookup.
 */
export const publishedOrAuthenticated: Access = ({ req: { user } }) => {
  if (user) return true
  return {
    _status: { equals: 'published' },
  }
}

/**
 * As above, but also honours a scheduled publish date so editors can queue a
 * product launch or campaign page for a future moment without staying up for it.
 */
export const publishedAndLiveOrAuthenticated: Access = ({ req: { user } }) => {
  if (user) return true
  // Typed as `Where` explicitly: without the annotation TypeScript widens the
  // object literal and each branch of `and` loses its index signature.
  const where: Where = {
    and: [
      { _status: { equals: 'published' } },
      {
        or: [
          { publishedAt: { less_than_equal: new Date().toISOString() } },
          { publishedAt: { exists: false } },
        ],
      },
    ],
  }
  return where
}

/** Users may always read and edit their own record. */
export const selfOrSuperAdmin: Access = ({ req: { user } }) => {
  if (!user) return false
  if (isSuperAdmin(user)) return true
  return { id: { equals: user.id } }
}

// --- Capability groupings --------------------------------------------------
// Named so collection configs read as intent rather than as role lists.

export const canManageCommerce = rolesAccess('storeAdmin', 'merchandiser')
export const canManageContent = rolesAccess('contentAdmin', 'editor', 'marketingManager')
export const canManageMarketing = rolesAccess('marketingManager', 'storeAdmin')
export const canManageMedia = rolesAccess(
  'contentAdmin',
  'editor',
  'marketingManager',
  'merchandiser',
  'storeAdmin',
)

/**
 * Create/update content, but publishing is a separate privilege.
 * `editor` can write drafts; `reviewer` can approve; `contentAdmin` can do both.
 */
export const canPublishContent = rolesAccess(
  'contentAdmin',
  'reviewer',
  'marketingManager',
  'storeAdmin',
)

// --- Field-level equivalents ----------------------------------------------
// Payload types field access separately from collection access (the `id` in
// scope can be a string on a field), so the same rule needs both shapes.

export const canManageCommerceField = rolesFieldAccess('storeAdmin', 'merchandiser')
export const canManageMarketingField = rolesFieldAccess('marketingManager', 'storeAdmin')
export const canManageContentField = rolesFieldAccess(
  'contentAdmin',
  'editor',
  'marketingManager',
)
