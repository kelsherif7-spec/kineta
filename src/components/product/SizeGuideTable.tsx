'use client'

import React, { useState } from 'react'
import { cmToInches } from '@/lib/format'
import type { SizeGuide } from '@/payload-types'

/**
 * Size guide table with a cm/inch toggle.
 *
 * Values are authored once in centimetres and converted on the fly, so an
 * editor never maintains two copies that can drift apart.
 *
 * The "how to measure" hints are rendered as visible text under the heading
 * rather than as `title` tooltips — a tooltip is invisible on touch and
 * unreliable for screen readers, and this information is the whole point of the
 * table.
 */
export const SizeGuideTable: React.FC<{
  guide: SizeGuide
  showUnitToggle?: boolean
  defaultUnit?: 'cm' | 'in'
}> = ({ guide, showUnitToggle = true, defaultUnit = 'cm' }) => {
  const [unit, setUnit] = useState<'cm' | 'in'>(defaultUnit)

  const columns = guide.measurements ?? []
  const rows = guide.rows ?? []

  const convert = (value: string): string => {
    if (unit === 'cm') return value
    // Handles ranges like "66–71" as well as single values.
    return value.replace(/[\d.]+/g, (match) => String(cmToInches(Number(match))))
  }

  return (
    <div>
      {showUnitToggle ? (
        <div
          className="mb-4 inline-flex border border-[var(--colour-line-strong)]"
          role="group"
          aria-label="Measurement units"
        >
          {(['cm', 'in'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setUnit(option)}
              aria-pressed={unit === option}
              className={`min-h-[40px] px-4 text-xs font-semibold uppercase tracking-widest transition-colors ${
                unit === option
                  ? 'bg-[var(--colour-ink)] text-[var(--colour-on-ink)]'
                  : 'bg-transparent'
              }`}
            >
              {option === 'cm' ? 'Centimetres' : 'Inches'}
            </button>
          ))}
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[440px] border-collapse text-sm">
          {guide.appliesTo ? (
            <caption className="mb-3 text-left text-sm opacity-70">
              {guide.appliesTo} — all measurements are of the body, in {unit === 'cm' ? 'centimetres' : 'inches'}.
            </caption>
          ) : null}
          <thead>
            <tr className="border-b-2 border-[var(--colour-ink)]">
              <th scope="col" className="px-3 py-3 text-left font-semibold">
                Size
              </th>
              {columns.map((column, i) => (
                <th key={i} scope="col" className="px-3 py-3 text-left font-semibold">
                  {column.label}
                  {column.howToMeasure ? (
                    <span className="mt-0.5 block text-[11px] font-normal opacity-60">
                      {column.howToMeasure}
                    </span>
                  ) : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-[var(--colour-line)]">
                <th scope="row" className="px-3 py-2.5 text-left font-semibold">
                  {row.size}
                </th>
                {(row.values ?? []).map((cell, ci) => (
                  <td key={ci} className="px-3 py-2.5 opacity-85">
                    {convert(cell.value)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {guide.note ? <p className="mt-4 max-w-[62ch] text-xs opacity-65">{guide.note}</p> : null}
    </div>
  )
}
