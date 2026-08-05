import React from 'react'

/**
 * Inline SVG icon set.
 *
 * Hand-drawn on a 24×24 grid with a consistent 1.6 stroke so they read as one
 * family. Inlined rather than pulled from an icon package: the site needs about
 * fifteen glyphs, and shipping an icon library for that is 40kB of JavaScript
 * for something that should be markup.
 *
 * Every icon is `aria-hidden` — icons here always sit beside a text label, so
 * announcing them twice would be noise. Where an icon is the only content, the
 * calling component supplies the accessible name on the control itself.
 */

const PATHS: Record<string, React.ReactNode> = {
  // Performance
  stretch: <path d="M4 12h16M8 7l-4 5 4 5M16 7l4 5-4 5" />,
  breathable: (
    <>
      <path d="M3 8h12a3 3 0 100-3" />
      <path d="M3 12h16a3 3 0 110 3" />
      <path d="M3 16h9a2.5 2.5 0 110 2.5" />
    </>
  ),
  sweat: (
    <>
      <path d="M12 3s5 6 5 9a5 5 0 01-10 0c0-3 5-9 5-9z" />
      <path d="M9.5 13.5a2.5 2.5 0 002.5 2.5" />
    </>
  ),
  squatproof: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8 12l2.5 2.5L16 9" />
    </>
  ),
  seamless: <path d="M5 5v14M19 5v14M9 5c2 3 2 11 0 14M15 5c-2 3-2 11 0 14" />,
  pockets: (
    <>
      <rect x="4" y="6" width="16" height="13" rx="1.5" />
      <path d="M4 10h16M9 6V4h6v2" />
    </>
  ),
  weather: (
    <>
      <path d="M6 15a4 4 0 012-7.5 5 5 0 019.5 1.5A3.5 3.5 0 0117 15z" />
      <path d="M8 18l-1 2M12 18l-1 2M16 18l-1 2" />
    </>
  ),
  reflective: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5L17 7M7 17l-1.5 1.5" />
    </>
  ),
  compression: (
    <>
      <path d="M7 4v16M17 4v16" />
      <path d="M10 9l2 3-2 3M14 9l-2 3 2 3" />
    </>
  ),

  // Brand values
  recycled: (
    <>
      <path d="M7 7l2-3.5 2 3.5M17 11l2 3.5-4 .5M7 17l-3.5-1 2-3.5" />
      <path d="M9 3.5L5 10.5M19 14.5l-4 6.5M3.5 16L11 20" />
    </>
  ),
  inclusive: (
    <>
      <circle cx="9" cy="8" r="3" />
      <circle cx="16.5" cy="9.5" r="2.25" />
      <path d="M3.5 19a5.5 5.5 0 0111 0M15 19a4.5 4.5 0 015.5-4.4" />
    </>
  ),
  durable: (
    <>
      <path d="M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  delivery: (
    <>
      <path d="M2 7h11v9H2zM13 10h4l3 3v3h-7z" />
      <circle cx="6" cy="18" r="1.75" />
      <circle cx="16.5" cy="18" r="1.75" />
    </>
  ),
  returns: (
    <>
      <path d="M4 10a8 8 0 1114 5" />
      <path d="M4 5v5h5" />
    </>
  ),
  community: (
    <>
      <circle cx="12" cy="7" r="3" />
      <path d="M5.5 20a6.5 6.5 0 0113 0" />
      <path d="M3 12.5A3 3 0 016 10M21 12.5A3 3 0 0018 10" />
    </>
  ),
  care: (
    <>
      <path d="M4 7l3-3h10l3 3-3 3v10H7V10z" />
      <path d="M9.5 4a2.5 2.5 0 005 0" />
    </>
  ),
  fit: (
    <>
      <path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4" />
      <path d="M4 12h4M16 12h4" />
    </>
  ),
}

export const Icon: React.FC<{ name: string; className?: string }> = ({ name, className = '' }) => {
  const path = PATHS[name]
  if (!path) return null

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {path}
    </svg>
  )
}

/** Names available to editors, surfaced in the admin guide. */
export const ICON_NAMES = Object.keys(PATHS)
