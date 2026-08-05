/**
 * Colour maths for the theming system.
 *
 * Editors can change every brand colour from Site Settings, which means they
 * can also create an unreadable combination. Rather than forbidding that, the
 * admin computes the real WCAG contrast ratio for each pairing that actually
 * ships and tells them what it is. Guidance beats a locked door.
 */

export type Rgb = { r: number; g: number; b: number }

export const hexToRgb = (hex: string): Rgb | null => {
  const normalised = hex.trim().replace('#', '')
  const expanded =
    normalised.length === 3
      ? normalised
          .split('')
          .map((c) => c + c)
          .join('')
      : normalised
  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) return null
  return {
    r: parseInt(expanded.slice(0, 2), 16),
    g: parseInt(expanded.slice(2, 4), 16),
    b: parseInt(expanded.slice(4, 6), 16),
  }
}

/** Relative luminance, per WCAG 2.x. */
const luminance = ({ r, g, b }: Rgb): number => {
  const channel = (value: number) => {
    const c = value / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

/** Contrast ratio between two hex colours, 1–21. Returns 0 for invalid input. */
export const contrastRatio = (foreground: string, background: string): number => {
  const fg = hexToRgb(foreground)
  const bg = hexToRgb(background)
  if (!fg || !bg) return 0
  const l1 = luminance(fg)
  const l2 = luminance(bg)
  const [lighter, darker] = l1 > l2 ? [l1, l2] : [l2, l1]
  return (lighter + 0.05) / (darker + 0.05)
}

export type ContrastVerdict = {
  ratio: number
  passesAA: boolean
  passesAALarge: boolean
  passesAAA: boolean
  label: string
}

/**
 * WCAG 2.2 thresholds: 4.5:1 for body text, 3:1 for large text (18.66px bold or
 * 24px regular) and for UI component boundaries, 7:1 for AAA.
 */
export const assessContrast = (foreground: string, background: string): ContrastVerdict => {
  const ratio = contrastRatio(foreground, background)
  const rounded = Math.round(ratio * 100) / 100
  return {
    ratio: rounded,
    passesAA: ratio >= 4.5,
    passesAALarge: ratio >= 3,
    passesAAA: ratio >= 7,
    label:
      ratio >= 7
        ? 'Excellent — passes AAA'
        : ratio >= 4.5
          ? 'Good — passes AA for all text'
          : ratio >= 3
            ? 'Large text only — fails AA for body copy'
            : 'Fails — not readable',
  }
}

/**
 * Pick whichever of two foregrounds reads better on a given background.
 * Used to decide black-vs-white text over an editor-chosen accent colour.
 */
export const bestForeground = (
  background: string,
  candidates: [string, string] = ['#111318', '#FFFFFF'],
): string => {
  const [a, b] = candidates
  return contrastRatio(a, background) >= contrastRatio(b, background) ? a : b
}
