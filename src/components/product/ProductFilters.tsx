'use client'

import React, { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { SIZE_LABELS } from '@/lib/format'
import { SORT_OPTIONS } from '@/lib/sort'
import { push, ANALYTICS_EVENTS } from '@/lib/analytics'

/**
 * Filter and sort controls.
 *
 * State lives entirely in the URL. Every interaction rewrites the query string
 * and lets the server re-render the list — no client-side product store, no
 * duplicated filtering logic, and the browser's back button does the right
 * thing for free.
 *
 * On mobile the panel is a full-screen sheet with a sticky "Show results"
 * footer, because applying a filter per tap on a small screen means reloading
 * the list five times to build one query.
 */

type Facets = {
  colours: Array<{ name: string; hex: string }>
  sizes: string[]
  categories: string[]
  activities: string[]
  fits: string[]
  genders: string[]
  priceRange: { min: number; max: number }
}

const LABELS: Record<string, string> = {
  women: 'Women',
  men: 'Men',
  unisex: 'Unisex',
  running: 'Running',
  training: 'Training',
  yoga: 'Yoga',
  studio: 'Studio',
  recovery: 'Recovery',
  outdoor: 'Outdoor',
  everyday: 'Everyday',
  compressive: 'Compressive',
  'second-skin': 'Second skin',
  regular: 'Regular',
  relaxed: 'Relaxed',
  oversized: 'Oversized',
  inStock: 'In stock',
  preorder: 'Pre-order',
}

const humanise = (value: string) =>
  LABELS[value] ?? value.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())

export const ProductFilters: React.FC<{
  facets: Facets
  resultCount: number
  activeCount: number
}> = ({ facets, resultCount, activeCount }) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const toggle = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    const current = params.getAll(key)

    if (current.includes(value)) {
      params.delete(key)
      current.filter((v) => v !== value).forEach((v) => params.append(key, v))
    } else {
      params.append(key, value)
      push(ANALYTICS_EVENTS.filterApply, { filter_type: key, filter_value: value })
    }

    // Any filter change invalidates the current page number.
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const setSort = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('sort', value)
    params.delete('page')
    push(ANALYTICS_EVENTS.sortChange, { sort_by: value })
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const clearAll = () => {
    const params = new URLSearchParams()
    const sort = searchParams.get('sort')
    if (sort) params.set('sort', sort)
    push(ANALYTICS_EVENTS.filterClear, {})
    router.push(`${pathname}${params.toString() ? `?${params}` : ''}`, { scroll: false })
  }

  const isActive = (key: string, value: string) => searchParams.getAll(key).includes(value)

  const Group: React.FC<{ title: string; paramKey: string; values: string[] }> = ({
    title,
    paramKey,
    values,
  }) => {
    if (values.length === 0) return null
    return (
      <fieldset className="border-b border-[var(--colour-line)] py-5">
        <legend className="field-label">{title}</legend>
        <div className="mt-1 flex flex-wrap gap-2">
          {values.map((value) => {
            const active = isActive(paramKey, value)
            return (
              <button
                key={value}
                type="button"
                role="checkbox"
                aria-checked={active}
                onClick={() => toggle(paramKey, value)}
                className={`min-h-[40px] border px-3 text-sm transition-colors ${
                  active
                    ? 'border-[var(--colour-ink)] bg-[var(--colour-ink)] text-[var(--colour-on-ink)]'
                    : 'border-[var(--colour-line-strong)] hover:border-[var(--colour-ink)]'
                }`}
              >
                {paramKey === 'size' ? (SIZE_LABELS[value] ?? value.toUpperCase()) : humanise(value)}
              </button>
            )
          })}
        </div>
      </fieldset>
    )
  }

  const panel = (
    <>
      <Group title="Department" paramKey="gender" values={facets.genders} />
      <Group title="Category" paramKey="category" values={facets.categories} />
      <Group title="Activity" paramKey="activity" values={facets.activities} />
      <Group title="Size" paramKey="size" values={facets.sizes} />
      <Group title="Fit" paramKey="fit" values={facets.fits} />
      <Group title="Availability" paramKey="availability" values={['inStock', 'preorder']} />

      {facets.colours.length > 0 ? (
        <fieldset className="border-b border-[var(--colour-line)] py-5">
          <legend className="field-label">Colour</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {facets.colours.map((colour) => {
              const active = isActive('colour', colour.name)
              return (
                <button
                  key={colour.name}
                  type="button"
                  role="checkbox"
                  aria-checked={active}
                  onClick={() => toggle('colour', colour.name)}
                  className={`flex min-h-[40px] items-center gap-2 border px-2.5 text-sm transition-colors ${
                    active
                      ? 'border-[var(--colour-ink)] bg-[var(--colour-ink)] text-[var(--colour-on-ink)]'
                      : 'border-[var(--colour-line-strong)] hover:border-[var(--colour-ink)]'
                  }`}
                >
                  {/* Colour is never conveyed by the swatch alone — the name is
                      always present, which is WCAG 1.4.1. */}
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/20"
                    style={{ background: colour.hex }}
                    aria-hidden="true"
                  />
                  {colour.name}
                </button>
              )
            })}
          </div>
        </fieldset>
      ) : null}

      <fieldset className="py-5">
        <legend className="field-label">Offers</legend>
        <button
          type="button"
          role="checkbox"
          aria-checked={searchParams.get('sale') === '1'}
          onClick={() => {
            const params = new URLSearchParams(searchParams.toString())
            if (params.get('sale') === '1') params.delete('sale')
            else params.set('sale', '1')
            params.delete('page')
            router.push(`${pathname}?${params.toString()}`, { scroll: false })
          }}
          className={`mt-1 min-h-[40px] border px-3 text-sm ${
            searchParams.get('sale') === '1'
              ? 'border-[var(--colour-ink)] bg-[var(--colour-ink)] text-[var(--colour-on-ink)]'
              : 'border-[var(--colour-line-strong)]'
          }`}
        >
          On sale
        </button>
      </fieldset>
    </>
  )

  return (
    <>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 border-y border-[var(--colour-line)] py-3">
        <button
          type="button"
          className="btn btn--outline btn--sm lg:hidden"
          onClick={() => setOpen(true)}
          aria-expanded={open}
        >
          Filter{activeCount > 0 ? ` (${activeCount})` : ''}
        </button>

        <p className="text-sm opacity-70" role="status" aria-live="polite">
          {resultCount} {resultCount === 1 ? 'product' : 'products'}
        </p>

        {activeCount > 0 ? (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs underline underline-offset-2 opacity-70 hover:opacity-100"
          >
            Clear all filters
          </button>
        ) : null}

        <div className="ml-auto flex items-center gap-2">
          <label htmlFor="sort-select" className="text-xs opacity-70">
            Sort
          </label>
          <select
            id="sort-select"
            value={searchParams.get('sort') ?? 'popular'}
            onChange={(e) => setSort(e.target.value)}
            className="min-h-[40px] border border-[var(--colour-line-strong)] bg-transparent px-2 text-sm"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:block">{panel}</div>

      {/* Mobile sheet */}
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
          className="fixed inset-0 z-50 flex flex-col bg-[var(--colour-chalk)] lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[var(--colour-line)] px-5 py-4">
            <h2 className="font-display text-xl">Filter</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-2 text-2xl leading-none"
              aria-label="Close filters"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5">{panel}</div>

          <div className="flex gap-3 border-t border-[var(--colour-line)] p-4">
            <button type="button" onClick={clearAll} className="btn btn--outline flex-1">
              Clear
            </button>
            <button type="button" onClick={() => setOpen(false)} className="btn btn--primary flex-[2]">
              Show {resultCount} {resultCount === 1 ? 'product' : 'products'}
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}

/** Chips showing what is currently applied, each individually removable. */
export const ActiveFilterChips: React.FC = () => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const chips: Array<{ key: string; value: string; label: string }> = []
  for (const [key, value] of searchParams.entries()) {
    if (['sort', 'page', 'q'].includes(key)) continue
    if (key === 'sale' && value === '1') {
      chips.push({ key, value, label: 'On sale' })
      continue
    }
    chips.push({
      key,
      value,
      label: key === 'size' ? (SIZE_LABELS[value] ?? value.toUpperCase()) : humanise(value),
    })
  }

  if (chips.length === 0) return null

  const remove = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    const remaining = params.getAll(key).filter((v) => v !== value)
    params.delete(key)
    remaining.forEach((v) => params.append(key, v))
    params.delete('page')
    router.push(`${pathname}${params.toString() ? `?${params}` : ''}`, { scroll: false })
  }

  return (
    <ul className="mt-4 flex flex-wrap gap-2" aria-label="Active filters">
      {chips.map((chip) => (
        <li key={`${chip.key}-${chip.value}`}>
          <button
            type="button"
            onClick={() => remove(chip.key, chip.value)}
            className="flex min-h-[36px] items-center gap-2 border border-[var(--colour-line-strong)] px-3 text-xs"
          >
            {chip.label}
            <span aria-hidden="true" className="text-sm">
              ×
            </span>
            <span className="sr-only">Remove filter</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
