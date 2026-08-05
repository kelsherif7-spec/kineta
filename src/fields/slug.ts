import type { Field, FieldHook } from 'payload'

/** Lowercase, ASCII-safe, hyphen-separated. Stable across re-saves. */
export const slugify = (input: string): string =>
  input
    .normalize('NFKD')
    // Strip combining marks so "Récupération" becomes "recuperation", not "rcupration".
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)

const formatSlugHook =
  (sourceField: string): FieldHook =>
  ({ data, operation, value }) => {
    // An explicit value always wins — editors can override a generated slug.
    if (typeof value === 'string' && value.length > 0) return slugify(value)

    // Only auto-fill on create, or when the field is still empty. Changing a
    // published title must NOT silently move its URL and break inbound links.
    if (operation === 'create' || !value) {
      const source = data?.[sourceField]
      if (typeof source === 'string' && source.length > 0) return slugify(source)
    }

    return value
  }

/**
 * URL slug with auto-generation from a source field.
 *
 * Uniqueness is enforced at the database level. When an editor renames a live
 * page, the `redirects` collection should get a 301 from the old path — the
 * Pages collection does this automatically in an afterChange hook.
 */
export const slugField = (sourceField = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  label: 'URL slug',
  required: true,
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description:
      'The address of this page. Generated from the title, but you can edit it. Changing it on a live page creates a redirect from the old address automatically.',
  },
  hooks: {
    beforeValidate: [formatSlugHook(sourceField)],
  },
  validate: (value: unknown) => {
    if (typeof value !== 'string' || value.length === 0) return 'A URL slug is required.'
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
      return 'Use lowercase letters, numbers, and single hyphens only.'
    }
    return true
  },
})
