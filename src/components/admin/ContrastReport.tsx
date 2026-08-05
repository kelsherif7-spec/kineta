'use client'

import React from 'react'
import { useFormFields } from '@payloadcms/ui'
import { assessContrast } from '@/lib/colour'

/**
 * Live contrast checker for the brand palette.
 *
 * Reads the sibling colour fields as they are edited and reports the WCAG ratio
 * for the combinations the site actually renders. Nothing here blocks a save —
 * an editor may have a good reason for a low-contrast decorative pairing — but
 * the number is in front of them at the moment they choose.
 */
const PAIRS: Array<{ fg: string; bg: string; label: string; largeTextOnly?: boolean }> = [
  { fg: 'ink', bg: 'chalk', label: 'Body text on the page background' },
  { fg: 'grey', bg: 'chalk', label: 'Secondary text on the page background' },
  { fg: 'chalk', bg: 'ink', label: 'Text on dark sections' },
  { fg: 'chalk', bg: 'signal', label: 'Button text on the accent colour' },
  { fg: 'chalk', bg: 'moss', label: 'Text on the secondary colour' },
  { fg: 'signal', bg: 'chalk', label: 'Accent links on the page background' },
  { fg: 'error', bg: 'chalk', label: 'Error messages' },
]

export const ContrastReport: React.FC = () => {
  const colours = useFormFields(([fields]) => {
    const read = (name: string) => {
      const field = fields[`colours.${name}`]
      return typeof field?.value === 'string' ? field.value : ''
    }
    return {
      ink: read('ink'),
      chalk: read('chalk'),
      signal: read('signal'),
      moss: read('moss'),
      grey: read('grey'),
      error: read('error'),
    } as Record<string, string>
  })

  const results = PAIRS.map((pair) => {
    const fg = colours[pair.fg]
    const bg = colours[pair.bg]
    if (!fg || !bg) return null
    return { ...pair, fg, bg, verdict: assessContrast(fg, bg) }
  }).filter(Boolean) as Array<
    (typeof PAIRS)[number] & { fg: string; bg: string; verdict: ReturnType<typeof assessContrast> }
  >

  const failures = results.filter((r) => !r.verdict.passesAA).length

  return (
    <div style={{ marginTop: '1.5rem' }}>
      <h4 style={{ marginBottom: '0.25rem' }}>Readability check</h4>
      <p style={{ fontSize: '0.8rem', opacity: 0.7, marginTop: 0, marginBottom: '0.75rem' }}>
        WCAG 2.2 asks for 4.5:1 on normal text and 3:1 on large text.
        {failures > 0
          ? ` ${failures} combination${failures === 1 ? '' : 's'} below that right now.`
          : ' Everything passes.'}
      </p>

      <div style={{ display: 'grid', gap: '0.35rem' }}>
        {results.map((r) => {
          const ok = r.verdict.passesAA
          return (
            <div
              key={r.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                fontSize: '0.8rem',
                padding: '0.4rem 0.6rem',
                borderRadius: 3,
                border: `1px solid ${ok ? 'transparent' : '#c0392b'}`,
                background: 'var(--theme-elevation-50)',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  background: r.bg,
                  color: r.fg,
                  padding: '0.2rem 0.5rem',
                  fontWeight: 600,
                  borderRadius: 2,
                  minWidth: 54,
                  textAlign: 'center',
                  border: '1px solid rgba(0,0,0,.15)',
                }}
              >
                Aa
              </span>
              <span style={{ flex: 1 }}>{r.label}</span>
              <strong style={{ color: ok ? 'inherit' : '#c0392b' }}>
                {r.verdict.ratio.toFixed(2)}:1
              </strong>
              <span style={{ opacity: 0.7, minWidth: 190, textAlign: 'right' }}>
                {r.verdict.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
