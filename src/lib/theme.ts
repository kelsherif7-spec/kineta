import { bestForeground } from './colour'
import type { SiteSetting } from '@/payload-types'

/**
 * Turns Site Settings into CSS custom properties.
 *
 * Emitted as a `style` attribute on <html> in the root layout, which means:
 *  - No flash of the wrong palette, because it is server-rendered.
 *  - No extra request, because it is inline.
 *  - Every component can stay a pure Tailwind/CSS consumer of `var(--…)`.
 *
 * Derived values (button text colour, hover tints) are computed here rather
 * than left to the editor: asking a merchandiser to pick a readable foreground
 * for their new accent colour is asking them to do the wrong job.
 */

const TYPE_SCALES: Record<string, number> = {
  'minor-third': 1.2,
  'major-third': 1.25,
  'perfect-fourth': 1.333,
}

const RADII: Record<string, string> = {
  sharp: '0px',
  soft: '4px',
  round: '10px',
  pill: '999px',
}

const TRACKING: Record<string, string> = {
  tight: '-0.03em',
  normal: '0em',
  wide: '0.04em',
}

const FONT_STACKS: Record<string, string> = {
  archivo: 'var(--font-display), system-ui, sans-serif',
  instrument: 'var(--font-body), system-ui, sans-serif',
  system: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
}

/** Add an alpha channel to a hex colour, for scrims and subtle fills. */
const alpha = (hex: string, a: number): string => {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return hex
  const value = Math.round(Math.min(1, Math.max(0, a)) * 255)
    .toString(16)
    .padStart(2, '0')
  return `#${clean}${value}`
}

export const buildThemeVars = (settings: SiteSetting | null): Record<string, string> => {
  const c = settings?.colours
  const t = settings?.typography

  const ink = c?.ink || '#111318'
  const chalk = c?.chalk || '#F6F4F0'
  const signal = c?.signal || '#FF4A1C'
  const moss = c?.moss || '#1F3D2B'
  const grey = c?.grey || '#6E7280'
  const success = c?.success || '#1F7A4D'
  const warning = c?.warning || '#B4731A'
  const error = c?.error || '#C0392B'

  const baseSize = t?.baseSize ?? 16
  const ratio = TYPE_SCALES[t?.scale ?? 'major-third'] ?? 1.25

  // Fluid type: each step interpolates between a phone and a desktop size so
  // headlines never need a breakpoint override.
  const step = (n: number) => {
    const min = baseSize * ratio ** (n * 0.72)
    const max = baseSize * ratio ** n
    return `clamp(${(min / 16).toFixed(3)}rem, ${(min / 16).toFixed(3)}rem + ${(
      ((max - min) / 16) *
      1.4
    ).toFixed(3)}vw, ${(max / 16).toFixed(3)}rem)`
  }

  return {
    '--colour-ink': ink,
    '--colour-chalk': chalk,
    '--colour-signal': signal,
    '--colour-moss': moss,
    '--colour-grey': grey,
    '--colour-success': success,
    '--colour-warning': warning,
    '--colour-error': error,

    // Derived: guarantees readable button text whatever accent is chosen.
    '--colour-on-signal': bestForeground(signal, [ink, '#FFFFFF']),
    '--colour-on-ink': bestForeground(ink, [chalk, '#FFFFFF']),
    '--colour-on-moss': bestForeground(moss, [chalk, '#FFFFFF']),

    '--colour-line': alpha(ink, 0.12),
    '--colour-line-strong': alpha(ink, 0.24),
    '--colour-scrim': alpha(ink, 0.55),
    '--colour-muted': alpha(ink, 0.62),
    '--colour-surface': alpha(ink, 0.04),

    '--font-family-display': FONT_STACKS[t?.displayFont ?? 'archivo'] ?? FONT_STACKS.archivo,
    '--font-family-body': FONT_STACKS[t?.bodyFont ?? 'instrument'] ?? FONT_STACKS.instrument,
    '--font-weight-display': t?.displayWeight ?? '700',
    '--tracking-display': TRACKING[t?.displayTracking ?? 'tight'] ?? '-0.03em',
    '--case-display': t?.displayCase === 'upper' ? 'uppercase' : 'none',

    '--text-base': `${baseSize}px`,
    '--text-sm': `${(baseSize * 0.875).toFixed(2)}px`,
    '--text-xs': `${(baseSize * 0.78).toFixed(2)}px`,
    '--text-lg': step(1),
    '--text-xl': step(2),
    '--text-2xl': step(3),
    '--text-3xl': step(4),
    '--text-4xl': step(5),
    '--text-5xl': step(6),

    '--radius-button': RADII[settings?.buttons?.radius ?? 'sharp'] ?? '0px',
    '--radius-card': RADII[settings?.cornerRadius ?? 'sharp'] ?? '0px',
    '--case-button': settings?.buttons?.textCase === 'none' ? 'none' : 'uppercase',
  }
}

/** Serialise for the `style` attribute. */
export const themeStyle = (settings: SiteSetting | null): React.CSSProperties =>
  buildThemeVars(settings) as unknown as React.CSSProperties

/** Background utility classes used by BlockShell. */
export const BACKGROUND_CLASSES: Record<string, string> = {
  none: '',
  chalk: 'bg-[var(--colour-chalk)] text-[var(--colour-ink)]',
  ink: 'bg-[var(--colour-ink)] text-[var(--colour-on-ink)]',
  moss: 'bg-[var(--colour-moss)] text-[var(--colour-on-moss)]',
  signal: 'bg-[var(--colour-signal)] text-[var(--colour-on-signal)]',
  image: 'relative text-white',
}
