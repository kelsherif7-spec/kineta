import type { Field } from 'payload'
import { allBlocks, postBlocks } from '@/blocks'

/**
 * The page builder itself.
 *
 * A `blocks` field gives editors add / remove / reorder / duplicate / collapse
 * for free, which covers most of the layout requirements without custom admin
 * UI. Per-section hide and schedule controls live inside each block's
 * `visibility` group (see `blockAppearance`), and are enforced at render time by
 * `isBlockVisible()` — not by a database query, so a scheduled section starts
 * and stops appearing without anything needing to run on a timer.
 */
export const layoutField = (options?: { name?: string; label?: string }): Field => ({
  name: options?.name ?? 'layout',
  type: 'blocks',
  label: options?.label ?? 'Page sections',
  blocks: allBlocks,
  admin: {
    initCollapsed: true,
    description:
      'Build the page by stacking sections. Drag the handle to reorder, use the ⋯ menu to duplicate or remove, and open Section settings inside any block for background, spacing, and scheduling.',
  },
})

/** Smaller palette for the body of a journal post. */
export const postContentField = (): Field => ({
  name: 'content',
  type: 'blocks',
  label: 'Post content',
  blocks: postBlocks,
  admin: {
    initCollapsed: false,
    description: 'Most posts are a series of Text blocks with images between them.',
  },
})
