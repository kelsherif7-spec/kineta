import sharp from 'sharp'

/**
 * Generated placeholder imagery.
 *
 * Rather than shipping stock photography — which would carry licensing
 * obligations nobody has checked — the seed generates its own images. Each one
 * is a branded colour field carrying the **photography brief** for the shot it
 * stands in for:
 *
 *     LIFESTYLE · 3:2
 *     Runner mid-stride on wet tarmac at dusk,
 *     shot from low and behind, city lights out of focus
 *
 * That turns every placeholder into an instruction for whoever commissions the
 * real photography, and makes it obvious at a glance that the site is not yet
 * carrying final assets. Files are also tagged `licence: 'placeholder'` in the
 * media library, which surfaces them in the pre-launch checklist.
 */

const PALETTE = [
  { bg: '#111318', fg: '#F6F4F0', accent: '#FF4A1C' },
  { bg: '#1F3D2B', fg: '#F6F4F0', accent: '#FF4A1C' },
  { bg: '#F6F4F0', fg: '#111318', accent: '#FF4A1C' },
  { bg: '#D8D2C8', fg: '#111318', accent: '#1F3D2B' },
  { bg: '#2A2E38', fg: '#F6F4F0', accent: '#FF4A1C' },
  { bg: '#C9BFB2', fg: '#111318', accent: '#111318' },
]

/** Deterministic palette choice, so re-seeding produces identical files. */
const paletteFor = (seed: string) => {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) % 100_000
  return PALETTE[hash % PALETTE.length]
}

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

/** Naive greedy wrap — adequate for short briefs at a known font size. */
const wrap = (text: string, maxChars: number): string[] => {
  const words = text.split(' ')
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxChars) {
      if (current) lines.push(current.trim())
      current = word
    } else {
      current = `${current} ${word}`
    }
  }
  if (current.trim()) lines.push(current.trim())
  return lines
}

export type PlaceholderSpec = {
  /** Short category shown in the corner, e.g. "PRODUCT" or "LIFESTYLE". */
  kind: string
  /** The photography brief. This is the whole point of the placeholder. */
  brief: string
  width: number
  height: number
}

export const RATIOS = {
  hero: { width: 2400, height: 1350 },
  wide: { width: 1600, height: 900 },
  portrait: { width: 1200, height: 1500 },
  square: { width: 1200, height: 1200 },
  product: { width: 1200, height: 1500 },
  avatar: { width: 600, height: 600 },
  logo: { width: 800, height: 200 },
} as const

export const makePlaceholder = async (spec: PlaceholderSpec): Promise<Buffer> => {
  const { kind, brief, width, height } = spec
  const palette = paletteFor(brief)

  const scale = width / 1200
  const kindSize = Math.round(24 * scale)
  const briefSize = Math.round(40 * scale)
  const lineHeight = briefSize * 1.35
  const margin = Math.round(72 * scale)

  const charsPerLine = Math.max(18, Math.floor((width - margin * 2) / (briefSize * 0.52)))
  const lines = wrap(brief, charsPerLine)

  const blockHeight = lines.length * lineHeight
  const startY = height / 2 - blockHeight / 2 + briefSize * 0.8

  const svg = `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="grid" width="${Math.round(60 * scale)}" height="${Math.round(60 * scale)}" patternUnits="userSpaceOnUse">
      <path d="M ${Math.round(60 * scale)} 0 L 0 0 0 ${Math.round(60 * scale)}"
            fill="none" stroke="${palette.fg}" stroke-opacity="0.06" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="100%" height="100%" fill="${palette.bg}"/>
  <rect width="100%" height="100%" fill="url(#grid)"/>

  <!-- Corner marks: reads as a framing guide rather than decoration. -->
  <rect x="${margin}" y="${margin}" width="${Math.round(48 * scale)}" height="3" fill="${palette.accent}"/>
  <rect x="${margin}" y="${margin}" width="3" height="${Math.round(48 * scale)}" fill="${palette.accent}"/>
  <rect x="${width - margin - Math.round(48 * scale)}" y="${height - margin}" width="${Math.round(48 * scale)}" height="3" fill="${palette.accent}"/>
  <rect x="${width - margin}" y="${height - margin - Math.round(48 * scale)}" width="3" height="${Math.round(48 * scale)}" fill="${palette.accent}"/>

  <text x="${margin}" y="${margin + kindSize * 2.2}"
        font-family="Helvetica, Arial, sans-serif" font-size="${kindSize}"
        font-weight="700" letter-spacing="${kindSize * 0.18}"
        fill="${palette.accent}">${escapeXml(kind.toUpperCase())}</text>

  ${lines
    .map(
      (line, i) => `<text x="${margin}" y="${startY + i * lineHeight}"
        font-family="Helvetica, Arial, sans-serif" font-size="${briefSize}"
        font-weight="600" letter-spacing="${-briefSize * 0.02}"
        fill="${palette.fg}">${escapeXml(line)}</text>`,
    )
    .join('\n  ')}

  <text x="${margin}" y="${height - margin - kindSize * 0.6}"
        font-family="Helvetica, Arial, sans-serif" font-size="${kindSize}"
        fill="${palette.fg}" fill-opacity="0.5">PLACEHOLDER — replace before launch · ${width}×${height}</text>

  <text x="${width - margin}" y="${margin + kindSize * 2.2}" text-anchor="end"
        font-family="Helvetica, Arial, sans-serif" font-size="${kindSize * 1.4}"
        font-weight="800" letter-spacing="${kindSize * 0.1}"
        fill="${palette.fg}" fill-opacity="0.35">KINETA</text>
</svg>`

  return sharp(Buffer.from(svg)).jpeg({ quality: 86, mozjpeg: true }).toBuffer()
}

/** Wordmark used as the seeded logo. */
export const makeLogo = async (light = false): Promise<Buffer> => {
  const fg = light ? '#F6F4F0' : '#111318'
  const svg = `
<svg width="800" height="200" viewBox="0 0 800 200" xmlns="http://www.w3.org/2000/svg">
  <rect width="800" height="200" fill="none"/>
  <text x="0" y="150" font-family="Helvetica, Arial, sans-serif" font-size="150"
        font-weight="800" letter-spacing="-6" fill="${fg}">KINETA</text>
  <rect x="612" y="26" width="16" height="124" fill="#FF4A1C" transform="skewX(-12)"/>
</svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}
